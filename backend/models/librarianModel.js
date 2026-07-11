const mongoose = require('mongoose');

const librarianSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    employeeId: {
      type: String,
      sparse: true,
    },
    department: {
      type: String,
      default: 'Library',
    },
    booksIssued: {
      type: Number,
      default: 0,
    },
    booksReturned: {
      type: Number,
      default: 0,
    },
    permissions: {
      type: [String],
      default: ['issue_book', 'return_book', 'manage_stock'],
    },
    designation: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      default: '',
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      default: 'Profile Incomplete',
    },
    profileImage: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Librarian', librarianSchema);
