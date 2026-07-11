const Librarian = require('../models/librarianModel');
const User = require('../models/userModel');

// @desc    Complete Librarian Profile (first-time)
// @route   POST /api/librarians/complete-profile
exports.completeProfile = async (req, res) => {
  try {
    const { employeeId, designation, phone, address, profileImage } = req.body;
    const userId = req.user.id;

    // Validation
    if (!employeeId || !designation || !phone || !address) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields to complete profile' });
    }

    // Find existing Librarian profile (never call Librarian.create() here)
    let librarian = await Librarian.findOne({ userId });
    if (!librarian) {
      return res.status(404).json({ success: false, message: 'Librarian profile not found. Please contact administration.' });
    }

    librarian.employeeId = employeeId;
    librarian.designation = designation;
    librarian.phone = phone;
    librarian.address = address;
    librarian.status = 'Active';
    if (profileImage) {
      librarian.profileImage = profileImage;
    }

    await librarian.save();

    // Mark user profileCompleted as true
    await User.findByIdAndUpdate(userId, { 
      profileCompleted: true,
      ...(profileImage ? { profileImage } : {})
    });

    res.status(200).json({
      success: true,
      message: 'Profile completed successfully!',
      data: librarian,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Librarian Profile (regular updates)
// @route   PUT /api/librarians/profile
exports.updateProfile = async (req, res) => {
  try {
    const { designation, phone, address, profileImage } = req.body;
    const userId = req.user.id;

    const librarian = await Librarian.findOne({ userId });
    if (!librarian) {
      return res.status(404).json({ success: false, message: 'Librarian profile not found' });
    }

    // Employee ID is locked after initial submission for librarians
    librarian.designation = designation !== undefined ? designation : librarian.designation;
    librarian.phone = phone !== undefined ? phone : librarian.phone;
    librarian.address = address !== undefined ? address : librarian.address;
    if (profileImage !== undefined) {
      librarian.profileImage = profileImage;
      await User.findByIdAndUpdate(userId, { profileImage });
    }

    await librarian.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      data: librarian,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
