const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Alert = sequelize.define(
  'Alert',
  {
    alert_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'user_id',
      },
    },
    budget_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'budgets',
        key: 'budget_id',
      },
    },
    threshold_pct: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    alert_type: {
      type: DataTypes.ENUM('WARNING', 'EXCEEDED'),
      allowNull: false,
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'alerts',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

module.exports = Alert;
