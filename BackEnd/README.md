# 🍳 CookVerse Backend API

> **Production-Ready, Secure Authentication & Cloud Backend**  
> Built with Node.js, Express.js (ES Modules), MongoDB Atlas, Mongoose, and JWT.

---

## 📌 Overview

The **CookVerse Backend** powers the AI-driven culinary platform, providing robust, enterprise-grade authentication with:
- **Stateless & Cookie-Based Sessions**: Signed JWTs delivered via secure `HttpOnly` cookies.
- **Defensive Security**: `helmet` headers, strict CORS, rate limiting on auth endpoints, input sanitization, and timing-safe password comparison.
- **Cloud Database**: Directly connected to **MongoDB Atlas** (`CookVerse` database) with graceful connection handling and automated index management.
- **Predictable Error Handling**: Centralized operational error pipeline with standardized JSON schemas.

---

## 🛠️ Technology Stack

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Runtime** | Node.js (v20+) | High-performance asynchronous JavaScript engine |
| **Framework** | Express.js 5.x | Web application framework (ES Modules) |
| **Database** | MongoDB Atlas & Mongoose 9.x | Managed cloud NoSQL database & object modeling |
| **Security** | Helmet, bcrypt, express-rate-limit | HTTP protection, hashing, and brute-force mitigation |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) & `cookie-parser` | Tamper-proof session management |
| **Validation** | Zod (v4) | Strict runtime schema parsing & error formatting |
| **Logging** | Morgan | HTTP request inspection |
| **Testing** | Vitest & Supertest | Automated integration test suite |

---

## 📁 Architecture & Folder Structure

```
BackEnd/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB Atlas connection, sanitization, and events
│   │
│   ├── controllers/
│   │   └── auth.controller.js   # Request handlers: register, login, logout, me
│   │
│   ├── services/
│   │   └── auth.service.js      # Business logic: hashing, JWT signing, user fetching
│   │
│   ├── models/
│   │   └── user.model.js        # Mongoose User model (pre-save hashing, safe JSON)
│   │
│   ├── routes/
│   │   ├── auth.routes.js       # /api/auth endpoints (register, login, logout, me)
│   │   └── health.routes.js     # /api/health monitoring endpoint
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js   # JWT validation from cookies & Authorization headers
│   │   ├── error.middleware.js  # Centralized error formatting & 404 handler
│   │   ├── rateLimit.middleware.js # Brute-force protection for auth routes
│   │   └── validate.middleware.js  # Zod schema validation middleware
│   │
│   ├── validators/
│   │   └── auth.validator.js    # Zod schemas for registration & login
│   │
│   ├── utils/
│   │   ├── ApiError.js          # Custom operational error class
│   │   ├── ApiResponse.js       # Standard JSON response structure
│   │   └── asyncHandler.js      # Try-catch wrapper for async route handlers
│   │
│   ├── app.js                   # Express app setup, CORS, body parsers, routes
│   ├── server.js                # Server entry point: DB initialization & shutdown
│   └── index.js                 # Clean root delegate
│
├── tests/
│   └── auth.test.js             # 13 automated integration tests with Supertest
│
├── .env                         # Local environment configuration (never committed)
├── .env.example                 # Safe environment configuration template
├── .gitignore                   # Excludes .env, node_modules, and build logs
└── package.json                 # Project scripts and dependencies
```

---

## ⚙️ Environment Variables

Create a `.env` file in `BackEnd/` modeled after `.env.example`:

```env
# Server
PORT=8000
NODE_ENV=development

# MongoDB Atlas Database
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/CookVerse?retryWrites=true&w=majority

# Authentication Security
JWT_SECRET=your_long_random_jwt_secret_at_least_32_characters_here
JWT_EXPIRES_IN=1d
COOKIE_NAME=cookverse_token

# Client CORS
CLIENT_URL=http://localhost:5173
```

