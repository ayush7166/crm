const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

class CacheService {
  async get(key) {
    const client = getRedisClient();
    if (!client) return null;
    try {
      const value = await client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (err) {
      logger.warn(`Cache get failed for "${key}": ${err.message}`);
      return null;
    }
  }

  async set(key, value, ttlSeconds = 60) {
    const client = getRedisClient();
    if (!client) return;
    try {
      await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      logger.warn(`Cache set failed for "${key}": ${err.message}`);
    }
  }

  async del(key) {
    const client = getRedisClient();
    if (!client) return;
    try {
      await client.del(key);
    } catch (err) {
      logger.warn(`Cache del failed for "${key}": ${err.message}`);
    }
  }

  async delByPattern(pattern) {
    const client = getRedisClient();
    if (!client) return;
    try {
      let cursor = '0';
      do {
        const [next, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = next;
        if (keys.length > 0) await client.del(...keys);
      } while (cursor !== '0');
    } catch (err) {
      logger.warn(`Cache pattern delete failed for "${pattern}": ${err.message}`);
    }
  }
}

module.exports = new CacheService();
