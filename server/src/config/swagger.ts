import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Paisa-Clarity API',
      version: '1.0.0',
      description: 'API documentation for Paisa-Clarity Expense Tracker Backend',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api`,
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string', nullable: true },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            amount: { type: 'number' },
            type: { type: 'string', enum: ['debit', 'credit'] },
            merchant: { type: 'string', nullable: true },
            date: { type: 'string', format: 'date-time' },
            categoryId: { type: 'string', format: 'uuid', nullable: true },
          },
        },
        Budget: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            categoryId: { type: 'string', format: 'uuid' },
            amount: { type: 'number' },
            period: { type: 'string', enum: ['monthly', 'weekly', 'yearly'] },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Paths to files containing OpenAPI definitions
  apis: ['./src/routes/*.ts'], // It will still pick up JSDoc definitions from here if we decide to add them, but we will define paths directly below.
};

export const specs = swaggerJsdoc(options);

// Manually injecting paths to avoid cluttering route files right now and ensure full OpenAPI coverage quickly
(specs as any).paths = {
  '/auth/signup': {
    post: {
      summary: 'Register a new user',
      tags: ['Auth'],
      security: [],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string' }, email: { type: 'string' }, password: { type: 'string' }, phone: { type: 'string' } } },
          },
        },
      },
      responses: {
        201: { description: 'Created' },
      },
    },
  },
  '/auth/login': {
    post: {
      summary: 'Login user',
      tags: ['Auth'],
      security: [],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string' }, password: { type: 'string' } } },
          },
        },
      },
      responses: {
        200: { description: 'Success' },
      },
    },
  },
  '/auth/refresh': {
    post: {
      summary: 'Refresh access tokens',
      tags: ['Auth'],
      security: [],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object', required: ['refreshToken'], properties: { refreshToken: { type: 'string' } } },
          },
        },
      },
      responses: { 200: { description: 'Success' } },
    },
  },
  '/auth/me': {
    get: { summary: 'Get current user profile', tags: ['Auth'], responses: { 200: { description: 'Success' } } },
  },
  '/auth/logout': {
    post: { summary: 'Logout user', tags: ['Auth'], responses: { 200: { description: 'Success' } } },
  },
  '/transactions/import': {
    post: {
      summary: 'Bulk import raw SMS strings',
      tags: ['Transactions'],
      requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { smsList: { type: 'array', items: { type: 'string' } } } } } } },
      responses: { 200: { description: 'Import Results' } },
    },
  },
  '/transactions': {
    get: {
      summary: 'List transactions',
      tags: ['Transactions'],
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'integer' } },
        { name: 'offset', in: 'query', schema: { type: 'integer' } },
        { name: 'type', in: 'query', schema: { type: 'string', enum: ['credit', 'debit'] } },
      ],
      responses: { 200: { description: 'List of transactions' } },
    },
  },
  '/transactions/{id}': {
    get: { summary: 'Get transaction by ID', tags: ['Transactions'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Success' } } },
    put: { summary: 'Update transaction', tags: ['Transactions'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { categoryId: { type: 'string' }, merchant: { type: 'string' } } } } } }, responses: { 200: { description: 'Success' } } },
    delete: { summary: 'Delete transaction', tags: ['Transactions'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Success' } } },
  },
  '/analytics/monthly': {
    get: {
      summary: 'Get monthly spend aggregated by day',
      tags: ['Analytics'],
      parameters: [{ name: 'year', in: 'query', required: true, schema: { type: 'integer' } }, { name: 'month', in: 'query', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Spend data' } },
    },
  },
  '/analytics/categories': {
    get: {
      summary: 'Get spend broken down by category',
      tags: ['Analytics'],
      parameters: [{ name: 'startDate', in: 'query', required: true, schema: { type: 'string', format: 'date' } }, { name: 'endDate', in: 'query', required: true, schema: { type: 'string', format: 'date' } }],
      responses: { 200: { description: 'Spend data' } },
    },
  },
  '/analytics/merchants': {
    get: {
      summary: 'Get top merchants',
      tags: ['Analytics'],
      parameters: [{ name: 'startDate', in: 'query', required: true, schema: { type: 'string', format: 'date' } }, { name: 'endDate', in: 'query', required: true, schema: { type: 'string', format: 'date' } }, { name: 'limit', in: 'query', schema: { type: 'integer' } }],
      responses: { 200: { description: 'Spend data' } },
    },
  },
  '/budgets': {
    get: { summary: 'List budgets with usage', tags: ['Budgets'], parameters: [{ name: 'period', in: 'query', schema: { type: 'string', enum: ['weekly', 'monthly', 'yearly'] } }], responses: { 200: { description: 'Budgets list' } } },
    post: { summary: 'Create budget', tags: ['Budgets'], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { categoryId: { type: 'string' }, amount: { type: 'number' }, period: { type: 'string' } } } } } }, responses: { 201: { description: 'Created' } } },
  },
  '/budgets/{id}': {
    put: { summary: 'Update budget', tags: ['Budgets'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { amount: { type: 'number' }, period: { type: 'string' } } } } } }, responses: { 200: { description: 'Success' } } },
    delete: { summary: 'Delete budget', tags: ['Budgets'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Success' } } },
  },
};
