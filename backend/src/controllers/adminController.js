const { User, Transaction, Budget, Alert } = require('../models');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']],
    });
    return res.status(200).json({ success: true, message: 'Users retrieved.', data: { users } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password_hash'] } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.', data: null });
    return res.status(200).json({ success: true, message: 'User retrieved.', data: { user } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be user or admin.', data: null });
    }
    await User.update({ role }, { where: { user_id: req.params.id } });
    return res.status(200).json({ success: true, message: 'User role updated.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalTransactions = await Transaction.count();
    const totalBudgets = await Budget.count();
    const totalAlerts = await Alert.count();
    return res.status(200).json({
      success: true,
      message: 'System stats retrieved.',
      data: { total_users: totalUsers, total_transactions: totalTransactions, total_budgets: totalBudgets, total_alerts: totalAlerts },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { getAllUsers, getUserById, updateUserRole, getSystemStats };
