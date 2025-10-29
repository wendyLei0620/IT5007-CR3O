# Server - Course Project Backend

基于 Node.js + Express + TypeScript + Mongoose 的 RESTful API 服务器。

## 技术栈

- **Runtime**: Node.js 18+
- **Framework**: Express
- **Language**: TypeScript（ESM）
- **Database**: MongoDB
- **ORM**: Mongoose
- **Dev Tools**: tsx, nodemon

## 项目结构

```
server/
├── src/
│   ├── index.ts              # 应用入口
│   ├── app.ts                # Express 应用配置
│   ├── config/
│   │   └── db.ts             # MongoDB 连接
│   ├── models/
│   │   └── user.model.ts     # Mongoose 数据模型
│   ├── controllers/
│   │   └── user.controller.ts # 业务逻辑
│   └── routes/
│       └── index.ts          # 路由定义
├── dist/                     # 编译输出（生产）
├── .env                      # 环境变量（不提交）
├── .env.example              # 环境变量模板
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

复制 `.env.example` 并修改为你的配置：

```bash
cp .env.example .env
```

`.env` 示例：
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/course_project_db
```

### 3. 启动 MongoDB（Docker）

```bash
# 在项目根目录
docker compose up -d

# 或单独启动容器
docker run -d --name course-mongo -p 27017:27017 -v course_project_mongo:/data/db my-mongo
```

### 4. 启动开发服务器

```bash
npm run dev
```

服务器将运行在 `http://localhost:4000`

### 5. 构建与生产运行

```bash
# 编译 TypeScript
npm run build

# 运行编译后的代码
npm start
```

## API 文档

### 基础信息

- **Base URL**: `http://localhost:4000`
- **Content-Type**: `application/json`

### 端点列表

#### 健康检查
```http
GET /health
```

响应：
```json
{ "ok": true }
```

#### API 根路径
```http
GET /api/
```

响应：
```json
{ "ok": true, "msg": "API root" }
```

#### 获取所有用户
```http
GET /api/users
```

响应：
```json
[
  {
    "_id": "67f375...",
    "name": "Wendy",
    "email": "wendy@example.com",
    "createdAt": "2025-10-18T...",
    "updatedAt": "2025-10-18T..."
  }
]
```

#### 创建用户
```http
POST /api/users
Content-Type: application/json

{
  "name": "Wendy",
  "email": "wendy@example.com"
}
```

成功响应（201）：
```json
{
  "_id": "67f375...",
  "name": "Wendy",
  "email": "wendy@example.com",
  "createdAt": "2025-10-18T...",
  "updatedAt": "2025-10-18T..."
}
```

失败响应（400）：
```json
{
  "error": "Validation error message"
}
```

## 测试 API

### 使用 curl
```bash
# 获取所有用户
curl http://localhost:4000/api/users

# 创建用户
curl -X POST http://localhost:4000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'
```

### 使用 REST Client（VS Code 插件）

创建 `test.http`：
```http
### 获取所有用户
GET http://localhost:4000/api/users

### 创建用户
POST http://localhost:4000/api/users
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com"
}
```

## 开发说明

### 目录说明

- `src/index.ts` - 应用入口，负责启动服务器和连接数据库
- `src/app.ts` - Express 应用配置，中间件和路由挂载
- `src/config/db.ts` - MongoDB 连接逻辑
- `src/models/` - Mongoose 数据模型（Schema）
- `src/controllers/` - 业务逻辑处理
- `src/routes/` - 路由定义

### 添加新的 API 端点

1. 在 `models/` 创建新模型
2. 在 `controllers/` 创建控制器
3. 在 `routes/` 注册路由
4. 在 `app.ts` 挂载路由（如需要）

### ESM 注意事项

本项目使用 ES Modules：
- 所有相对导入必须带 `.js` 扩展名（如 `./app.js`）
- `package.json` 包含 `"type": "module"`
- 不能使用 `require()` 或 `module.exports`

## 常见问题

### MongoDB 连接失败

```
MongooseServerSelectionError: connect ECONNREFUSED
```

**解决方法**：
1. 确认 MongoDB 容器正在运行：`docker ps --filter name=course-mongo`
2. 检查 `.env` 中的 `MONGO_URI` 是否正确
3. 启动容器：`docker compose up -d` 或 `docker start course-mongo`

### TypeScript 编译错误

```
Must use import to load ES Module
```

**解决方法**：
1. 确认 `package.json` 有 `"type": "module"`
2. 所有相对导入使用 `.js` 扩展名
3. 清理编译缓存：`npm run clean && npm run build`

### 端口被占用

```
Error: listen EADDRINUSE: address already in use :::4000
```

**解决方法**：
1. 修改 `.env` 中的 `PORT`
2. 或杀死占用端口的进程：
   ```bash
   lsof -ti:4000 | xargs kill -9
   ```

## Scripts 说明

```json
{
  "dev": "tsx watch src/index.ts",       // 开发模式（热重载）
  "build": "npm run clean && tsc",        // 编译 TypeScript
  "start": "node dist/index.js",          // 运行编译后的代码
  "clean": "rimraf dist"                  // 清理编译输出
}
```

## 依赖说明

### 生产依赖
- `express` - Web 框架
- `mongoose` - MongoDB ODM
- `dotenv` - 环境变量管理

### 开发依赖
- `typescript` - TypeScript 编译器
- `tsx` - TypeScript 运行时（开发）
- `@types/*` - TypeScript 类型定义

## 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `PORT` | 服务器端口 | `4000` |
| `MONGO_URI` | MongoDB 连接字符串 | `mongodb://127.0.0.1:27017/course_project_db` |

## License