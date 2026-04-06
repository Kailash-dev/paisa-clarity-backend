import { Request, Response, NextFunction } from 'express';
import { Transaction } from '../models';
import { parseSms } from '../services/sms-parser.service';
import { AppError } from '../middleware/error.middleware';
import { z } from 'zod';
import { Op } from 'sequelize';

const importSchema = z.object({
  smsList: z.array(z.string()),
});

export const importSms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    const { smsList } = importSchema.parse(req.body);

    const results = {
      total: smsList.length,
      imported: 0,
      skipped: 0,
      duplicates: 0,
    };

    const transactionsToInsert = [];

    for (const sms of smsList) {
      const parsed = parseSms(sms);
      
      if (!parsed) {
        results.skipped++;
        continue;
      }

      // Check for duplicate globally by hash
      const exists = await Transaction.findOne({ where: { smsHash: parsed.smsHash } });
      if (exists) {
        results.duplicates++;
        continue;
      }

      transactionsToInsert.push({
        ...parsed,
        userId,
        rawSms: sms,
      });
    }

    if (transactionsToInsert.length > 0) {
      await Transaction.bulkCreate(transactionsToInsert);
      results.imported = transactionsToInsert.length;
    }

    res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

export const getTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    
    // Pagination & Filtering
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;
    
    const whereClause: any = { userId };
    
    if (req.query.type) whereClause.type = req.query.type;
    if (req.query.categoryId) whereClause.categoryId = req.query.categoryId;
    if (req.query.startDate && req.query.endDate) {
      whereClause.date = {
        [Op.between]: [new Date(req.query.startDate as string), new Date(req.query.endDate as string)]
      };
    }
    if (req.query.merchant) {
      whereClause.merchant = { [Op.iLike]: `%${req.query.merchant}%` };
    }

    const { count, rows } = await Transaction.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['date', 'DESC']],
    });

    res.status(200).json({
      success: true,
      data: rows,
      meta: { total: count, limit, offset },
    });
  } catch (error) {
    next(error);
  }
};

export const getTransactionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transaction = await Transaction.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!transaction) throw new AppError(404, 'Transaction not found');

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const updateTransactionSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  merchant: z.string().optional().nullable(),
  type: z.enum(['debit', 'credit']).optional(),
});

export const updateTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = updateTransactionSchema.parse(req.body);

    const transaction = await Transaction.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!transaction) throw new AppError(404, 'Transaction not found');

    await transaction.update(validated);

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

export const deleteTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transaction = await Transaction.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!transaction) throw new AppError(404, 'Transaction not found');

    await transaction.destroy(); // Soft delete because paranoid: true is set on model

    res.status(200).json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    next(error);
  }
};
