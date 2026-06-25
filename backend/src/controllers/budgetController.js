const { fn, col, Op } = require('sequelize');
const { body } = require('express-validator');
const { Budget, Category, Transaction } = require('../models');

const budgetValidation = [
  body('budget_name').trim().notEmpty().withMessage('Budget name is required.'),
  body('category_id').isInt({ gt: 0 }).withMessage('A valid category is required.'),
  body('amount_limit').isFloat({ gt: 0 }).withMessage('Amount limit must be a positive number.'),
  body('period').isIn(['weekly', 'monthly']).withMessage('Period must be weekly or monthly.'),
  body('start_date').isDate().withMessage('A valid start date is required.'),
  body('end_date').isDate().withMessage('A valid end date is required.'),
];

const computeStats = async (budget) => {
  const result = await Transaction.findOne({
    attributes: [[fn('COALESCE', fn('SUM', col('amount')), 0), 'total_spent']],
    where: {
      user_id: budget.user_id,
      category_id: budget.category_id,
      type: 'expense',
      date: { [Op.between]: [budget.start_date, budget.end_date] },
    },
    raw: true,
  });
  const totalSpent = parseFloat(result.total_spent) || 0;
  const amountLimit = parseFloat(budget.amount_limit);
  return {
    ...budget.toJSON(),
    total_spent: totalSpent,
    remaining: Math.max(0, amountLimit - totalSpent),
    utilisation_pct: parseFloat((amountLimit > 0 ? (totalSpent / amountLimit) * 100 : 0).toFixed(2)),
  };
};

const getBudgets = async (req, res) => {
  try {
    const where = { user_id: req.user.user_id };
    if (req.query.is_active !== undefined) where.is_active = req.query.is_active === 'true';
    const budgets = await Budget.findAll({
      where,
      include: [{ model: Category, attributes: ['category_id', 'name', 'color', 'type'] }],
      order: [['created_at', 'DESC']],
    });
    const withStats = await Promise.all(budgets.map(computeStats));
    return res.status(200).json({ success: true, message: 'Budgets retrieved.', data: { budgets: withStats } });
  } catch (error) {
    console.error('getBudgets error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const createBudget = async (req, res) => {
  try {
    const { budget_name, category_id, amount_limit, period, start_date, end_date } = req.body;
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ success: false, message: 'Start date must be before end date.', data: null });
    }
    const budget = await Budget.create({ user_id: req.user.user_id, budget_name, category_id, amount_limit, period, start_date, end_date });
    const full = await Budget.findByPk(budget.budget_id, {
      include: [{ model: Category, attributes: ['category_id', 'name', 'color'] }],
    });
    return res.status(201).json({ success: true, message: 'Budget created.', data: { budget: await computeStats(full) } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const updateBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({ where: { budget_id: req.params.id, user_id: req.user.user_id } });
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found.', data: null });
    const { budget_name, amount_limit, period, start_date, end_date, is_active } = req.body;
    await budget.update({ budget_name, amount_limit, period, start_date, end_date, is_active });
    const full = await Budget.findByPk(req.params.id, { include: [{ model: Category, attributes: ['category_id', 'name', 'color'] }] });
    return res.status(200).json({ success: true, message: 'Budget updated.', data: { budget: await computeStats(full) } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({ where: { budget_id: req.params.id, user_id: req.user.user_id } });
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found.', data: null });
    await budget.destroy();
    return res.status(200).json({ success: true, message: 'Budget deleted.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget, budgetValidation };
