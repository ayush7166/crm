const app = require('./app');
const connectDB = require('./config/database');
const { connectRedis } = require('./config/redis');
const config = require('./config');
const logger = require('./utils/logger');

const startServer = async () => {
  await connectDB();

  try {
    await connectRedis();
  } catch (err) {
    logger.warn(`Redis unavailable — caching disabled: ${err.message}`);
  }

  const server = app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
    server.close(() => process.exit(1));
  });
};

startServer();

