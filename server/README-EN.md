# 服务端 - 课程项目后端

基于 Node.js + Express + TypeScript + Mongoose 的 RESTful API 服务。

## 技术栈

- 运行时：Node.js 18+
- 框架：Express
- 语言：TypeScript（ESM）
- 数据库：MongoDB
- 缓存：Redis
- 开发工具：tsx、nodemon

## 项目结构（简要）

```
server/
├── src/
│   ├── index.ts
│   ├── app.ts
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   └── services/
├── dist/
├── .env
├── .env.example
├── package.json
└── tsconfig.json
```

## 快速开始

### 1. 安装依赖
```bash
cd server
npm install
```

### 2. 配置环境变量
复制 `.env.example` 为 `.env` 并编辑。重要变量示例：
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/course_project_db
# 使用 Docker Compose 时请使用服务名 'redis'
REDIS_URL=redis://redis:6379
```
- 如果在本机运行 Redis（brew / docker），可以使用 `redis://127.0.0.1:6379`。

### 3. 启动所需服务（MongoDB、Redis）
建议从项目根目录使用 Docker Compose 启动：

```bash
# 使用 docker-compose.yml 启动 mongo + redis
docker compose up -d
```

注意：
- 如果宿主机已在 6379 端口运行 Redis，请停止该服务或在 docker-compose 中调整/移除 ports 映射（可让 Redis 仅在容器网络内通过服务名访问）。
- 在 macOS 本地运行 Redis：
  - 使用 Homebrew：`brew install redis` 然后 `brew services start redis`
  - 或者使用 Docker：`docker run -d --name course-redis -p 6379:6379 redis:6-alpine`

### 4. 启动开发服务器
```bash
npm run dev
```
服务器将在 `http://localhost:4000` 运行。

### 5. 构建与生产运行
```bash
npm run build
npm start
```

## Docker Compose 说明
- `docker-compose.yml` 包含 `mongo` 与 `redis` 服务及对应卷配置。
- 若遇到 `Bind for 0.0.0.0:6379 failed: port is already allocated` 错误，请停止占用 6379 的本地进程，或在 `docker-compose.yml` 中移除 redis 的 `ports` 映射，并在 `.env` 中使用 `REDIS_URL=redis://redis:6379`（容器网络内访问）。

## 缓存与限流
- 服务端使用 Redis（或内存回退）缓存从 Sketchfab 获取的结果（默认 TTL 约 2 分钟），以减少触发 Sketchfab 的速率限制。
- 对来自 Sketchfab 的 429 / 5xx 响应实现了带指数退避的重试机制。
- 前端可通过 `refresh` 查询参数强制绕过短期缓存（慎用）。

## 开发指南

### 文件说明
- `src/index.ts` - 应用入口
- `src/app.ts` - Express 应用配置、中间件与路由挂载
- `src/config/db.ts` - MongoDB 连接逻辑
- `src/services/` - 外部 API 集成与缓存逻辑
- `src/controllers/` - 业务处理
- `src/routes/` - 路由定义

### ES Modules
- 项目使用 ES Modules：确保 package.json 中设置了 `"type": "module"`，运行时导入请使用 `.js` 扩展（已编译代码）。

## 故障排查

### 常见问题
- 端口已被占用（例如 Redis 6379 或服务器端口）：
  - 查找进程：`lsof -i :6379` 或 `lsof -i :4000`
  - 停止服务：`brew services stop redis` 或按 PID 杀进程

- Docker 端口分配错误：
  - 停止占用端口的本地服务，或在 docker-compose 中移除 `ports` 映射，让容器仅在 Docker 网络内监听。

- Sketchfab API 错误 / 空响应：
  - 服务端会记录原始响应。若频繁被限流，考虑增加缓存 TTL 或减少请求频率。

## 环境变量

| 变量名       | 说明                          | 默认值 / 示例                                 |
|--------------|-------------------------------|-----------------------------------------------|
| `PORT`       | 服务监听端口                  | `4000`                                        |
| `MONGO_URI`  | MongoDB 连接字符串            | `mongodb://127.0.0.1:27017/course_project_db` |
| `REDIS_URL`  | Redis 连接 URL                | `redis://redis:6379`（在 docker-compose 中）  |

## 可用脚本
```json
{
  "dev": "tsx watch src/index.ts",
  "build": "npm run clean && tsc",
  "start": "node dist/index.js",
  "clean": "rimraf dist"
}
```

## 依赖

### 生产依赖
- express、mongoose、dotenv 等

### 开发依赖
- typescript、tsx、@types/*、nodemon 等

## 许可证