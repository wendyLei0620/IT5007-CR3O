import Redis from 'ioredis';

// 使用 REDIS_URL 或本地默认
// ioredis 的默认导入在某些 TypeScript 配置下是一个命名空间而非构造签名，
// 将其断言为构造函数类型以便可以使用 new 进行实例化。
const RedisConstructor = (Redis as unknown) as { new (url?: string): any };
const redis = new RedisConstructor(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379');

redis.on('error', (error: Error) => {
  console.error('Redis error', error.message);
});

export default redis;