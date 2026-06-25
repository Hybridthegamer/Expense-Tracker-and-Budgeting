const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { getBudgets, createBudget, updateBudget, deleteBudget, budgetValidation } = require('../controllers/budgetController');

router.use(protect);
router.get('/', getBudgets);
router.post('/', budgetValidation, validate, createBudget);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);

module.exports = router;
