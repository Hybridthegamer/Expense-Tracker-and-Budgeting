const { Op } = require('sequelize');
const { Budget, Transaction, Alert } = require('../models');

/**
 * Algorithm 2: Budget Monitor
 * Checks active budgets for a user/category after an expense transaction
 * and creates WARNING (>=80%) or EXCEEDED (>=100%) alerts as needed.
 *
 * @param {number} user_id
 * @param {number} category_id
 * @param {string} transaction_date - YYYY-MM-DD
 * @returns {Promise<Array>} array of alert statuses
 */
const monitorBudgets = async (user_id, category_id, transaction_date) => {
  const alertStatuses = [];

  try {
    // Step 1: Find all active budgets for this user and category
    // where transaction_date falls within the budget period
    const activeBudgets = await Budget.findAll({
      where: {
        user_id,
        category_id,
        is_active: true,
        start_date: { [Op.lte]: transaction_date },
        end_date: { [Op.gte]: transaction_date },
      },
    });

    // Step 2: For each budget, compute utilisation and create alerts if needed
    for (const budget of activeBudgets) {
      // 2a. Sum all expense transactions in the budget period
      const result = await Transaction.findOne({
        attributes: [
          [
            Transaction.sequelize.fn('COALESCE', Transaction.sequelize.fn('SUM', Transaction.sequelize.col('amount')), 0),
            'total_spent',
          ],
        ],
        where: {
          user_id,
          category_id,
          type: 'expense',
          date: {
            [Op.between]: [budget.start_date, budget.end_date],
          },
        },
        raw: true,
      });

      const totalSpent = parseFloat(result.total_spent) || 0;
      const amountLimit = parseFloat(budget.amount_limit);
      const utilisationPct = (totalSpent / amountLimit) * 100;

      // 2c. Check for EXCEEDED (>=100%)
      if (utilisationPct >= 100) {
        const existingExceeded = await Alert.findOne({
          where: {
            user_id,
            budget_id: budget.budget_id,
            alert_type: 'EXCEEDED',
          },
        });

        if (!existingExceeded) {
          await Alert.create({
            user_id,
            budget_id: budget.budget_id,
            threshold_pct: 100,
            alert_type: 'EXCEEDED',
            is_read: false,
          });
          alertStatuses.push({
            budget_id: budget.budget_id,
            budget_name: budget.budget_name,
            alert_type: 'EXCEEDED',
            utilisation_pct: utilisationPct.toFixed(2),
          });
        }
      }
      // 2d. Check for WARNING (>=80%)
      else if (utilisationPct >= 80) {
        const existingWarning = await Alert.findOne({
          where: {
            user_id,
            budget_id: budget.budget_id,
            alert_type: 'WARNING',
          },
        });

        if (!existingWarning) {
          await Alert.create({
            user_id,
            budget_id: budget.budget_id,
            threshold_pct: 80,
            alert_type: 'WARNING',
            is_read: false,
          });
          alertStatuses.push({
            budget_id: budget.budget_id,
            budget_name: budget.budget_name,
            alert_type: 'WARNING',
            utilisation_pct: utilisationPct.toFixed(2),
          });
        }
      }
    }
  } catch (error) {
    console.error('Budget monitor error:', error);
  }

  return alertStatuses;
};

module.exports = { monitorBudgets };
