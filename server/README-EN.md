# Server - Course Project Backend

RESTful API server built with Node.js + Express + TypeScript + Mongoose.

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express
- **Language**: TypeScript (ESM)
- **Database**: MongoDB
- **ORM**: Mongoose
- **Dev Tools**: tsx, nodemon

## Project Structure

```
server/
├── src/
│   ├── index.ts              # Application entry point
│   ├── app.ts                # Express app configuration
│   ├── config/
│   │   └── db.ts             # MongoDB connection
│   ├── models/
│   │   └── user.model.ts     # Mongoose data models
│   ├── controllers/
│   │   └── user.controller.ts # Business logic
│   └── routes/
│       └── index.ts          # Route definitions
├── dist/                     # Build output (production)
├── .env                      # Environment variables (not committed)
├── .env.example              # Environment variables template
├── package.json
└── tsconfig.json
```

## Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` and modify for your configuration:

```bash
cp .env.example .env
```

`.env` example:
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/course_project_db
```

### 3. Start MongoDB (Docker)

```bash
# In project root
docker compose up -d

# Or start container individually
docker run -d --name course-mongo -p 27017:27017 -v course_project_mongo:/data/db my-mongo
```

### 4. Start Development Server

```bash
npm run dev
```

Server will run at `http://localhost:4000`

### 5. Build & Production Run

```bash
# Compile TypeScript
npm run build

# Run compiled code
npm start
```

## API Documentation

### Base Information

- **Base URL**: `http://localhost:4000`
- **Content-Type**: `application/json`

### Endpoints

#### Health Check
```http
GET /health
```

Response:
```json
{ "ok": true }
```

#### API Root
```http
GET /api/
```

Response:
```json
{ "ok": true, "msg": "API root" }
```

#### Get All Users
```http
GET /api/users
```

Response:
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

#### Create User
```http
POST /api/users
Content-Type: application/json

{
  "name": "Wendy",
  "email": "wendy@example.com"
}
```

Success Response (201):
```json
{
  "_id": "67f375...",
  "name": "Wendy",
  "email": "wendy@example.com",
  "createdAt": "2025-10-18T...",
  "updatedAt": "2025-10-18T..."
}
```

Error Response (400):
```json
{
  "error": "Validation error message"
}
```

## Testing the API

### Using curl
```bash
# Get all users
curl http://localhost:4000/api/users

# Create user
curl -X POST http://localhost:4000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'
```

### Using REST Client (VS Code Extension)

Create `test.http`:
```http
### Get all users
GET http://localhost:4000/api/users

### Create user
POST http://localhost:4000/api/users
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com"
}
```

## Development Guide

### Directory Structure

- `src/index.ts` - Application entry point, handles server startup and database connection
- `src/app.ts` - Express app configuration, middleware and route mounting
- `src/config/db.ts` - MongoDB connection logic
- `src/models/` - Mongoose data models (Schema)
- `src/controllers/` - Business logic handlers
- `src/routes/` - Route definitions

### Adding New API Endpoints

1. Create new model in `models/`
2. Create controller in `controllers/`
3. Register routes in `routes/`
4. Mount routes in `app.ts` (if needed)

### ESM Notes

This project uses ES Modules:
- All relative imports must include `.js` extension (e.g., `./app.js`)
- `package.json` contains `"type": "module"`
- Cannot use `require()` or `module.exports`

## Troubleshooting

### MongoDB Connection Failed

```
MongooseServerSelectionError: connect ECONNREFUSED
```

**Solution**:
1. Confirm MongoDB container is running: `docker ps --filter name=course-mongo`
2. Check `MONGO_URI` in `.env` is correct
3. Start container: `docker compose up -d` or `docker start course-mongo`

### TypeScript Compilation Error

```
Must use import to load ES Module
```

**Solution**:
1. Ensure `package.json` has `"type": "module"`
2. All relative imports use `.js` extension
3. Clean build cache: `npm run clean && npm run build`

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::4000
```

**Solution**:
1. Change `PORT` in `.env`
2. Or kill the process using the port:
   ```bash
   lsof -ti:4000 | xargs kill -9
   ```

## Available Scripts

```json
{
  "dev": "tsx watch src/index.ts",       // Development mode (hot reload)
  "build": "npm run clean && tsc",        // Compile TypeScript
  "start": "node dist/index.js",          // Run compiled code
  "clean": "rimraf dist"                  // Clean build output
}
```

## Dependencies

### Production Dependencies
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `dotenv` - Environment variable management

### Development Dependencies
- `typescript` - TypeScript compiler
- `tsx` - TypeScript runtime (development)
- `@types/*` - TypeScript type definitions

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/course_project_db` |

## License