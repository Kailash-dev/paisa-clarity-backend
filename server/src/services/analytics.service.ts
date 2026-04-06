import { Transaction, Category } from '../models';
import { Op, fn, col, literal } from 'sequelize';
import { redisClient } from '../config/redis';

export class AnalyticsService {
  /**
   * getMonthlySpend: Returns total spend grouped by day for a given month and year
   */
  static async getMonthlySpend(userId: string, year: number, month: number) {
    const cacheKey = `analytics:monthly:${userId}:${year}:${month}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const spend = await Transaction.findAll({
      where: {
        userId,
        type: 'debit',
        date: {
          [Op.between]: [startDate, endDate],
        },
      },
      attributes: [
        [fn('date_trunc', 'day', col('date')), 'day'],
        [fn('sum', col('amount')), 'totalAmount'],
      ],
      group: [fn('date_trunc', 'day', col('date'))],
      order: [[fn('date_trunc', 'day', col('date')), 'ASC']],
      raw: true,
    });

    await redisClient.setex(cacheKey, 300, JSON.stringify(spend)); // Cache for 5 mins
    return spend;
  }

  /**
   * getCategoryBreakdown: Returns spend grouped by category for a given date range
   */
  static async getCategoryBreakdown(userId: string, startDate: Date, endDate: Date) {
    const cacheKey = `analytics:categories:${userId}:${startDate.toISOString()}:${endDate.toISOString()}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const breakdown = await Transaction.findAll({
      where: {
        userId,
        type: 'debit',
        date: {
          [Op.between]: [startDate, endDate],
        },
      },
      attributes: [
        'categoryId',
        [fn('sum', col('amount')), 'totalAmount'],
      ],
      include: [{
        model: Category,
        as: 'category',
        attributes: ['name', 'icon', 'color'],
      }],
      group: ['categoryId', 'category.id', 'category.name', 'category.icon', 'category.color'],
      order: [[literal('"totalAmount"'), 'DESC']],
      raw: true,
      nest: true,
    });

    await redisClient.setex(cacheKey, 300, JSON.stringify(breakdown));
    return breakdown;
  }

  /**
   * getTopMerchants: Returns top merchants by spend magnitude
   */
  static async getTopMerchants(userId: string, startDate: Date, endDate: Date, limit = 5) {
    const cacheKey = `analytics:merchants:${userId}:${startDate.toISOString()}:${endDate.toISOString()}:${limit}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const merchants = await Transaction.findAll({
      where: {
        userId,
        type: 'debit',
        merchant: { [Op.not]: null },
        date: {
          [Op.between]: [startDate, endDate],
        },
      },
      attributes: [
        'merchant',
        [fn('sum', col('amount')), 'totalAmount'],
        [fn('count', col('id')), 'transactionCount'],
      ],
      group: ['merchant'],
      order: [[literal('"totalAmount"'), 'DESC']],
      limit,
      raw: true,
    });

    await redisClient.setex(cacheKey, 300, JSON.stringify(merchants));
    return merchants;
  }
}
