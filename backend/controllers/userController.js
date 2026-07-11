const User = require('../models/userModel');
const Student = require('../models/studentModel');
const Librarian = require('../models/librarianModel');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '7d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's borrowed books
// @route   GET /api/auth/me/borrowed-books
exports.getMeBorrowedBooks = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id })
      .populate({
        path: 'borrowedBooks.bookId',
        select: 'title author category isbn publisher',
      });

    if (!student) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    // Filter only unreturned books
    const borrowedBooks = student.borrowedBooks.filter(b => !b.isReturned);

    res.status(200).json({
      success: true,
      data: borrowedBooks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's downloaded content
// @route   GET /api/auth/me/downloads
exports.getMeDownloads = async (req, res) => {
  try {
    const DigitalContent = require('../models/digitalContentModel');
    
    const downloads = await DigitalContent.find({
      'downloadedBy.userId': req.user.id,
    }).select('title author type category subject downloadedBy');

    // Map to show only user's download info
    const userDownloads = downloads.map(content => {
      const userDownload = content.downloadedBy.find(
        d => d.userId.toString() === req.user.id.toString()
      );
      return {
        _id: content._id,
        title: content.title,
        author: content.author,
        type: content.type,
        category: content.category,
        subject: content.subject,
        downloadDate: userDownload?.downloadDate,
      };
    });

    res.status(200).json({
      success: true,
      data: userDownloads,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;

    user = await user.save();

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get admin statistics
// @route   GET /api/users/admin/stats
exports.getAdminStats = async (req, res) => {
  try {
    const Book = require('../models/bookModel');
    const DigitalContent = require('../models/digitalContentModel');

    const totalUsers = await User.countDocuments();
    const totalBooks = await Book.countDocuments();
    const totalDigitalContent = await DigitalContent.countDocuments();
    const totalContent = totalBooks + totalDigitalContent;

    const booksDownloads = await Book.aggregate([
      { $group: { _id: null, total: { $sum: '$downloads' } } }
    ]);
    const digitalDownloads = await DigitalContent.aggregate([
      { $group: { _id: null, total: { $sum: '$downloads' } } }
    ]);

    const totalDownloads = (booksDownloads[0]?.total || 0) + (digitalDownloads[0]?.total || 0);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalContent,
        totalDownloads,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
