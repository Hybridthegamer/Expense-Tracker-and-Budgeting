const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Report = sequelize.define(
  'Report',
  {
    report_id: {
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
    report_type: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    period_start: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    period_end: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    format: {
      type: DataTypes.ENUM('PDF', 'CSV'),
      allowNull: false,
    },
  },
  {
    tableName: 'reports',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

module.exports = Report;
