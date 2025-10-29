# API Reference (Development)

Base URL (development): `http://localhost:4000`

This document summarizes the public API endpoints exposed by the backend used in development. Keep this file small and practical.

---

## Health / Root

### GET /
Simple health check / API root.

Response (200)
```json
{ "ok": true, "msg": "API root" }
```

---
## Users

User-related endpoints are available under `/api/users`. Below are common routes and examples used in this project.

### GET /api/users
- Description: List users (typically for development/admin use only; restrict in production).
- Example request:
  ```
  GET /api/users
  ```
- Success response (200) example:
  ```json
  { "ok": true, "users": [ { "id": "userId", "email": "user@example.com", "createdAt": "2025-10-30T12:34:56Z" } ] }
  ```

### POST /api/users
- Description: Create a new user (registration).
- Request headers: `Content-Type: application/json`
- Request body example:
  ```json
  {
    "email": "user@example.com",
    "password": "secret"
  }
  ```
- Success response (201) example:
  ```json
  { "ok": true, "user": { "id": "userId", "email": "user@example.com" } }
  ```

### POST /api/users/login
- Description: User login (may return a token or session info). This route is often protected by a rate limiter.
- Request headers: `Content-Type: application/json`
- Request body example:
  ```json
  {
    "email": "user@example.com",
    "password": "secret"
  }
  ```
- Success response (200) example:
  ```json
  { "ok": true, "token": "jwt-or-session-token", "user": { "id": "userId", "email": "user@example.com" } }
  ```
- Note: Failed login attempts may trigger rate limiting and return 429.

### cURL examples
```bash
# register
curl -X POST "http://localhost:4000/api/users" -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'

# login
curl -X POST "http://localhost:4000/api/users/login" -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'
```

Notes
- Ensure production endpoints handling user data are protected by authentication and authorization.
- Adjust or remove the public user-listing endpoint in production to avoid exposing user data.
- For full request/response schemas, consider adding an OpenAPI spec.
---

## Models (Sketchfab integration)

### GET /api/models
Fetch a list of Sketchfab models (the server caches results and applies sampling to reduce rate-limits).

Query parameters
- `count` (optional) — number of models to return (integer). Allowed range: 1..24. Default: 24. Frontend commonly uses 9.
- `refresh` (optional) — bypass short-term cache (use `refresh=1` or `refresh=true` to force fresh upstream fetch).
- `cursor` (optional) — Sketchfab cursor token for paging; when provided the server forwards the cursor to Sketchfab.

Examples
```
GET /api/models?count=9
GET /api/models?count=9&refresh=1
GET /api/models?count=9&cursor=abcdef
```

Success response (200)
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

Failure responses
- 4xx — client errors (bad query parameters)
- 5xx — server or upstream errors (Sketchfab rate limits, network issues)

Notes
- The server implements retry with exponential backoff for 429/5xx from Sketchfab.
- By default the server caches a page of Sketchfab results (TTL ~2 minutes). Use `refresh=1` sparingly.

cURL example
```bash
curl -i "http://localhost:4000/api/models?count=9"
curl -i "http://localhost:4000/api/models?count=9&refresh=1"
```

---

## Auth (brief)

Auth routes exist under `/api/auth`. Specific routes and payloads depend on your auth implementation (email verification, resend verification, login, etc.). Example endpoints you may find:

- `GET /api/auth/verify-email?token=...`
- `POST /api/auth/resend-verification-email` (JSON body `{ "email": "user@example.com" }`)

Response format is typically:
```json
{ "ok": true, "message": "..." }
```

---

## Environment & Docker notes

- Use `REDIS_URL` env var to point to Redis instance. In docker-compose set `REDIS_URL=redis://redis:6379`. Locally you may use `redis://127.0.0.1:6379`.
- If docker-compose fails with `Bind for 0.0.0.0:6379 failed: port is already allocated`, either:
  - stop local Redis service occupying port 6379, or
  - remove the `ports` mapping for the `redis` service in `docker-compose.yml` and use the internal Docker network (service name `redis`).

---

## Best practices & troubleshooting

- Avoid frequent `refresh=1` calls; rely on cached results where possible.
- Check server logs when Sketchfab returns empty or non-JSON responses.
- For multi-instance deployments use Redis (not in-memory) for caching.
- Use `curl` or browser Network tab to inspect raw responses when debugging.

---

This file is intended as a concise reference for development. For more detailed API documentation (request/response schemas), maintain a separate spec (OpenAPI/Swagger) if needed.
```// filepath: /Users/wendy/SynologyDrive/course-project-guthib/server/README-API.md
# API Reference (Development)

Base URL (development): `http://localhost:4000`

This document summarizes the public API endpoints exposed by the backend used in development. Keep this file small and practical.

---

## Health / Root

### GET /
Simple health check / API root.

Response (200)
```json
{ "ok": true, "msg": "API root" }
```

---

## Models (Sketchfab integration)

### GET /api/models
Fetch a list of Sketchfab models (the server caches results and applies sampling to reduce rate-limits).

Query parameters
- `count` (optional) — number of models to return (integer). Allowed range: 1..24. Default: 24. Frontend commonly uses 9.
- `refresh` (optional) — bypass short-term cache (use `refresh=1` or `refresh=true` to force fresh upstream fetch).
- `cursor` (optional) — Sketchfab cursor token for paging; when provided the server forwards the cursor to Sketchfab.

Examples
```
GET /api/models?count=9
GET /api/models?count=9&refresh=1
GET /api/models?count=9&cursor=abcdef
```

Success response (200)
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

Failure responses
- 4xx — client errors (bad query parameters)
- 5xx — server or upstream errors (Sketchfab rate limits, network issues)

Notes
- The server implements retry with exponential backoff for 429/5xx from Sketchfab.
- By default the server caches a page of Sketchfab results (TTL ~2 minutes). Use `refresh=1` sparingly.

cURL example
```bash
curl -i "http://localhost:4000/api/models?count=9"
curl -i "http://localhost:4000/api/models?count=9&refresh=1"
```

---

## Auth (brief)

Auth routes exist under `/api/auth`. Specific routes and payloads depend on your auth implementation (email verification, resend verification, login, etc.). Example endpoints you may find:

- `GET /api/auth/verify-email?token=...`
- `POST /api/auth/resend-verification-email` (JSON body `{ "email": "user@example.com" }`)

Response format is typically:
```json
{ "ok": true, "message": "..." }
```

---

## Environment & Docker notes

- Use `REDIS_URL` env var to point to Redis instance. In docker-compose set `REDIS_URL=redis://redis:6379`. Locally you may use `redis://127.0.0.1:6379`.
- If docker-compose fails with `Bind for 0.0.0.0:6379 failed: port is already allocated`, either:
  - stop local Redis service occupying port 6379, or
  - remove the `ports` mapping for the `redis` service in `docker-compose.yml` and use the internal Docker network (service name `redis`).

---

## Best practices & troubleshooting

- Avoid frequent `refresh=1` calls; rely on cached results where possible.
- Check server logs when Sketchfab returns empty or non-JSON responses.
- For multi-instance deployments use Redis (not in-memory) for caching.
- Use `curl` or browser Network tab to inspect raw responses when debugging.

---

This file is intended as a concise reference for development. For more detailed API documentation (request/response schemas), maintain a separate spec (OpenAPI/Swagger) if needed.