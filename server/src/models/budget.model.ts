import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

interface BudgetAttributes {
  id: string;
  userId: string;
  categoryId: string;
  amount: number;
  period: 'monthly' | 'weekly' | 'yearly';
  createdAt?: Date;
  updatedAt?: Date;
}

interface BudgetCreationAttributes extends Optional<BudgetAttributes, 'id'> {}

export class Budget extends Model<BudgetAttributes, BudgetCreationAttributes> implements BudgetAttributes {
  public id!: string;
  public userId!: string;
  public categoryId!: string;
  public amount!: number;
  public period!: 'monthly' | 'weekly' | 'yearly';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Budget.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      get() {
        const val = this.getDataValue('amount');
        return val === null ? null : parseFloat(val as unknown as string);
      },
    },
    period: {
      type: DataTypes.ENUM('monthly', 'weekly', 'yearly'),
      allowNull: false,
      defaultValue: 'monthly',
    },
  },
  {
    sequelize,
    modelName: 'Budget',
    tableName: 'budgets',
    timestamps: true,
    indexes: [{ unique: true, fields: ['userId', 'categoryId', 'period'] }],
  }
);
