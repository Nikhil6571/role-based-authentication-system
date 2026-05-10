const User = require('../models/User');

// Helper
const safeUser = (u) => ({
  _id:       u._id,
  firstName: u.firstName,
  lastName:  u.lastName,
  email:     u.email,
  role:      u.role,
  avatar:    u.avatar,
  createdAt: u.createdAt,
});

// ── GET /api/admin/users  ────────────────────────────────────────────────────
// List all users (admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      count: users.length,
      users: users.map(safeUser),
    });
  } catch (err) { next(err); }
};

// ── GET /api/admin/users/:id ─────────────────────────────────────────────────
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { res.statusCode = 404; throw new Error('User not found.'); }
    res.status(200).json({ user: safeUser(user) });
  } catch (err) { next(err); }
};

// ── PUT /api/admin/users/:id/role ────────────────────────────────────────────
// Promote / demote user role
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      res.statusCode = 400;
      throw new Error('Role must be "user" or "admin".');
    }

    // Prevent admin from demoting themselves
    if (req.params.id === req.user._id.toString()) {
      res.statusCode = 400;
      throw new Error('You cannot change your own role.');
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!user) { res.statusCode = 404; throw new Error('User not found.'); }

    res.status(200).json({ message: `Role updated to "${role}".`, user: safeUser(user) });
  } catch (err) { next(err); }
};

// ── DELETE /api/admin/users/:id ──────────────────────────────────────────────
const deleteUser = async (req, res, next) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.user._id.toString()) {
      res.statusCode = 400;
      throw new Error('You cannot delete your own account from admin panel.');
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) { res.statusCode = 404; throw new Error('User not found.'); }

    res.status(200).json({ message: 'User deleted successfully.' });
  } catch (err) { next(err); }
};

module.exports = { getAllUsers, getUserById, updateUserRole, deleteUser };
