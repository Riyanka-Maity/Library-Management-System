const express = require('express');
const router = express.Router();

// Controllers
const {
  register,
  login,
  getMe,
} = require('../controllers/authController');

const {
  getMeBorrowedBooks,
  getMeDownloads,
} = require('../controllers/userController');

const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  getAdminStats,
} = require('../controllers/adminUserController');

const {
  completeProfile: completeStudentProfile,
  updateProfile: updateStudentProfile,
} = require('../controllers/studentProfileController');

const {
  completeProfile: completeLibrarianProfile,
  updateProfile: updateLibrarianProfile,
} = require('../controllers/librarianProfileController');

const { protect, authorize } = require('../middleware/auth');

// Auth routes
router.post('/register', register);
router.post('/login', login);

// General User routes
router.get('/me', protect, getMe);
router.get('/me/borrowed-books', protect, getMeBorrowedBooks);
router.get('/me/downloads', protect, getMeDownloads);

// Profile completion & updates
router.post('/student/complete-profile', protect, completeStudentProfile);
router.put('/student/profile', protect, updateStudentProfile);
router.post('/librarian/complete-profile', protect, completeLibrarianProfile);
router.put('/librarian/profile', protect, updateLibrarianProfile);

// Admin-only User Management routes
router.post('/create-user', protect, authorize('admin'), createUser);
router.get('/admin/stats', protect, authorize('admin'), getAdminStats);
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id', protect, authorize('admin'), updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);
router.patch('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

module.exports = router;
