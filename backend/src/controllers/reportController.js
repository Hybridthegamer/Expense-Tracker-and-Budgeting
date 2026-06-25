const { body } = require('express-validator');
const { Transaction, Category, Report } = require('../models');
const { Op } = require('sequelize');
const { generatePDF, generateCSV } = require('../utils/reportGenerator');

const reportValidation = [
  body('start_date').isDate().withMessage('A valid start date is required.'),
  body('end_date').isDate().withMessage('A valid end date is required.'),
  body('format').isIn(['PDF', 'CSV']).withMessage('Format must be PDF or CSV.'),
];

const generateReport = async (req, res) => {
  try {
    const { start_date, end_date, format } = req.body;

    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ success: false, message: 'Start date must be before end date.', data: null });
    }

    const transactions = await Transaction.findAll({
      where: {
        user_id: req.user.user_id,
        date: { [Op.between]: [start_date, end_date] },
      },
      include: [{ model: Category, attributes: ['name', 'color', 'type'] }],
      order: [['date', 'ASC']],
    });

    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const netBalance = totalIncome - totalExpenses;

    const categoryBreakdown = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const catName = t.Category ? t.Category.name : 'Uncategorised';
        categoryBreakdown[catName] = (categoryBreakdown[catName] || 0) + parseFloat(t.amount);
      });

    const reportData = {
      user: req.user,
      start_date,
      end_date,
      transactions,
      totalIncome,
      totalExpenses,
      netBalance,
      categoryBreakdown,
      currency: req.user.currency || 'NGN',
    };

    await Report.create({
      user_id: req.user.user_id,
      report_type: 'transaction_summary',
      period_start: start_date,
      period_end: end_date,
      format,
    });

    if (format === 'PDF') {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="expense-report-${start_date}-to-${end_date}.pdf"`);
      generatePDF(reportData, res);
    } else {
      const csv = generateCSV(reportData);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="expense-report-${start_date}-to-${end_date}.csv"`);
      res.send(csv);
    }
  } catch (error) {
    console.error('generateReport error:', error);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: 'Server error.', data: null });
    }
  }
};

const getReportHistory = async (req, res) => {
  try {
    const reports = await Report.findAll({
      where: { user_id: req.user.user_id },
      order: [['created_at', 'DESC']],
      limit: 20,
    });
    return res.status(200).json({ success: true, message: 'Report history retrieved.', data: { reports } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.', data: null });
  }
};

module.exports = { generateReport, getReportHistory, reportValidation };
