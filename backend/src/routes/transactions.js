const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { getTransactions, createTransaction, updateTransaction, deleteTransaction, transactionValidation } = require('../controllers/transactionController');

router.use(protect);
router.get('/', getTransactions);
router.post('/', transactionValidation, validate, createTransaction);
router.put('/:id', transactionValidation, validate, updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;
