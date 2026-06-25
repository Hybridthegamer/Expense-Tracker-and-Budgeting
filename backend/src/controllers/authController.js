const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const { User, Category, Session } = require('../models');

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', type: 'expense', color: '#f59e0b', is_default: true },
  { name: 'Transport', type: 'expense', color: '#3b82f6', is_default: true },
  { name: 'Housing & Rent', type: 'expense', color: '#8b5cf6', is_default: true },
  { name: 'Entertainment', type: 'expense', color: '#ec4899', is_default: true },
  { name: 'Healthcare', type: 'expense', color: '#ef4444', is_default: true },
  { name: 'Education', type: 'expense', color: '#10b981', is_default: true },
  { name: 'Shopping', type: 'expense', color: '#f97316', is_default: true },
  { name: 'Utilities', type: 'expense', color: '#6366f1', is_default: true },
  { name: 'Personal Care', type: 'expense', color: '#14b8a6', is_default: true },
  { name: 'Other Expense', type: 'expense', color: '#6b7280', is_default: true },
  { name: 'Salary', type: 'income', color: '#22c55e', is_default: true },
  { name: 'Freelance', type: 'income', color: '#84cc16', is_default: true },
  { name: 'Business', type: 'income', color: '#eab308', is_default: true },
  { name: 'Investment', type: 'income', color: '#06b6d4', is_default: true },
  { name: 'Gift', type: 'income', color: '#a855f7', is_default: true },
  { name: 'Other Income', type: 'income', color: '#94a3b8', is_default: true },
];

const generateToken = (user) =>
  jwt.sign(
    { id: user.user_id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

const registerValidation = [
  body('first_name').trim().notEmpty().withMessage('First name is required.'),
  body('last_name').trim().notEmpty().withMessage('Last name is required.'),
  body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('currency').optional().isLength({ max: 10 }),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

const register = async (req, res) => {
  try {
    const { first_name, last_name, email, password, currency } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.', data: null });
    }
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ first_name, last_name, email, password_hash, currency: currency || 'NGN' });
    await Category.bulkCreate(DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: user.user_id })));
    const token = generateToken(user);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await Session.create({ user_id: user.user_id, token, ip_address: req.ip, expires_at: expiresAt });
    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        token,
        user: { user_id: user.user_id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role, currency: user.currency },
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.', data: null });
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.', data: null });
    const token = generateToken(user);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await Session.create({ user_id: user.user_id, token, ip_address: req.ip, expires_at: expiresAt });
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: { user_id: user.user_id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role, currency: user.currency },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const logout = async (req, res) => {
  try {
    await Session.destroy({ where: { token: req.token } });
    return res.status(200).json({ success: true, message: 'Logged out successfully.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const getProfile = async (req, res) =>
  res.status(200).json({ success: true, message: 'Profile retrieved.', data: { user: req.user } });

const updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, currency } = req.body;
    await User.update({ first_name, last_name, currency }, { where: { user_id: req.user.user_id } });
    const updated = await User.findByPk(req.user.user_id, { attributes: { exclude: ['password_hash'] } });
    return res.status(200).json({ success: true, message: 'Profile updated.', data: { user: updated } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user.user_id);
    const isMatch = await bcrypt.compare(current_password, user.password_hash);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect.', data: null });
    const password_hash = await bcrypt.hash(new_password, 10);
    await User.update({ password_hash }, { where: { user_id: req.user.user_id } });
    await Session.destroy({ where: { user_id: req.user.user_id } });
    return res.status(200).json({ success: true, message: 'Password changed. Please log in again.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { register, login, logout, getProfile, updateProfile, changePassword, registerValidation, loginValidation };
