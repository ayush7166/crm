const Redis = require('ioredis');
const config = require('./index');
const logger = require('../utils/logger');

let client = null;

const connectRedis = async () => {
  client = new Redis(config.redisUrl, {
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => {
      if (times > 5) return null;
      return Math.min(times * 300, 2000);
    },
    lazyConnect: true,
  });

  client.on('error', (err) => logger.error(`Redis error: ${err.message}`));
  client.on('connect', () => logger.info('Redis connected'));
  client.on('ready', () => logger.info('Redis ready'));

  await client.connect();
};

const getRedisClient = () => client;

module.exports = { connectRedis, getRedisClient };
