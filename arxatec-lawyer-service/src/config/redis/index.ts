import { createClient } from 'redis';
import { REDIS_URL } from '../env';
import { logger } from '../logger';

export const redisClient = createClient({
  url: REDIS_URL || 'redis://127.0.0.1:6379',
  socket: {
    connectTimeout: 10000,
  },
});

redisClient.on('connect', () => {
  logger.info('[Redis] Connecting to Redis...');
});

redisClient.on('ready', () => {
  logger.info('[Redis] Redis client ready');
});

redisClient.on('error', (error) => {
  logger.error({
    msg: '[Redis] Redis client error',
    error,
  });
});

redisClient.on('reconnecting', () => {
  logger.warn('[Redis] Redis client reconnecting');
});

export const initRedis = async () => {
  if (redisClient.isOpen) {
    logger.info('[Redis] Redis client already connected');
    return;
  }

  try {
    await redisClient.connect();
    logger.info('[Redis] Redis connected successfully');
  } catch (error) {
    logger.error({
      msg: '[Redis] Redis connection failed',
      error,
    });
    throw error;
  }
};