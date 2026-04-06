import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

interface TransactionAttributes {
  id: string;
  userId: string;
  amount: number;
  type: 'debit' | 'credit';
  merchant?: string | null;
  rawSms?: string | null;
  categoryId?: string | null;
  upiApp?: string | null;
  bankName?: string | null;
  date: Date;
  smsHash?: string | null;
  confidence?: 'high' | 'medium' | 'low';
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface TransactionCreationAttributes
  extends Optional<
    TransactionAttributes,
    'id' | 'merchant' | 'rawSms' | 'categoryId' | 'upiApp' | 'bankName' | 'smsHash' | 'confidence'
  > {}

export class Transaction extends Model<TransactionAttributes, TransactionCreationAttributes> implements TransactionAttributes {
  public id!: string;
  public userId!: string;
  public amount!: number;
  public type!: 'debit' | 'credit';
  public merchant?: string | null;
  public rawSms?: string | null;
  public categoryId?: string | null;
  public upiApp?: string | null;
  public bankName?: string | null;
  public date!: Date;
  public smsHash?: string | null;
  public confidence?: 'high' | 'medium' | 'low';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;
}

Transaction.init(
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
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      get() {
        const val = this.getDataValue('amount');
        return val === null ? null : parseFloat(val as unknown as string);
      },
    },
    type: {
      type: DataTypes.ENUM('debit', 'credit'),
      allowNull: false,
    },
    merchant: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    rawSms: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    upiApp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    bankName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    smsHash: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true, // To prevent duplicate imports
    },
    confidence: {
      type: DataTypes.ENUM('high', 'medium', 'low'),
      allowNull: true,
      defaultValue: 'high',
    },
  },
  {
    sequelize,
    modelName: 'Transaction',
    tableName: 'transactions',
    timestamps: true,
    paranoid: true, // Soft deletes
    indexes: [
      { fields: ['userId', 'date'] },
      { fields: ['userId', 'categoryId'] },
    ],
  }
);
