const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getAllUsers, getUserById, updateUserRole, getSystemStats } = require('../controllers/adminController');

router.use(protect, adminOnly);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/role', updateUserRole);
router.get('/stats', getSystemStats);

module.exports = router;
