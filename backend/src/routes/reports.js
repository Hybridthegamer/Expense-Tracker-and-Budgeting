const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { generateReport, getReportHistory, reportValidation } = require('../controllers/reportController');

router.use(protect);
router.post('/generate', reportValidation, validate, generateReport);
router.get('/history', getReportHistory);

module.exports = router;
