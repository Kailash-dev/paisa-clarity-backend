import app from './app';
import { connectDB } from './config/db';
import { connectRedis } from './config/redis';
import { env } from './config/env';

const startServer = async () => {
  try {
    // 1. Connect to PostgreSQL
    await connectDB();

    // 2. Connect to Redis
    await connectRedis();

    // 3. Start Express Server
    app.listen(env.PORT, () => {
      console.log(`🚀 Paisa-Clarity backend running on port ${env.PORT}`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Handle uncaught exceptions gracefully
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception thrown', error);
  process.exit(1);
});
