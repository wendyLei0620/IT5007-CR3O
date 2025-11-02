import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const redis = new (IORedis as any)(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true
});

redis.on('error', (error: Error) => {
  console.error('Redis error:', error.message);
});

export default redis;