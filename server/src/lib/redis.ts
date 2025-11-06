import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_HOST || 'redis://redis:6379';

console.log('Connecting to Redis at', redisUrl);

const redis = new (IORedis as any)(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true
});

redis.on('error', (error: Error) => {
  console.error('Redis error:', error.message);
});

export default redis;