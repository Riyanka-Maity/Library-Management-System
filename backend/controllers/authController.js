const User = require('../models/userModel');
const Student = require('../models/studentModel');
const jwt = require('jsonwebtoken');
const { runInTransaction } = require('../utils/transactionHelper');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '7d',
  });
};

// @desc    Register user (public)
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // Verify unique email
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Use transaction to create user and student profile
    const result = await runInTransaction(async (session) => {
      // 1. Create the User with student role (ignore any role sent by client)
      const options = session ? { session } : {};
      const userArray = await User.create(
        [
          {
            name,
            email,
            password,
            role: 'student',
            isActive: true,
            profileCompleted: false,
          },
        ],
        options
      );
      
      const user = userArray[0];

      // 2. Create the linked Student profile with incomplete status
      await Student.create(
        [
          {
            userId: user._id,
            rollNumber: '',
            department: '',
            semester: null,
            phone: '',
            address: '',
            borrowedBooks: [],
            fine: 0,
            registrationDate: new Date(),
            status: 'Profile Incomplete',
          },
        ],
        options
      );

      return user;
    });

    // Generate token
    const token = generateToken(result._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: result._id,
        name: result.name,
        email: result.email,
        role: result.role,
        profileCompleted: result.profileCompleted,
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

    // Check if user is active (Inactive users cannot login)
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Please contact the administrator.',
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    // Retrieve status from student/librarian profile if student/librarian
    let profileStatus = 'Active';
    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      if (student) profileStatus = student.status;
    } else if (user.role === 'librarian') {
      const Librarian = require('../models/librarianModel');
      const librarian = await Librarian.findOne({ userId: user._id });
      if (librarian) profileStatus = librarian.status;
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: profileStatus,
        profileCompleted: user.profileCompleted,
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
    
    // Retrieve status from student/librarian profile if student/librarian
    let profileStatus = 'Active';
    let profileDetails = null;
    
    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      if (student) {
        profileStatus = student.status;
        profileDetails = student;
      }
    } else if (user.role === 'librarian') {
      const Librarian = require('../models/librarianModel');
      const librarian = await Librarian.findOne({ userId: user._id });
      if (librarian) {
        profileStatus = librarian.status;
        profileDetails = librarian;
      }
    }

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        status: profileStatus,
        profileCompleted: user.profileCompleted,
        profileDetails: profileDetails,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
