# Codox Backend (`codox-backend`)

The Express 5 API server for the Codox Official Website. It handles contact form submissions (`POST /api/contact`), validates payloads, enforces IP-based rate limiting, verifies Cloudflare Turnstile bot-protection tokens, and forwards inquiries to Telegram.

---

## Table of Contents

- [Tech Stack & Versions](#tech-stack--versions)
- [Directory Structure](#directory-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Request Pipeline & Middleware](#request-pipeline--middleware)
- [Logging](#logging)
- [Deployment Notes](#deployment-notes)

---

## Tech Stack & Versions

Defined in `backend/package.json` (`"type": "module"`):

| Dependency | Version | Purpose |
| --- | --- | --- |
| `express` | `^5.3.0` | Web framework and routing |
| `cors` | `^2.8.6` | Cross-Origin Resource Sharing middleware |
| `express-rate-limit` | `^8.7.5` | IP-based rate limiting for `/api/contact` |
| `dotenv` | `^18.0.10` | Loads `.env` variables at startup |

Built-in Node.js APIs used (no extra dependencies):
- `fetch` and `AbortSignal.timeout(5000)` for Cloudflare Turnstile & Telegram Bot API requests
- `node:crypto` (`crypto.randomUUID()`) for per-request correlation IDs (`X-Request-Id`)
- `node --watch` for development hot-reloading

---

## Directory Structure

```text
backend/
├── src/
│   ├── config/
│   │   ├── env.js                 # Loads & validates required environment variables
│   │   └── urls.js                # Centralized external API endpoints (Turnstile, Telegram)
│   ├── controllers/
│   │   └── contact.controller.js  # Orchestrates validation -> Turnstile -> Telegram -> response
│   ├── middleware/
│   │   ├── contactLimiter.js      # Rate limiter (5 requests / 15 min per IP)
│   │   ├── errorHandler.js        # Global error handler (400, 413, 500 JSON responses)
│   │   └── requestLogger.js       # Assigns X-Request-Id & logs request duration/status
│   ├── routes/
│   │   └── contact.routes.js      # Mounts POST / with contactLimiter & controller
│   ├── services/
│   │   ├── telegram.service.js    # Sends formatted inquiry via Telegram Bot API
│   │   └── turnstile.service.js   # Verifies Turnstile token with Cloudflare siteverify
│   ├── utils/
│   │   └── logger.js              # Structured JSON logger (INFO, WARN, ERROR)
│   ├── validators/
│   │   └── contact.validator.js   # Field presence, length, email, and phone validation
│   ├── app.js                     # Express app configuration, CORS, routes, 404 & error handler
│   └── server.js                  # Starts HTTP server on env.port
├── .env.example
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** `v20.18+` (recommended `v22+` / `v24+`)
- **Telegram Bot**: Create a bot via [@BotFather](https://t.me/BotFather) to get `TELEGRAM_BOT_TOKEN`, and obtain the target `TELEGRAM_CHAT_ID`.
- **Cloudflare Turnstile**: Create a widget in the Cloudflare dashboard to obtain `TURNSTILE_SECRET_KEY`.

---

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

`src/config/env.js` **throws an error on startup** if any required variable is missing.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5001` | Port the HTTP server listens on |
| `FRONTEND_URL` | **Yes** | — | Exact origin allowed by CORS (e.g. `http://localhost:3000` or `https://codox.in`) |
| `TELEGRAM_BOT_TOKEN` | **Yes** | — | Bot token used in `https://api.telegram.org/bot<TOKEN>/sendMessage` |
| `TELEGRAM_CHAT_ID` | **Yes** | — | Target Telegram chat/group/channel ID |
| `TURNSTILE_SECRET_KEY` | **Yes** | — | Server-side secret key for Cloudflare Turnstile verification |

---

## Getting Started

```bash
cd backend
npm install
npm run dev
```

### Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `node --watch src/server.js` | Runs server with automatic restart on file changes |
| `npm start` | `node src/server.js` | Runs server in production mode |

---

## API Reference

### `POST /api/contact`

Validates a contact inquiry, verifies the Cloudflare Turnstile token, and sends a formatted notification to Telegram.

- **CORS**: Only allows `POST` requests from `env.frontendUrl`.
- **Body Size Limit**: `10kb` (`express.json({ limit: "10kb" })`).
- **Rate Limit**: Maximum **5 requests per 15 minutes** per IP (`RateLimit-*` standard headers enabled, legacy `X-RateLimit-*` headers disabled).

#### Request Body (`application/json`)

| Field | Type | Required | Validation Rules |
| --- | --- | --- | --- |
| `name` | `string` | Yes | Non-empty after trim, max `100` characters |
| `email` | `string` | Yes | Non-empty after trim, max `254` characters, matches `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| `phone` | `string` | Yes | Non-empty after trim, max `15` characters, matches `^\+?[0-9\s\-().]+$`, and `7–15` digits |
| `service` | `string` | Yes | Non-empty after trim, max `50` characters |
| `message` | `string` | Yes | Non-empty after trim, max `3000` characters |
| `turnstileToken` | `string` | Yes | Non-empty string; verified against Cloudflare `siteverify` with `remoteip` |

#### Responses

| Status | Meaning | Example Body |
| --- | --- | --- |
| `200 OK` | Inquiry validated, Turnstile passed, Telegram sent | `{ "success": true, "message": "Inquiry submitted successfully!" }` |
| `400 Bad Request` | Missing/invalid field or malformed JSON | `{ "success": false, "message": "Please provide a valid email address." }` |
| `403 Forbidden` | Cloudflare Turnstile verification failed | `{ "success": false, "message": "Security verification failed. Please try again." }` |
| `404 Not Found` | Any route other than `POST /api/contact` | `{ "success": false, "message": "Route not found." }` |
| `413 Payload Too Large` | Request body exceeds `10kb` | `{ "success": false, "message": "Request body is too large." }` |
| `429 Too Many Requests` | Exceeded 5 requests in 15 minutes | `{ "success": false, "message": "Too many requests. Please try again later." }` |
| `500 Internal Server Error` | Telegram API failure or unhandled error | `{ "success": false, "message": "Something went wrong." }` |

---

## Request Pipeline & Middleware

1. **`requestLogger`** (`src/middleware/requestLogger.js`):
   - Generates a UUID `req.id` and attaches it to the response header `X-Request-Id`.
   - Logs method, path, status code, duration (`durationMs`), and IP on response `finish`.
2. **`express.json({ limit: "10kb" })`**:
   - Parses JSON payloads up to `10kb`.
3. **`cors({ origin: env.frontendUrl, methods: ["POST"] })`**:
   - Restricts browser cross-origin access to `FRONTEND_URL` and `POST` requests.
4. **`contactLimiter`** (`src/middleware/contactLimiter.js`):
   - `windowMs: 15 * 60 * 1000`, `limit: 5`. Logs rate-limit hits with `requestId`, `ip`, and `path`.
5. **`submitContactForm`** (`src/controllers/contact.controller.js`):
   - Runs `contactValidator(req.body)`.
   - Calls `verifyTurnstileToken(turnstileToken, req.ip, req.id)` (`5000ms` timeout).
   - Calls `sendTelegramMessage(telegramMessage, req.id)` (`5000ms` timeout).
6. **404 Fallback & `errorHandler`** (`src/middleware/errorHandler.js`):
   - Unmatched routes return `404`.
   - Unhandled errors are logged with stack trace and return sanitized `400`, `413`, or `500` JSON responses.

---

## Logging

`src/utils/logger.js` outputs single-line JSON logs to `stdout`/`stderr`:

```json
{
  "timestamp": "2026-12-06T18:00:00.000Z",
  "level": "INFO",
  "message": "HTTP request",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "method": "POST",
  "path": "/api/contact",
  "statusCode": 200,
  "durationMs": 412,
  "ip": "::1"
}
```

---

## Deployment Notes

- **Reverse Proxy (`trust proxy`)**: If deploying behind Nginx, Cloudflare, Render, Railway, or another reverse proxy, `req.ip` is used for both `contactLimiter` and Cloudflare Turnstile's `remoteip`. Configure `app.set("trust proxy", 1)` (or the appropriate hop count) in `src/app.js` if `req.ip` resolves to the proxy's internal IP.
- **CORS**: Make sure `FRONTEND_URL` matches the exact production origin (including `https://` and without a trailing slash, e.g. `https://codox.in`).
- **Turnstile Test Keys**: For local testing without real challenges, Cloudflare provides official test secret keys; never commit real secrets to `.env.example` or version control.
