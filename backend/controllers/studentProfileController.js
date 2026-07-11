const Student = require('../models/studentModel');
const User = require('../models/userModel');

// @desc    Complete Student Profile (first-time)
// @route   POST /api/students/complete-profile
exports.completeProfile = async (req, res) => {
  try {
    const { rollNumber, department, semester, phone, address, profileImage } = req.body;
    const userId = req.user.id;

    // Validation
    if (!rollNumber || !department || !semester || !phone || !address) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields to complete profile' });
    }

    // Find the existing Student profile (never call Student.create() here)
    let student = await Student.findOne({ userId });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found. Please contact administration.' });
    }

    student.rollNumber = rollNumber;
    student.department = department;
    student.semester = Number(semester);
    student.phone = phone;
    student.address = address;
    student.status = 'Active'; 
    if (profileImage) {
      student.profileImage = profileImage;
    }

    await student.save();

    // Mark user profileCompleted as true
    await User.findByIdAndUpdate(userId, { 
      profileCompleted: true,
      ...(profileImage ? { profileImage } : {})
    });

    res.status(200).json({
      success: true,
      message: 'Profile completed successfully!',
      data: student,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Student Profile (regular updates)
// @route   PUT /api/students/profile
exports.updateProfile = async (req, res) => {
  try {
    const { department, semester, phone, address, profileImage } = req.body;
    const userId = req.user.id;

    const student = await Student.findOne({ userId });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Roll number is locked after initial submission for students
    student.department = department !== undefined ? department : student.department;
    student.semester = semester !== undefined ? Number(semester) : student.semester;
    student.phone = phone !== undefined ? phone : student.phone;
    student.address = address !== undefined ? address : student.address;
    if (profileImage !== undefined) {
      student.profileImage = profileImage;
      await User.findByIdAndUpdate(userId, { profileImage });
    }

    await student.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      data: student,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