> ⚠️ **macOS Port Note:** On macOS, Apple AirPlay Receiver (`ControlCenter`) listens on port 5000 by default. To prevent port collision, the CookVerse backend runs on **port 8000** by default.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd BackEnd
npm install
```

### 2. Run in Development Mode (with Nodemon)
```bash
npm run dev
```

### 3. Run in Production Mode
```bash
npm start
```

### 4. Run Automated Tests
```bash
npm test
```

---

## 📡 API Endpoint Reference

### Base URL: `http://localhost:8000/api`

---

### 1. System Health
#### `GET /api/health`
Returns the status of the server and active database connectivity.

**Response `(200 OK)`:**
```json
{
  "status": "healthy",
  "timestamp": "2026-10-15T05:24:07.027Z",
  "uptime": 45,
  "database": {
    "status": "connected"
  }
}
```

---

### 2. User Registration
#### `POST /api/auth/register`
Creates a new account in MongoDB Atlas.

**Request Body:**
```json
{
  "name": "Anshuman Garg",
  "email": "anshuman@cookverse.ai",
  "password": "StrongPassword123!"
}
```

**Response `(201 Created)`:**
```json
{
  "statusCode": 201,
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "id": "6ad063f1ea03ee48d086210f",
      "name": "Anshuman Garg",
      "email": "anshuman@cookverse.ai",
      "role": "user",
      "createdAt": "2026-10-15T05:26:09.915Z",
      "updatedAt": "2026-10-15T05:26:09.915Z"
    }
  }
}
```

---

### 3. User Login
#### `POST /api/auth/login`
Authenticates the user and sets an `HttpOnly` session cookie (`cookverse_token`).

**Request Body:**
```json
{
  "email": "anshuman@cookverse.ai",
  "password": "StrongPassword123!",
  "rememberMe": true
}
```

**Response `(200 OK)`:**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": "6ad063f1ea03ee48d086210f",
      "name": "Anshuman Garg",
      "email": "anshuman@cookverse.ai",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
}
```
**Headers:**
`Set-Cookie: cookverse_token=...; Max-Age=604800; Path=/; HttpOnly; SameSite=Lax`

---

### 4. Get Current User Profile (Protected)
#### `GET /api/auth/me`
Fetches authenticated user identity. Requires either the `cookverse_token` cookie or a Bearer token in the `Authorization` header.

**Headers:**
`Cookie: cookverse_token=<jwt>` or `Authorization: Bearer <jwt>`

**Response `(200 OK)`:**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "User profile retrieved successfully.",
  "data": {
    "user": {
      "id": "6ad063f1ea03ee48d086210f",
      "name": "Anshuman Garg",
      "email": "anshuman@cookverse.ai",
      "role": "user"
    }
  }
}
```

---

### 5. User Logout
#### `POST /api/auth/logout`
Clears the authentication cookie in the client's browser.

**Response `(200 OK)`:**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Logged out successfully."
}
```

---

## 🔒 Security Best Practices Implemented

1. **Password Protection**:
   - Passwords hashed using `bcrypt` with salt rounds = 10.
   - Hash never selected by default in database queries (`select: false`).
   - Plain-text passwords or hashes are completely stripped before serialization.
2. **Cookie Security**:
   - `httpOnly: true` prevents cross-site scripting (XSS) attacks from stealing tokens.
   - `secure: true` automatically enforced in production environments for HTTPS.
   - `sameSite: "lax"` in development and `"none"` with `secure: true` across cross-origin deployments.
3. **Rate Limiting**:
   - `express-rate-limit` enforces a strict 20-request threshold per 15-minute window for `/api/auth/register` and `/api/auth/login`.
4. **Token Security**:
   - JWT algorithms strictly constrained to `HS256`.
   - Token payload contains only the user's ID and role.
5. **Database Protection**:
   - Database credentials are automatically masked from server startup logs.
   - Database queries normalize email addresses to lower-case.
   - MongoDB duplicate key collisions (11000) are gracefully caught as `409 Conflict`.
