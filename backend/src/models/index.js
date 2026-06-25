const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Transaction = require('./Transaction');
const Budget = require('./Budget');
const Alert = require('./Alert');
const Report = require('./Report');
const Session = require('./Session');

// User associations
User.hasMany(Transaction, { foreignKey: 'user_id', onDelete: 'CASCADE' });
User.hasMany(Budget, { foreignKey: 'user_id', onDelete: 'CASCADE' });
User.hasMany(Alert, { foreignKey: 'user_id', onDelete: 'CASCADE' });
User.hasMany(Report, { foreignKey: 'user_id', onDelete: 'CASCADE' });
User.hasMany(Session, { foreignKey: 'user_id', onDelete: 'CASCADE' });
User.hasMany(Category, { foreignKey: 'user_id', onDelete: 'CASCADE' });

// Transaction associations
Transaction.belongsTo(User, { foreignKey: 'user_id' });
Transaction.belongsTo(Category, { foreignKey: 'category_id' });

// Budget associations
Budget.belongsTo(User, { foreignKey: 'user_id' });
Budget.belongsTo(Category, { foreignKey: 'category_id' });
Budget.hasMany(Alert, { foreignKey: 'budget_id', onDelete: 'CASCADE' });

// Category associations
Category.belongsTo(User, { foreignKey: 'user_id', allowNull: true });
Category.hasMany(Transaction, { foreignKey: 'category_id' });
Category.hasMany(Budget, { foreignKey: 'category_id' });

// Alert associations
Alert.belongsTo(User, { foreignKey: 'user_id' });
Alert.belongsTo(Budget, { foreignKey: 'budget_id' });

// Report associations
Report.belongsTo(User, { foreignKey: 'user_id' });

// Session associations
Session.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  sequelize,
  User,
  Category,
  Transaction,
  Budget,
  Alert,
  Report,
  Session,
};
