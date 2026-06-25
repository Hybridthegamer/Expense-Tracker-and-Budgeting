const { fn, col, literal, Op } = require('sequelize');
const { Transaction, Category, Budget, Alert } = require('../models');

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);

    // All-time totals
    const totalIncome = await Transaction.sum('amount', { where: { user_id: userId, type: 'income' } }) || 0;
    const totalExpenses = await Transaction.sum('amount', { where: { user_id: userId, type: 'expense' } }) || 0;

    // This month
    const thisMonthIncome = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'income', date: { [Op.between]: [monthStart, monthEnd] } },
    }) || 0;
    const thisMonthExpenses = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'expense', date: { [Op.between]: [monthStart, monthEnd] } },
    }) || 0;

    // Top spending categories (current month)
    const topCategories = await Transaction.findAll({
      attributes: ['category_id', [fn('SUM', col('amount')), 'total']],
      where: { user_id: userId, type: 'expense', date: { [Op.between]: [monthStart, monthEnd] } },
      include: [{ model: Category, attributes: ['name', 'color'] }],
      group: ['category_id', 'Category.category_id'],
      order: [[literal('total'), 'DESC']],
      limit: 5,
    });

    // Recent transactions
    const recentTransactions = await Transaction.findAll({
      where: { user_id: userId },
      include: [{ model: Category, attributes: ['name', 'color'] }],
      order: [['date', 'DESC'], ['created_at', 'DESC']],
      limit: 5,
    });

    // Monthly bar chart data (last 6 months)
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = d.toISOString().slice(0, 10);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);
      const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      const income = await Transaction.sum('amount', {
        where: { user_id: userId, type: 'income', date: { [Op.between]: [start, end] } },
      }) || 0;
      const expenses = await Transaction.sum('amount', {
        where: { user_id: userId, type: 'expense', date: { [Op.between]: [start, end] } },
      }) || 0;
      months.push({ label, income: parseFloat(income), expenses: parseFloat(expenses) });
    }

    // Spending trend (daily cumulative this month)
    const dailyExpenses = await Transaction.findAll({
      attributes: ['date', [fn('SUM', col('amount')), 'daily_total']],
      where: { user_id: userId, type: 'expense', date: { [Op.between]: [monthStart, monthEnd] } },
      group: ['date'],
      order: [['date', 'ASC']],
      raw: true,
    });

    // Active budgets summary
    const activeBudgets = await Budget.findAll({
      where: {
        user_id: userId,
        is_active: true,
        start_date: { [Op.lte]: monthEnd },
        end_date: { [Op.gte]: monthStart },
      },
      include: [{ model: Category, attributes: ['name', 'color'] }],
    });

    const budgetSummary = await Promise.all(
      activeBudgets.map(async (b) => {
        const spent = await Transaction.sum('amount', {
          where: {
            user_id: userId,
            category_id: b.category_id,
            type: 'expense',
            date: { [Op.between]: [b.start_date, b.end_date] },
          },
        }) || 0;
        const limit = parseFloat(b.amount_limit);
        return {
          budget_id: b.budget_id,
          budget_name: b.budget_name,
          category: b.Category,
          amount_limit: limit,
          total_spent: parseFloat(spent),
          remaining: Math.max(0, limit - parseFloat(spent)),
          utilisation_pct: parseFloat((limit > 0 ? (parseFloat(spent) / limit) * 100 : 0).toFixed(2)),
        };
      })
    );

    const unreadAlerts = await Alert.count({ where: { user_id: userId, is_read: false } });

    return res.status(200).json({
      success: true,
      message: 'Dashboard data retrieved.',
      data: {
        total_income: parseFloat(totalIncome),
        total_expenses: parseFloat(totalExpenses),
        net_balance: parseFloat(totalIncome) - parseFloat(totalExpenses),
        this_month_income: parseFloat(thisMonthIncome),
        this_month_expenses: parseFloat(thisMonthExpenses),
        top_categories: topCategories,
        recent_transactions: recentTransactions,
        monthly_chart: months,
        daily_expenses: dailyExpenses,
        budget_summary: budgetSummary,
        unread_alerts: unreadAlerts,
      },
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { getDashboardStats };
