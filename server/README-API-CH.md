# API 参考（开发）

基础地址（开发环境）：`http://localhost:4000`

本文档简要说明后端在开发环境暴露的公共接口，面向开发者快速参考。

---

## 健康检查 / 根路由

### GET /
简单的健康检查 / API 根。

响应示例（200）：
```json
{ "ok": true, "msg": "API root" }
```

---

## 用户（Users）

用户相关接口位于 `/api/users` 下，常见路由示例如下。

### GET /api/users
- 描述：列出用户（通常仅供开发或管理使用，生产环境应限制访问）。
- 请求示例：
```
GET /api/users
```
- 成功响应示例（200）：
```json
{ "ok": true, "users": [ { "id": "userId", "email": "user@example.com", "createdAt": "2025-10-30T12:34:56Z" } ] }
```

### POST /api/users
- 描述：创建新用户（注册）。
- 请求头：`Content-Type: application/json`
- 请求体示例：
```json
{
  "email": "user@example.com",
  "password": "secret"
}
```
- 成功响应示例（201）：
```json
{ "ok": true, "user": { "id": "userId", "email": "user@example.com" } }
```

### POST /api/users/login
- 描述：用户登录（可能返回 token 或会话信息）。此路由通常受速率限制保护。
- 请求头：`Content-Type: application/json`
- 请求体示例：
```json
{
  "email": "user@example.com",
  "password": "secret"
}
```
- 成功响应示例（200）：
```json
{ "ok": true, "token": "jwt-or-session-token", "user": { "id": "userId", "email": "user@example.com" } }
```
- 注意：连续失败的登录请求可能触发速率限制，返回 429。

### cURL 示例
```bash
# 注册
curl -X POST "http://localhost:4000/api/users" -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'

# 登录
curl -X POST "http://localhost:4000/api/users/login" -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'
```

备注
- 生产环境请确保用户相关接口受认证与授权保护。
- 如无必要，生产不要暴露用户列表接口。
- 如需完整请求/响应字段，建议维护 OpenAPI 规范。

---

## 模型（Models — Sketchfab 集成）

### GET /api/models
从 Sketchfab 获取模型列表（服务端做了缓存与抽样以降低被限流概率）。

查询参数
- `count`（可选）— 要返回的模型数量（整数），取值范围 1..24，默认 24（前端常用 9）。
- `refresh`（可选）— 绕过短期缓存，使用 `refresh=1` 或 `refresh=true` 强制从上游拉新数据。
- `cursor`（可选）— Sketchfab 的分页 cursor；提供时服务端会把 cursor 转发给 Sketchfab。

示例
```
GET /api/models?count=9
GET /api/models?count=9&refresh=1
GET /api/models?count=9&cursor=abcdef
```

成功响应示例（200）
```json
{
  "ok": true,
  "models": [
    {
      "uid": "abc123",
      "name": "Model name",
      "thumbnailUrl": "https://.../thumb.jpg",
      "viewerUrl": "https://sketchfab.com/models/abc123",
      "embedUrl": "https://sketchfab.com/models/abc123/embed"
    }
  ]
}
```

错误响应
- 4xx — 客户端错误（参数格式等）
- 5xx — 服务端或上游错误（Sketchfab 限流、网络等）

说明
- 服务端对来自 Sketchfab 的 429/5xx 实现了指数退避重试。
- 默认缓存一页结果（TTL 约 2 分钟），请谨慎使用 `refresh=1`。

cURL 示例
```bash
curl -i "http://localhost:4000/api/models?count=9"
curl -i "http://localhost:4000/api/models?count=9&refresh=1"
```

---

## 认证（Auth，简要）

认证相关路由位于 `/api/auth`。具体路由与负载视项目实现而定，常见示例：

- `GET /api/auth/verify-email?token=...` — 邮箱验证
- `POST /api/auth/resend-verification-email` — 重新发送验证邮件（JSON：`{ "email": "user@example.com" }`）

典型响应格式：
```json
{ "ok": true, "message": "..." }
```

---

## 环境与 Docker 说明

- 使用 `REDIS_URL` 指定 Redis 地址。在 docker-compose 中设置为 `redis://redis:6379`；本地可用 `redis://127.0.0.1:6379`。
- 若遇到 `Bind for 0.0.0.0:6379 failed: port is already allocated`，可：
  - 停止占用 6379 的本地 Redis 服务，或
  - 在 `docker-compose.yml` 中移除 `ports` 映射，使 Redis 仅在容器网络内访问（通过服务名 `redis`）。

---

## 运行建议与故障排查

- 避免频繁调用 `refresh=1`，尽量依赖缓存结果。
- 当 Sketchfab 返回空或非 JSON 时，请查看服务端日志（后端会打印原始响应以便排查）。
- 多实例部署请使用 Redis（不要仅依赖进程内存缓存）。
- 调试时可使用 `curl` 或浏览器 Network 面板查看原始响应。

---

本文件为开发环境简明参考。如需详细的请求/响应模式，请考虑维护独立的 OpenAPI/Swagger 规范。
```// filepath: /Users/wendy/SynologyDrive/course-project-guthib/server/README-API.md
# API 参考（开发）

基础地址（开发环境）：`http://localhost:4000`

