const { body } = require('express-validator');
const { Op } = require('sequelize');
const { Category } = require('../models');

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required.'),
  body('type').isIn(['income', 'expense', 'both']).withMessage('Type must be income, expense, or both.'),
  body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Color must be a valid hex colour.'),
];

const getCategories = async (req, res) => {
  try {
    const where = { [Op.or]: [{ user_id: req.user.user_id }, { user_id: null }] };
    if (req.query.type) where.type = { [Op.in]: [req.query.type, 'both'] };
    const categories = await Category.findAll({ where, order: [['is_default', 'DESC'], ['name', 'ASC']] });
    return res.status(200).json({ success: true, message: 'Categories retrieved.', data: { categories } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, type, color } = req.body;
    const existing = await Category.findOne({ where: { name, user_id: req.user.user_id } });
    if (existing) return res.status(409).json({ success: false, message: 'Category already exists.', data: null });
    const category = await Category.create({ user_id: req.user.user_id, name, type, color: color || '#6366f1', is_default: false });
    return res.status(201).json({ success: true, message: 'Category created.', data: { category } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const updateCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ where: { category_id: req.params.id, user_id: req.user.user_id, is_default: false } });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found or is a default category.', data: null });
    await category.update(req.body);
    return res.status(200).json({ success: true, message: 'Category updated.', data: { category } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ where: { category_id: req.params.id, user_id: req.user.user_id, is_default: false } });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found or is a default category.', data: null });
    await category.destroy();
    return res.status(200).json({ success: true, message: 'Category deleted.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory, categoryValidation };
