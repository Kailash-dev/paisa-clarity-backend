import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';

import authRoutes from './routes/auth.routes';
import transactionRoutes from './routes/transaction.routes';
import analyticsRoutes from './routes/analytics.routes';
import budgetRoutes from './routes/budget.routes';

import { errorHandler } from './middleware/error.middleware';
import { apiRateLimit } from './middleware/rateLimit.middleware';

import swaggerUi from 'swagger-ui-express';
import { specs } from './config/swagger';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

// Swagger Docs Route (Bypass Rate Limiting for convenience)
app.use(['/api-docs', '/docs'], swaggerUi.serve, swaggerUi.setup(specs, { explorer: true }));

// Rate Limiting (Applied globally except auth which has its own)
app.use('/api', apiRateLimit);

// Logging
app.use(morgan('dev'));

// Payload Parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/budgets', budgetRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
