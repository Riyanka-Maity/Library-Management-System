require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/userModel');
const Student = require('../models/studentModel');
const Librarian = require('../models/librarianModel');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/library_databse';

async function migrate() {
  let createdStudents = 0;
  let createdLibrarians = 0;
  let skippedStudents = 0;
  let skippedLibrarians = 0;
  let skippedAdmins = 0;
  let mergedStudents = 0;
  let mergedLibrarians = 0;
  let errors = 0;

  try {
    console.log('Connecting to MongoDB at:', MONGO_URI);
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB successfully.');

    // 1. DUPES MERGE FOR STUDENTS
    console.log('Scanning for duplicate Student profiles...');
    const studentUserIds = await Student.distinct('userId');
    for (const userId of studentUserIds) {
      if (!userId) continue;
      
      const studentDocs = await Student.find({ userId }).sort({ createdAt: 1 });
      if (studentDocs.length > 1) {
        console.log(`⚠️ Found ${studentDocs.length} duplicate student records for User: ${userId}. Merging...`);
        
        // Merge strategy: Keep the latest record, merge borrowedBooks list and take the highest fine
        const targetDoc = studentDocs[studentDocs.length - 1];
        let mergedBorrowedBooks = [...targetDoc.borrowedBooks];
        let mergedFine = targetDoc.fine || 0;
        
        for (let i = 0; i < studentDocs.length - 1; i++) {
          const doc = studentDocs[i];
          // Merge borrowed books
          if (doc.borrowedBooks && doc.borrowedBooks.length > 0) {
            doc.borrowedBooks.forEach(book => {
              const alreadyExists = mergedBorrowedBooks.some(b => b.bookId?.toString() === book.bookId?.toString() && !b.isReturned);
              if (!alreadyExists) {
                mergedBorrowedBooks.push(book);
              }
            });
          }
          // Take highest fine
          if (doc.fine > mergedFine) {
            mergedFine = doc.fine;
          }
          
          // Delete duplicate doc
          await Student.findByIdAndDelete(doc._id);
        }
        
        targetDoc.borrowedBooks = mergedBorrowedBooks;
        targetDoc.fine = mergedFine;
        targetDoc.status = targetDoc.status || 'Active';
        await targetDoc.save();
        mergedStudents++;
      }
    }

    // 2. DUPES MERGE FOR LIBRARIANS
    console.log('Scanning for duplicate Librarian profiles...');
    const librarianUserIds = await Librarian.distinct('userId');
    for (const userId of librarianUserIds) {
      if (!userId) continue;
      
      const librarianDocs = await Librarian.find({ userId }).sort({ createdAt: 1 });
      if (librarianDocs.length > 1) {
        console.log(`⚠️ Found ${librarianDocs.length} duplicate librarian records for User: ${userId}. Merging...`);
        
        const targetDoc = librarianDocs[librarianDocs.length - 1];
        
        for (let i = 0; i < librarianDocs.length - 1; i++) {
          const doc = librarianDocs[i];
          await Librarian.findByIdAndDelete(doc._id);
        }
        
        targetDoc.status = targetDoc.status || 'Active';
        await targetDoc.save();
        mergedLibrarians++;
      }
    }

    // 3. SCAN USER ACCOUNTS AND SYNC MISSING PROFILES AND PROFILECOMPLETED FLAGS
    const users = await User.find({});
    console.log(`Scanning ${users.length} total users...`);

    for (const user of users) {
      try {
        if (user.role === 'student') {
          let student = await Student.findOne({ userId: user._id });
          if (!student) {
            student = await Student.create({
              userId: user._id,
              rollNumber: '',
              department: '',
              semester: null,
              phone: '',
              address: '',
              borrowedBooks: [],
              fine: 0,
              registrationDate: user.createdAt || new Date(),
              status: 'Active', // Existing students default to Active to preserve backwards compatibility
            });
            createdStudents++;
          } else {
            skippedStudents++;
          }
          
          // Sync profileCompleted flag based on profile status
          user.profileCompleted = student.status === 'Active';
          await user.save();
        } else if (user.role === 'librarian') {
          let librarian = await Librarian.findOne({ userId: user._id });
          if (!librarian) {
            librarian = await Librarian.create({
              userId: user._id,
              employeeId: '',
              designation: '',
              phone: '',
              address: '',
              joiningDate: user.createdAt || new Date(),
              status: 'Active', // Existing librarians default to Active
            });
            createdLibrarians++;
          } else {
            skippedLibrarians++;
          }
          
          // Sync profileCompleted flag based on profile status
          user.profileCompleted = librarian.status === 'Active';
          await user.save();
        } else if (user.role === 'admin') {
          user.profileCompleted = true;
          await user.save();
          skippedAdmins++;
        }
      } catch (err) {
        console.error(`❌ Error migrating user ${user._id} (${user.email}):`, err.message);
        errors++;
      }
    }

    console.log('\n======================================');
    console.log('MIGRATION & DUPLICATES MERGE SUMMARY');
    console.log('======================================');
    console.log(`Students Created:   ${createdStudents}`);
    console.log(`Students Skipped:   ${skippedStudents}`);
    console.log(`Students Merged:    ${mergedStudents}`);
    console.log(`Librarians Created: ${createdLibrarians}`);
    console.log(`Librarians Skipped: ${skippedLibrarians}`);
    console.log(`Librarians Merged:  ${mergedLibrarians}`);
    console.log(`Admins Skipped:     ${skippedAdmins}`);
    console.log(`Errors Encountered: ${errors}`);
    console.log('======================================\n');

  } catch (err) {
    console.error('Migration crashed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

migrate();
