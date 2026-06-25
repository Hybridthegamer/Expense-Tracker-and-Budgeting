const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { getCategories, createCategory, updateCategory, deleteCategory, categoryValidation } = require('../controllers/categoryController');

router.use(protect);
router.get('/', getCategories);
router.post('/', categoryValidation, validate, createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
