# Codox Official Website

The official full-stack web application for **Codox** — a digital agency building high-performance websites, mobile apps, UI/UX design, custom admin panels, AI automation, SEO, and brand identities.

This repository contains two decoupled applications:

- **[`frontend/`](./frontend/README.md)** — Next.js 16 (App Router) + React 19 + Tailwind CSS v4 marketing site, portfolio, dynamic service pages, legal pages, and SEO/JSON-LD infrastructure.
- **[`backend/`](./backend/README.md)** — Express 5 API server handling contact form submissions with input validation, rate limiting, Cloudflare Turnstile verification, and Telegram notifications.

---

## Table of Contents

- [Tech Stack & Versions](#tech-stack--versions)
- [Repository Structure](#repository-structure)
- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Quick Start (Local Development)](#quick-start-local-development)
- [Environment Variables Overview](#environment-variables-overview)
- [Available Scripts](#available-scripts)
- [Documentation Links](#documentation-links)

---

## Tech Stack & Versions

### Frontend (`frontend/package.json`)

| Package / Tool | Version | Purpose |
| --- | --- | --- |
| Next.js (`next`) | `16.5.0` | App Router, SSG/SSR, Metadata & SEO |
| React (`react`, `react-dom`) | `19.3.1` | UI rendering (with React Compiler) |
| Tailwind CSS (`tailwindcss`) | `4.3.3` | Utility-first styling (`@theme` tokens) |
| `@tailwindcss/turbopack` | `4.3.3` | Turbopack CSS loader |
| `babel-plugin-react-compiler` | `1.0.0` | Automatic React memoization |
| `lucide-react` | `^1.88.0` | UI icons |
| `react-icons` | `^5.7.0` | Additional icon sets |
| `eslint` / `eslint-config-next` | `^10` / `16.5.0` | Linting & Core Web Vitals rules |

### Backend (`backend/package.json`)

| Package / Tool | Version | Purpose |
| --- | --- | --- |
| Express (`express`) | `^5.3.0` | HTTP server & routing (ES Modules) |
| CORS (`cors`) | `^2.8.6` | Cross-origin policy restricted to `FRONTEND_URL` |
| `express-rate-limit` | `^8.7.5` | Contact endpoint rate limiting |
| `dotenv` | `^18.0.10` | Environment variable loading |

---

## Repository Structure

```text
CodoxOfficialWebsite/
├── backend/                 # Express 5 API server (contact form, Turnstile, Telegram)
│   ├── src/
│   │   ├── config/          # Env validation & external API URLs
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Rate limiter, request logger, error handler
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Cloudflare Turnstile & Telegram integrations
│   │   ├── utils/           # Structured JSON logger
│   │   ├── validators/      # Payload validation
│   │   ├── app.js           # Express app & middleware wiring
│   │   └── server.js        # HTTP server entry point
│   ├── .env.example
│   ├── package.json
│   └── README.md            # Detailed backend documentation
├── frontend/                # Next.js 16 App Router application
│   ├── public/              # Static favicons (favicon.png, favicon.svg)
│   ├── src/
│   │   ├── app/             # Routes, SEO files (sitemap, robots, manifest, OG)
│   │   ├── assets/          # Brand, hero, and tech-stack images
│   │   ├── components/      # Sections, UI primitives, service/portfolio/legal views
│   │   ├── constants/       # Single source of truth for site copy & data
│   │   ├── context/         # LoadingContext for route transition loader
│   │   ├── hooks/           # useSiteInteractions (3D tilt, scroll reveals)
│   │   └── lib/             # SEO/JSON-LD builders, Calendly loader, utilities
│   ├── .env.example
│   ├── eslint.config.mjs
│   ├── jsconfig.json        # Path alias: @/* -> ./src/*
│   ├── next.config.mjs
│   ├── package.json
│   └── README.md            # Detailed frontend documentation
└── README.md                # This file
```

---

## Architecture Overview

1. **Public Web Experience (`frontend`)**:
   - Serves the landing page (`/`), portfolio (`/portfolio`), 9 statically generated service detail pages (`/services/[slug]`), and legal pages (`/privacy-policy`, `/terms-of-service`).
   - All page content (services, projects, pricing, FAQs, team, testimonials, workflow, legal) is driven by centralized modules in `frontend/src/constants/`.
   - Integrates **Calendly** (`src/lib/calendly.js`) for booking 30-minute discovery calls and **Cloudflare Turnstile** (`TurnstileWidget.jsx`) for bot protection on the contact form.
2. **Contact Submission Flow (`frontend` -> `backend`)**:
   - The user fills out the contact form in `ContactSection.jsx` and completes the Cloudflare Turnstile challenge.
   - The frontend sends `POST {NEXT_PUBLIC_API_URL}/api/contact` with the form fields and `turnstileToken`.
   - The backend validates the payload, enforces rate limits (`5` requests per `15` minutes per IP), verifies the token with Cloudflare Turnstile (`siteverify`), and forwards the formatted inquiry to a configured Telegram chat via the Telegram Bot API.

---

## Prerequisites

- **Node.js**: `v20.18+` or `v22+` / `v24+` (the backend uses native `fetch`, `AbortSignal.timeout`, `node:crypto`, and `node --watch`; Next.js `16.5.0` also requires modern Node.js).
- **npm**: Included with Node.js.
- **Cloudflare Turnstile** site key & secret key (for contact form verification).
- **Telegram Bot Token & Chat ID** (to receive contact form inquiries).

---

## Quick Start (Local Development)

Run the backend and frontend in separate terminals.

### 1. Start the Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in FRONTEND_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TURNSTILE_SECRET_KEY in .env
npm run dev
```

> By default, the backend runs on **`http://localhost:5001`**. Ensure `FRONTEND_URL=http://localhost:3000` is set in `backend/.env` so CORS allows requests from the Next.js dev server.

### 2. Start the Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# Configure NEXT_PUBLIC_API_URL=http://localhost:5001 and NEXT_PUBLIC_TURNSTILE_SITE_KEY
npm run dev
```

> The frontend runs on **`http://localhost:3000`**.

---

## Environment Variables Overview

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5001` | Port the Express server listens on |
| `FRONTEND_URL` | **Yes** | — | Allowed CORS origin (e.g. `http://localhost:3000` or `https://codox.in`) |
| `TELEGRAM_BOT_TOKEN` | **Yes** | — | Telegram Bot API token from `@BotFather` |
| `TELEGRAM_CHAT_ID` | **Yes** | — | Target Telegram chat/group/channel ID |
| `TURNSTILE_SECRET_KEY` | **Yes** | — | Cloudflare Turnstile server-side secret key |

### Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | `https://codox.in` | Canonical site URL used for metadata, sitemap, robots, and JSON-LD |
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:5001` | Base URL of the Express backend API |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Recommended | `""` | Cloudflare Turnstile public site key (contact form requires it to submit) |
| `NEXT_PUBLIC_CALENDLY_URL` | No | `https://calendly.com/codoxofficial/30min` | Calendly scheduling link for discovery call modals |

---

## Available Scripts

| Directory | Command | Description |
| --- | --- | --- |
| `backend` | `npm run dev` | Start Express server with `node --watch` auto-reload |
| `backend` | `npm start` | Start Express server in production mode (`node src/server.js`) |
| `frontend` | `npm run dev` | Start Next.js development server (`next dev`) |
| `frontend` | `npm run build` | Build production bundle (`next build`) |
| `frontend` | `npm start` | Start Next.js production server (`next start`) |
| `frontend` | `npm run lint` | Run ESLint (`eslint`) |

---

## Documentation Links

- **[Backend Documentation (`backend/README.md`)](./backend/README.md)** — API contract, validation rules, rate limiting, logging, error handling, and deployment notes.
- **[Frontend Documentation (`frontend/README.md`)](./frontend/README.md)** — Routing, component architecture, constants/content management, styling tokens, SEO, and third-party integrations.
