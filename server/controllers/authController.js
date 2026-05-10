const path          = require('path');
const fs            = require('fs');
const User          = require('../models/User');
const generateToken = require('../config/generateToken');

// Helper: build safe user object to return in responses
const safeUser = (u) => ({
  _id:       u._id,
  firstName: u.firstName,
  lastName:  u.lastName,
  email:     u.email,
  role:      u.role,
  avatar:    u.avatar,
  createdAt: u.createdAt,
});

// ── POST /api/auth/register ──────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      res.statusCode = 400;
      throw new Error('Please provide first name, last name, email and password.');
    }

    if (await User.findOne({ email })) {
      res.statusCode = 400;
      throw new Error('An account with that email already exists.');
    }

    const user  = await User.create({ firstName, lastName, email, password });
    const token = generateToken(user._id);

    res.status(201).json({ token, user: safeUser(user) });
  } catch (err) { next(err); }
};

// ── POST /api/auth/login ─────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.statusCode = 400;
      throw new Error('Please provide email and password.');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.statusCode = 401;
      throw new Error('Invalid email or password.');
    }

    const token = generateToken(user._id);
    res.status(200).json({ token, user: safeUser(user) });
  } catch (err) { next(err); }
};

// ── GET /api/auth/me  [protected] ────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({ user: safeUser(req.user) });
  } catch (err) { next(err); }
};

// ── PUT /api/auth/profile  [protected] ───────────────────────────────────────
// Update first name and/or last name
const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName } = req.body;

    if (!firstName && !lastName) {
      res.statusCode = 400;
      throw new Error('Provide at least one field to update (firstName or lastName).');
    }

    const updates = {};
    if (firstName) updates.firstName = firstName.trim();
    if (lastName)  updates.lastName  = lastName.trim();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({ message: 'Profile updated successfully.', user: safeUser(user) });
  } catch (err) { next(err); }
};

// ── PUT /api/auth/password  [protected] ──────────────────────────────────────
// Change password — requires current password confirmation
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.statusCode = 400;
      throw new Error('Please provide currentPassword and newPassword.');
    }

    if (newPassword.length < 6) {
      res.statusCode = 400;
      throw new Error('New password must be at least 6 characters.');
    }

    // Re-fetch with password (select: false in schema)
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.matchPassword(currentPassword))) {
      res.statusCode = 401;
      throw new Error('Current password is incorrect.');
    }

    user.password = newPassword; // pre-save hook will re-hash
    await user.save();

    res.status(200).json({ message: 'Password updated successfully.' });
  } catch (err) { next(err); }
};

// ── PUT /api/auth/avatar  [protected, multer] ─────────────────────────────────
// Upload / replace profile picture
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      res.statusCode = 400;
      throw new Error('No image file provided.');
    }

    // Delete old avatar from disk if it exists
    const existing = await User.findById(req.user._id);
    if (existing.avatar) {
      const oldPath = path.join(__dirname, '../uploads', existing.avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: req.file.filename },
      { new: true }
    );

    res.status(200).json({
      message: 'Avatar updated successfully.',
      user: safeUser(user),
    });
  } catch (err) { next(err); }
};

module.exports = { register, login, getMe, updateProfile, updatePassword, uploadAvatar };
