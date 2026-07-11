import React, { useEffect, useState } from 'react';
import { FiX, FiCalendar, FiClock, FiUser, FiHash } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { booksAPI } from '../../services/api';

const BorrowDetailsModal = ({ isOpen, book, onClose }) => {
  const [borrowers, setBorrowers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && book?._id) {
      const fetchBorrowers = async () => {
        try {
          setLoading(true);
          const response = await booksAPI.getBookBorrowers(book._id);
          if (response.data.success) {
            setBorrowers(response.data.data);
          }
        } catch (error) {
          toast.error('Failed to load borrowing records');
        } finally {
          setLoading(false);
        }
      };

      fetchBorrowers();
    }
  }, [isOpen, book]);

  if (!isOpen || !book) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="card w-full max-w-2xl bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div>
            <h3 className="text-xl font-bold">📖 Active Borrow Records</h3>
            <p className="text-xs text-indigo-100 mt-1 truncate max-w-md">For: {book.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 transition-colors text-white"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 text-center">
              <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Fetching borrower details...</p>
            </div>
          ) : borrowers.length > 0 ? (
            <div className="space-y-4">
              {borrowers.map((borrow, index) => {
                // Determine styling based on status
                let statusBadgeColor = 'bg-green-100 text-green-800 border border-green-200';
                if (borrow.status === 'Overdue') {
                  statusBadgeColor = 'bg-red-100 text-red-800 border border-red-200';
                } else if (borrow.status === 'Due Tomorrow' || borrow.status === 'Due Today') {
                  statusBadgeColor = 'bg-amber-100 text-amber-800 border border-amber-200';
                }

                return (
                  <div
                    key={index}
                    className="p-4 border border-gray-200 rounded-xl bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-indigo-200 hover:shadow-sm"
                  >
                    {/* Student Info */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-gray-900 font-semibold">
                        <FiUser className="text-indigo-500" />
                        <span>{borrow.studentName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <FiHash className="text-gray-400" />
                        <span>Roll No: {borrow.rollNumber || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Dates Info */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-600">
                      <div>
                        <span className="text-xs text-gray-400 block">Issue Date</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <FiCalendar size={14} className="text-indigo-400" />
                          <span>{new Date(borrow.issueDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-gray-400 block">Due Date</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <FiCalendar size={14} className="text-indigo-400" />
                          <span>{new Date(borrow.dueDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status & Days remaining */}
                    <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 border-t md:border-t-0 pt-2 md:pt-0">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${statusBadgeColor}`}>
                        {borrow.status}
                      </span>
                      <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        <FiClock size={12} />
                        {borrow.daysRemaining < 0
                          ? `${Math.abs(borrow.daysRemaining)} days overdue`
                          : borrow.daysRemaining === 0
                          ? 'Due today'
                          : `${borrow.daysRemaining} days remaining`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-gray-500">
              <div className="text-5xl mb-3">📭</div>
              <p className="font-semibold text-lg">No Active Borrows</p>
              <p className="text-sm text-gray-400 mt-1">This copy is completely on shelf.</p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end">
          <button
            onClick={onClose}
            className="btn btn-secondary px-6 font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BorrowDetailsModal;
