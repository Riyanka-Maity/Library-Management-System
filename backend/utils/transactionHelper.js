const mongoose = require('mongoose');

/**
 * Runs a set of operations inside a MongoDB transaction session.
 * Automatically falls back to standard sequential execution if the target MongoDB
 * database does not support sessions/transactions (e.g. standalone local instances).
 * 
 * @param {Function} operationsFn - Async function to run. Receives the `session` object.
 * @returns {Promise<any>} The return value of operationsFn.
 */
const runInTransaction = async (operationsFn) => {
  let session;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    
    const result = await operationsFn(session);
    
    await session.commitTransaction();
    return result;
  } catch (error) {
    if (session) {
      try {
        await session.abortTransaction();
      } catch (abortError) {
        console.error('Failed to abort transaction:', abortError.message);
      }
    }
    
    // Check if error is due to standalone MongoDB instance transaction limitations
    const isStandaloneError = 
      error.message && 
      (error.message.includes('replica set') || 
       error.message.includes('transaction') || 
       error.code === 20 || // TransactionSystemFailed
       error.code === 251); // NoSuchTransaction
       
    if (isStandaloneError) {
      console.warn('⚠️ MongoDB Transactions are only supported on Replica Sets. Falling back to sequential execution.');
      return await operationsFn(null);
    }
    
    throw error;
  } finally {
    if (session) {
      session.endSession();
    }
  }
};

module.exports = { runInTransaction };
