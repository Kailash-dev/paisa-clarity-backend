import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { AppError } from '../middleware/error.middleware';
import { z } from 'zod';

export const getMonthlySpend = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    
    // Parse query params
    const year = parseInt(req.query.year as string);
    const month = parseInt(req.query.month as string);

    if (isNaN(year) || isNaN(month)) {
      throw new AppError(400, 'Valid year and month query parameters are required');
    }

    const data = await AnalyticsService.getMonthlySpend(userId, year, month);

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const dateRangeSchema = z.object({
  startDate: z.string().pipe(z.coerce.date()),
  endDate: z.string().pipe(z.coerce.date()),
});

export const getCategoryBreakdown = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    const validated = dateRangeSchema.parse(req.query);

    const data = await AnalyticsService.getCategoryBreakdown(userId, validated.startDate, validated.endDate);

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getTopMerchants = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    const validated = dateRangeSchema.parse({
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    });
    
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;

    const data = await AnalyticsService.getTopMerchants(userId, validated.startDate, validated.endDate, limit);

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
