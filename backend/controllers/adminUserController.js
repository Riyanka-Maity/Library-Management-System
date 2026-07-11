const User = require('../models/userModel');
const Student = require('../models/studentModel');
const Librarian = require('../models/librarianModel');
const { runInTransaction } = require('../utils/transactionHelper');

// @desc    Admin create user (Student, Librarian, Admin)
// @route   POST /api/users/create-user
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, ...profileData } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const validRoles = ['student', 'librarian', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }

    // Verify unique email
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Transaction execution
    const newUser = await runInTransaction(async (session) => {
      const options = session ? { session } : {};
      
      // 1. Create User
      const userArray = await User.create(
        [
          {
            name,
            email,
            password,
            role,
            isActive: true,
            profileCompleted: false,
          },
        ],
        options
      );
      const user = userArray[0];

      let hasProfileData = false;

      // 2. Create Profile based on Role
      if (role === 'student') {
        hasProfileData = !!(profileData.rollNumber && profileData.department && profileData.semester);
        await Student.create(
          [
            {
              userId: user._id,
              rollNumber: profileData.rollNumber || '',
              department: profileData.department || '',
              semester: Number(profileData.semester) || null,
              phone: profileData.phone || '',
              address: profileData.address || '',
              borrowedBooks: [],
              fine: 0,
              registrationDate: new Date(),
              status: hasProfileData ? 'Active' : 'Profile Incomplete',
            },
          ],
          options
        );
      } else if (role === 'librarian') {
        hasProfileData = !!(profileData.employeeId && profileData.designation);
        await Librarian.create(
          [
            {
              userId: user._id,
              employeeId: profileData.employeeId || '',
              designation: profileData.designation || '',
              phone: profileData.phone || '',
              address: profileData.address || '',
              joiningDate: new Date(),
              status: hasProfileData ? 'Active' : 'Profile Incomplete',
            },
          ],
          options
        );
      } else if (role === 'admin') {
        // Admin profile is completed immediately
        user.profileCompleted = true;
        await user.save(options);
      }

      if (hasProfileData && role !== 'admin') {
        user.profileCompleted = true;
        await user.save(options);
      }

      return user;
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        profileCompleted: newUser.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin get all users (optionally filter by role)
// @route   GET /api/users
exports.getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let filter = {};
    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter).select('-password');
    const enrichedUsers = [];

    // Enrich users with profile details
    for (let user of users) {
      let profile = null;
      if (user.role === 'student') {
        profile = await Student.findOne({ userId: user._id });
      } else if (user.role === 'librarian') {
        profile = await Librarian.findOne({ userId: user._id });
      }
      enrichedUsers.push({
        ...user.toObject(),
        profile,
      });
    }

    res.status(200).json({
      success: true,
      count: enrichedUsers.length,
      data: enrichedUsers,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin get user by ID
// @route   GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ userId: user._id }).populate({
        path: 'borrowedBooks.bookId',
        select: 'title author isbn',
      });
    } else if (user.role === 'librarian') {
      profile = await Librarian.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      data: {
        ...user.toObject(),
        profile,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin update user and profile details
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, ...profileData } = req.body;

    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify unique email if updated
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email already exists' });
      }
    }

    await runInTransaction(async (session) => {
      const options = session ? { session } : {};

      // 1. Update Core User Details
      user.name = name || user.name;
      user.email = email || user.email;
      if (role && ['student', 'librarian', 'admin'].includes(role)) {
        user.role = role;
      }
      await user.save(options);

      // 2. Update Role Profile details if matching role
      if (user.role === 'student') {
        let student = await Student.findOne({ userId: user._id });
        if (!student) {
          student = new Student({ userId: user._id });
        }
        student.rollNumber = profileData.rollNumber !== undefined ? profileData.rollNumber : student.rollNumber;
        student.department = profileData.department !== undefined ? profileData.department : student.department;
        student.semester = profileData.semester !== undefined ? Number(profileData.semester) : student.semester;
        student.phone = profileData.phone !== undefined ? profileData.phone : student.phone;
        student.address = profileData.address !== undefined ? profileData.address : student.address;
        student.status = profileData.status !== undefined ? profileData.status : student.status;
        await student.save(options);

        // Update profileCompleted based on status
        user.profileCompleted = student.status === 'Active';
        await user.save(options);
      } else if (user.role === 'librarian') {
        let librarian = await Librarian.findOne({ userId: user._id });
        if (!librarian) {
          librarian = new Librarian({ userId: user._id });
        }
        librarian.employeeId = profileData.employeeId !== undefined ? profileData.employeeId : librarian.employeeId;
        librarian.designation = profileData.designation !== undefined ? profileData.designation : librarian.designation;
        librarian.phone = profileData.phone !== undefined ? profileData.phone : librarian.phone;
        librarian.address = profileData.address !== undefined ? profileData.address : librarian.address;
        librarian.status = profileData.status !== undefined ? profileData.status : librarian.status;
        await librarian.save(options);

        // Update profileCompleted based on status
        user.profileCompleted = librarian.status === 'Active';
        await user.save(options);
      } else if (user.role === 'admin') {
        user.profileCompleted = true;
        await user.save(options);
      }
    });

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin delete user and their profile details
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await runInTransaction(async (session) => {
      const options = session ? { session } : {};

      // 1. Delete associated profile details
      if (user.role === 'student') {
        await Student.findOneAndDelete({ userId: user._id }, options);
      } else if (user.role === 'librarian') {
        await Librarian.findOneAndDelete({ userId: user._id }, options);
      }

      // 2. Delete main User document
      await User.findByIdAndDelete(user._id, options);
    });

    res.status(200).json({
      success: true,
      message: 'User and profile documents deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin toggle user active status
// @route   PATCH /api/users/:id/toggle-status
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User status changed to ${user.isActive ? 'Active' : 'Inactive'}`,
      data: user,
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
    const totalBooks = await Book.countDocuments(); // unique titles count
    const totalDigitalContent = await DigitalContent.countDocuments();

    // Sum up quantity and availableQuantity
    const bookAggregation = await Book.aggregate([
      {
        $group: {
          _id: null,
          totalCopies: { $sum: '$quantity' },
          availableCopies: { $sum: '$availableQuantity' }
        }
      }
    ]);

    const totalCopies = bookAggregation[0]?.totalCopies || 0;
    const availableBooks = bookAggregation[0]?.availableCopies || 0;
    const borrowedBooks = totalCopies - availableBooks;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalBooks,
        availableBooks,
        borrowedBooks,
        totalDigitalContent,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
