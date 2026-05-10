const express = require('express');
const router  = express.Router();

const { getAllUsers, getUserById, updateUserRole, deleteUser } = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All routes below require: valid JWT + role === 'admin'
router.use(protect, authorizeRoles('admin'));

router.get('/users',            getAllUsers);
router.get('/users/:id',        getUserById);
router.put('/users/:id/role',   updateUserRole);
router.delete('/users/:id',     deleteUser);

module.exports = router;
