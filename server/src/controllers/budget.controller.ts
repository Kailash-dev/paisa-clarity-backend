import { Request, Response, NextFunction } from 'express';
import { Budget, Transaction } from '../models';
import { AppError } from '../middleware/error.middleware';
import { z } from 'zod';
import { Op, fn, col } from 'sequelize';

const budgetSchema = z.object({
  categoryId: z.string().uuid(),
  amount: z.number().positive(),
  period: z.enum(['monthly', 'weekly', 'yearly']).default('monthly'),
});

const updateBudgetSchema = z.object({
  amount: z.number().positive().optional(),
  period: z.enum(['monthly', 'weekly', 'yearly']).optional(),
});

export const createBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    const validated = budgetSchema.parse(req.body);

    const exists = await Budget.findOne({
      where: { userId, categoryId: validated.categoryId, period: validated.period },
    });

    if (exists) {
      throw new AppError(409, `Budget for this category and period already exists`);
    }

    const budget = await Budget.create({ ...validated, userId });

    res.status(201).json({ success: true, data: budget });
  } catch (error) {
    next(error);
  }
};

export const getBudgets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    const period = req.query.period as string || 'monthly';
    
    // Determine the start date for usage calculation
    const now = new Date();
    let startDate: Date;
    if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1);
    } else {
      // weekly
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
      startDate = new Date(now.setDate(diff));
      startDate.setHours(0,0,0,0);
    }

    // Get budgets for the period
    const budgets = await Budget.findAll({
      where: { userId, period },
      attributes: ['id', 'categoryId', 'amount', 'period'],
    });

    // We'll calculate usage mapping for each category ID
    // By getting sum of all transactions for this user between startDate and now grouped by category
    const usage = await Transaction.findAll({
      where: {
        userId,
        type: 'debit',
        date: { [Op.gte]: startDate },
        categoryId: { [Op.in]: budgets.map(b => b.categoryId) }
      },
      attributes: ['categoryId', [fn('sum', col('amount')), 'spent']],
      group: ['categoryId'],
      raw: true
    });

    const usageMap = usage.reduce((acc: Record<string, number>, curr: any) => {
      acc[curr.categoryId] = parseFloat(curr.spent || '0');
      return acc;
    }, {});

    const budgetsWithUsage = budgets.map(b => ({
      ...b.toJSON(),
      spent: usageMap[b.categoryId] || 0,
    }));

    res.status(200).json({ success: true, data: budgetsWithUsage });
  } catch (error) {
    next(error);
  }
};

export const updateBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = updateBudgetSchema.parse(req.body);

    const budget = await Budget.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!budget) throw new AppError(404, 'Budget not found');

    await budget.update(validated);

    res.status(200).json({ success: true, data: budget });
  } catch (error) {
    next(error);
  }
};

export const deleteBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const budget = await Budget.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!budget) throw new AppError(404, 'Budget not found');

    await budget.destroy();

    res.status(200).json({ success: true, message: 'Budget deleted successfully' });
  } catch (error) {
    next(error);
  }
};
