import { config } from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import http from 'http';
import { initSocket } from './sockets/socket.js';
import { startRedisSocketBridge } from './sockets/redisSocketBridge.js';

config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/course_project_db';

async function start() {
    await connectDB(MONGO_URI);

    // 使用同一个 http.Server，用于 express 与 socket.io
    const server = http.createServer(app);

    // 初始化 socket 与 redis->socket 桥
    initSocket(server);
    startRedisSocketBridge();

    server.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

start().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});