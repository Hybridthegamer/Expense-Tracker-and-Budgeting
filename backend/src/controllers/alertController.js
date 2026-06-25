const { Alert, Budget, Category } = require('../models');

const getAlerts = async (req, res) => {
  try {
    const where = { user_id: req.user.user_id };
    if (req.query.is_read !== undefined) where.is_read = req.query.is_read === 'true';
    const alerts = await Alert.findAll({
      where,
      include: [{
        model: Budget,
        attributes: ['budget_id', 'budget_name', 'amount_limit', 'period'],
        include: [{ model: Category, attributes: ['name', 'color'] }],
      }],
      order: [['created_at', 'DESC']],
    });
    const unread_count = await Alert.count({ where: { user_id: req.user.user_id, is_read: false } });
    return res.status(200).json({ success: true, message: 'Alerts retrieved.', data: { alerts, unread_count } });
  } catch (error) {
    console.error('getAlerts error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const markAsRead = async (req, res) => {
  try {
    const alert = await Alert.findOne({ where: { alert_id: req.params.id, user_id: req.user.user_id } });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.', data: null });
    await alert.update({ is_read: true });
    return res.status(200).json({ success: true, message: 'Alert marked as read.', data: { alert } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

const markAllRead = async (req, res) => {
  try {
    await Alert.update({ is_read: true }, { where: { user_id: req.user.user_id, is_read: false } });
    return res.status(200).json({ success: true, message: 'All alerts marked as read.', data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { getAlerts, markAsRead, markAllRead };
