import { User } from './user.model';
import { Category } from './category.model';
import { Transaction } from './transaction.model';
import { Budget } from './budget.model';

// User Associations
User.hasMany(Transaction, { foreignKey: 'userId', as: 'transactions' });
User.hasMany(Budget, { foreignKey: 'userId', as: 'budgets' });
User.hasMany(Category, { foreignKey: 'userId', as: 'customCategories' }); // Though category might have userId null

// Transaction Associations
Transaction.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Transaction.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Category Associations
Category.hasMany(Transaction, { foreignKey: 'categoryId', as: 'transactions' });
Category.hasMany(Budget, { foreignKey: 'categoryId', as: 'budgets' });
Category.belongsTo(User, { foreignKey: 'userId', as: 'user' }); // Nullable

// Budget Associations
Budget.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Budget.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

export { User, Category, Transaction, Budget };
