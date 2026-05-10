const express = require('express');
const router  = express.Router();

const {
  register, login, getMe,
  updateProfile, updatePassword, uploadAvatar,
} = require('../controllers/authController');

const { protect }  = require('../middleware/authMiddleware');
const upload       = require('../config/multer');

// ── Public ───────────────────────────────────────────────────────────────────
router.post('/register', register);
router.post('/login',    login);

// ── Protected ────────────────────────────────────────────────────────────────
router.get('/me',          protect, getMe);
router.put('/profile',     protect, updateProfile);
router.put('/password',    protect, updatePassword);
router.put('/avatar',      protect, upload.single('avatar'), uploadAvatar);

module.exports = router;
