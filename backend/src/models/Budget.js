const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Budget = sequelize.define(
  'Budget',
  {
    budget_id: {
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
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'category_id',
      },
    },
    budget_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    amount_limit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    period: {
      type: DataTypes.ENUM('weekly', 'monthly'),
      defaultValue: 'monthly',
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'budgets',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

module.exports = Budget;