本文档简要说明后端在开发环境暴露的公共接口，面向开发者快速参考。

---

## 健康检查 / 根路由

### GET /
简单的健康检查 / API 根。

响应示例（200）：
```json
{ "ok": true, "msg": "API root" }
```

---

## 用户（Users）

用户相关接口位于 `/api/users` 下，常见路由示例如下。

### GET /api/users
- 描述：列出用户（通常仅供开发或管理使用，生产环境应限制访问）。
- 请求示例：
```
GET /api/users
```
- 成功响应示例（200）：
```json
{ "ok": true, "users": [ { "id": "userId", "email": "user@example.com", "createdAt": "2025-10-30T12:34:56Z" } ] }
```

### POST /api/users
- 描述：创建新用户（注册）。
- 请求头：`Content-Type: application/json`
- 请求体示例：
```json
{
  "email": "user@example.com",
  "password": "secret"
}
```
- 成功响应示例（201）：
```json
{ "ok": true, "user": { "id": "userId", "email": "user@example.com" } }
```

### POST /api/users/login
- 描述：用户登录（可能返回 token 或会话信息）。此路由通常受速率限制保护。
- 请求头：`Content-Type: application/json`
- 请求体示例：
```json
{
  "email": "user@example.com",
  "password": "secret"
}
```
- 成功响应示例（200）：
```json
{ "ok": true, "token": "jwt-or-session-token", "user": { "id": "userId", "email": "user@example.com" } }
```
- 注意：连续失败的登录请求可能触发速率限制，返回 429。

### cURL 示例
```bash
# 注册
curl -X POST "http://localhost:4000/api/users" -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'

# 登录
curl -X POST "http://localhost:4000/api/users/login" -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'
```

备注
- 生产环境请确保用户相关接口受认证与授权保护。
- 如无必要，生产不要暴露用户列表接口。
- 如需完整请求/响应字段，建议维护 OpenAPI 规范。

---

## 模型（Models — Sketchfab 集成）

### GET /api/models
从 Sketchfab 获取模型列表（服务端做了缓存与抽样以降低被限流概率）。

查询参数
- `count`（可选）— 要返回的模型数量（整数），取值范围 1..24，默认 24（前端常用 9）。
- `refresh`（可选）— 绕过短期缓存，使用 `refresh=1` 或 `refresh=true` 强制从上游拉新数据。
- `cursor`（可选）— Sketchfab 的分页 cursor；提供时服务端会把 cursor 转发给 Sketchfab。

示例
```
GET /api/models?count=9
GET /api/models?count=9&refresh=1
GET /api/models?count=9&cursor=abcdef
```

成功响应示例（200）
```json
{
  "ok": true,
  "models": [
    {
      "uid": "abc123",
      "name": "Model name",
      "thumbnailUrl": "https://.../thumb.jpg",
      "viewerUrl": "https://sketchfab.com/models/abc123",
      "embedUrl": "https://sketchfab.com/models/abc123/embed"
    }
  ]
}
```

错误响应
- 4xx — 客户端错误（参数格式等）
- 5xx — 服务端或上游错误（Sketchfab 限流、网络等）

说明
- 服务端对来自 Sketchfab 的 429/5xx 实现了指数退避重试。
- 默认缓存一页结果（TTL 约 2 分钟），请谨慎使用 `refresh=1`。

cURL 示例
```bash
curl -i "http://localhost:4000/api/models?count=9"
curl -i "http://localhost:4000/api/models?count=9&refresh=1"
```

---

## 认证（Auth，简要）

认证相关路由位于 `/api/auth`。具体路由与负载视项目实现而定，常见示例：

- `GET /api/auth/verify-email?token=...` — 邮箱验证
- `POST /api/auth/resend-verification-email` — 重新发送验证邮件（JSON：`{ "email": "user@example.com" }`）

典型响应格式：
```json
{ "ok": true, "message": "..." }
```

---

## 环境与 Docker 说明

- 使用 `REDIS_URL` 指定 Redis 地址。在 docker-compose 中设置为 `redis://redis:6379`；本地可用 `redis://127.0.0.1:6379`。
- 若遇到 `Bind for 0.0.0.0:6379 failed: port is already allocated`，可：
  - 停止占用 6379 的本地 Redis 服务，或
  - 在 `docker-compose.yml` 中移除 `ports` 映射，使 Redis 仅在容器网络内访问（通过服务名 `redis`）。

---

## 运行建议与故障排查

- 避免频繁调用 `refresh=1`，尽量依赖缓存结果。
- 当 Sketchfab 返回空或非 JSON 时，请查看服务端日志（后端会打印原始响应以便排查）。
- 多实例部署请使用 Redis（不要仅依赖进程内存缓存）。
- 调试时可使用 `curl` 或浏览器 Network 面板查看原始响应。

---

本文件为开发环境简明参考。如需详细的请求/响应模式，请考虑维护独立的 OpenAPI/Swagger 规范。