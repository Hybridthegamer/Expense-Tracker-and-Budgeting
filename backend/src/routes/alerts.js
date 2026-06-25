const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getAlerts, markAsRead, markAllRead } = require('../controllers/alertController');

router.use(protect);
router.get('/', getAlerts);
router.patch('/:id/read', markAsRead);
router.patch('/read-all', markAllRead);

module.exports = router;
