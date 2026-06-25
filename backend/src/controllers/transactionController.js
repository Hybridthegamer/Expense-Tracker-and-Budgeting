const { Op } = require('sequelize');
const { body } = require('express-validator');
const { Transaction, Category } = require('../models');
const { monitorBudgets } = require('../utils/budgetMonitor');

const transactionValidation = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense.'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number.'),
  body('category_id').isInt({ gt: 0 }).withMessage('A valid category is required.'),
  body('date').isDate().withMessage('A valid date is required.'),
  body('description').optional().isLength({ max: 500 }),
];

const getTransactions = async (req, res) => {
  try {
    const { type, category_id, start_date, end_date, search, page = 1, limit = 10 } = req.query;
    const where = { user_id: req.user.user_id };
    if (type) where.type = type;
    if (category_id) where.category_id = category_id;
    if (start_date || end_date) {
      where.date = {};
      if (start_date) where.date[Op.gte] = start_date;
      if (end_date) where.date[Op.lte] = end_date;
    }
    if (search) where.description = { [Op.like]: `%${search}%` };
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Transaction.findAndCountAll({
      where,
      include: [{ model: Category, attributes: ['category_id', 'name', 'color', 'type'] }],
      order: [['date', 'DESC'], ['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    return res.status(200).json({
      success: true,
      message: 'Transactions retrieved.',
      data: { transactions: rows, total: count, page: parseInt(page), total_pages: Math.ceil(count / parseInt(limit)) },
    });
  } catch (error) {
    console.error('getTransactions error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { type, amount, category_id, date, description } = req.body;
    const transaction = await Transaction.create({ user_id: req.user.user_id, type, amount, category_id, date, description });
    const full = await Transaction.findByPk(transaction.transaction_id, {
      include: [{ model: Category, attributes: ['category_id', 'name', 'color'] }],
    });
    if (type === 'expense') {
      setImmediate(() => monitorBudgets(req.user.user_id, category_id, date).catch(console.error));
    }
    return res.status(201).json({ success: true, message: 'Transaction created.', data: { transaction: full } });
  } catch (error) {
    console.error('createTransaction error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findOne({ where: { transaction_id: id, user_id: req.user.user_id } });
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.', data: null });
    const { type, amount, category_id, date, description } = req.body;
    await transaction.update({ type, amount, category_id, date, description });
    const full = await Transaction.findByPk(id, {
      include: [{ model: Category, attributes: ['category_id', 'name', 'color'] }],
    });
    if (type === 'expense') {
      setImmediate(() => monitorBudgets(req.user.user_id, category_id, date).catch(console.error));
    }
    return res.status(200).json({ success: true, message: 'Transaction updated.', data: { transaction: full } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findOne({ where: { transaction_id: id, user_id: req.user.user_id } });
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.', data: null });
    await transaction.destroy();
    return res.status(200).json({ success: true, message: 'Transaction deleted.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { getTransactions, createTransaction, updateTransaction, deleteTransaction, transactionValidation };
