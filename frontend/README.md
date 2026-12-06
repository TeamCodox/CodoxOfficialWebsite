# Codox Frontend (`frontend`)

The official web application for **Codox**, built with **Next.js 16** (App Router), **React 19** (with React Compiler enabled), and **Tailwind CSS v4**.

---

## Table of Contents

- [Tech Stack & Versions](#tech-stack--versions)
- [Next.js & Tooling Configuration](#nextjs--tooling-configuration)
- [Directory Structure](#directory-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Routes & SEO Endpoints](#routes--seo-endpoints)
- [Architecture & Key Patterns](#architecture--key-patterns)
- [Updating Site Content](#updating-site-content)

---

## Tech Stack & Versions

Defined in `frontend/package.json`:

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | `16.5.0` | App Router, static/dynamic rendering, Metadata API |
| `react` / `react-dom` | `19.3.1` | UI library |
| `tailwindcss` | `4.3.3` | Utility-first CSS with `@theme` design tokens |
| `@tailwindcss/turbopack` | `4.3.3` | Turbopack CSS loader for Tailwind v4 |
| `babel-plugin-react-compiler` | `1.0.0` | Automatic memoization via React Compiler |
| `lucide-react` | `^1.88.0` | Primary icon library |
| `react-icons` | `^5.7.0` | Brand & supplemental icons |
| `eslint` | `^10` | JavaScript/JSX linting |
| `eslint-config-next` | `16.5.0` | Next.js Core Web Vitals ESLint rules |

---

## Next.js & Tooling Configuration

- **`next.config.mjs`**:
  - `poweredByHeader: false` — removes `X-Powered-By` header.
  - `cacheComponents: true` & `partialPrefetching: true` — Next.js 16 caching & prefetching optimizations.
  - `reactCompiler: true` — enables React Compiler (`babel-plugin-react-compiler`).
  - `turbopack.rules` — wires `*.css` through `@tailwindcss/turbopack`.
  - `images.remotePatterns` — allows `https://lh3.googleusercontent.com`.
  - Security headers on `/(.*)`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **`jsconfig.json`**:
  - Path alias `@/*` maps to `./src/*`.
- **`eslint.config.mjs`**:
  - Uses `eslint-config-next/core-web-vitals` and ignores `.next/**`, `out/**`, `build/**`, `next-env.d.ts`.

---

## Directory Structure

```text
frontend/
├── public/                        # Static favicons (favicon.png, favicon.svg)
├── src/
│   ├── app/                       # Next.js App Router pages & metadata routes
│   │   ├── layout.js              # Root layout, Google Fonts, JSON-LD (Organization, WebSite), AppShell
│   │   ├── page.js                # Home page (/) with FAQ JSON-LD & all landing sections
│   │   ├── globals.css            # Tailwind v4 @import + @theme color/spacing/radius tokens
│   │   ├── error.js               # Global error boundary
│   │   ├── not-found.js           # Custom 404 page
│   │   ├── manifest.js            # Web App Manifest (/manifest.webmanifest)
│   │   ├── robots.js              # /robots.txt generator
│   │   ├── sitemap.js             # /sitemap.xml generator (static + 9 service routes)
│   │   ├── opengraph-image.js     # Dynamic OG image generator
│   │   ├── twitter-image.js       # Dynamic Twitter card image generator
│   │   ├── portfolio/page.js      # Portfolio showcase (/portfolio)
│   │   ├── services/[slug]/page.js# Dynamic SSG service pages (/services/[slug])
│   │   ├── privacy-policy/page.js # Privacy Policy (/privacy-policy)
│   │   └── terms-of-service/page.js # Terms of Service (/terms-of-service)
│   ├── assets/                    # Local images, SVGs, and expertise/tech-stack logos
│   ├── components/
│   │   ├── AppShell.jsx           # Client shell: route transition LoadingBar + useSiteInteractions
│   │   ├── common/                # Header, Marquee, LiquidGlassMagnifier
│   │   ├── legal/components/      # LegalHero, LegalContent, LegalSection, LegalContactInformation
│   │   ├── portfolio/             # PortfolioHero, PortfolioProjects, PortfolioCta
│   │   ├── sections/              # Landing sections (Hero, Services, Projects, Team, Pricing, etc.)
│   │   │   └── pricing/           # PricingCard, PricingModal, PlanComparison
│   │   ├── services/              # ServiceDetailHero, ServiceFeatureGrid, ServiceProcess, ServiceTechStack
│   │   └── ui/                    # Reusable primitives (BentoCard, Button, LiquidGlass, TurnstileWidget, etc.)
│   ├── constants/                 # Centralized site content & configuration
│   │   ├── contact.js             # Contact info & social links
│   │   ├── faqs.js                # FAQ items
│   │   ├── hero.js                # Hero copy & CTAs
│   │   ├── index.js               # Barrel export
│   │   ├── legal.js               # Privacy Policy & Terms of Service content
│   │   ├── navigation.js          # Header & footer navigation links
│   │   ├── pricing.js             # Pricing plans & comparison matrix
│   │   ├── projects.js            # Portfolio projects & case studies
│   │   ├── services.js            # 9 services, slugs, features, & stack mappings
│   │   ├── team.js                # Team members
│   │   ├── techstack.js           # Tech stack logos & categories
│   │   ├── testimonials.js        # Client testimonials
│   │   └── workflow.js            # Process/workflow steps
│   ├── context/
│   │   └── LoadingContext.jsx     # Exposes loading state from AppShell
│   ├── hooks/
│   │   └── useSiteInteractions.js # 3D bento card tilt, pointer glare, & scroll reveal observers
│   └── lib/
│       ├── calendly.js            # Lazy-loads Calendly widget script/CSS & manages body scroll lock
│       ├── seo.js                 # SITE_URL, SITE_CONFIG, createMetadata(), & JSON-LD schema builders
│       └── utils.js               # Shared helper utilities
├── .env.example
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** `v20.18+` (recommended `v22+` / `v24+`)
- **Backend API** running (see [`backend/README.md`](../backend/README.md)) for contact form submissions

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | `https://codox.in` | Canonical base URL for metadata, `sitemap.xml`, `robots.txt`, and JSON-LD (falls back to `VERCEL_PROJECT_PRODUCTION_URL` if set) |
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:5001` | Base URL of the Express backend (`ContactSection.jsx` posts to `${NEXT_PUBLIC_API_URL}/api/contact`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Recommended | `""` | Cloudflare Turnstile public site key rendered by `TurnstileWidget.jsx` |
| `NEXT_PUBLIC_CALENDLY_URL` | No | `https://calendly.com/codoxofficial/30min` | Calendly scheduling URL opened by `src/lib/calendly.js` |

---

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `next dev` | Start Next.js development server |
| `npm run build` | `next build` | Create optimized production build |
| `npm start` | `next start` | Run production server (after `npm run build`) |
| `npm run lint` | `eslint` | Run ESLint across the project |

---

## Routes & SEO Endpoints

### Pages

| Route | Source | Rendering | Description |
| --- | --- | --- | --- |
| `/` | `src/app/page.js` | Static | Main landing page (Hero, Services, Projects, Team, Pricing, Testimonials, Workflow, FAQ, Contact, Footer) |
| `/portfolio` | `src/app/portfolio/page.js` | Static | Full portfolio showcase with projects, CTA, FAQ, and Contact |
| `/services/[slug]` | `src/app/services/[slug]/page.js` | Static (`generateStaticParams`) | Dedicated service detail pages |
| `/privacy-policy` | `src/app/privacy-policy/page.js` | Static | Privacy Policy page |
| `/terms-of-service` | `src/app/terms-of-service/page.js` | Static | Terms of Service page |

**Available `/services/[slug]` routes** (defined in `src/constants/services.js`):
- `/services/web-development`
- `/services/mobile-development`
- `/services/ui-ux-design`
- `/services/admin-panel-development`
- `/services/seo-services`
- `/services/ai-automation`
- `/services/ecommerce-development`
- `/services/backend-development-apis`
- `/services/website-maintenance`

### Metadata & Special Files

- `/sitemap.xml` (`src/app/sitemap.js`) — Lists `/`, `/portfolio`, `/privacy-policy`, `/terms-of-service`, and all 9 `/services/[slug]` pages.
- `/robots.txt` (`src/app/robots.js`) — Allows `/`, disallows `/api/` and `/_next/`, and links to `sitemap.xml`.
- `/manifest.webmanifest` (`src/app/manifest.js`) — PWA manifest (`#000000` theme & background).
- `opengraph-image.js` & `twitter-image.js` — Dynamic social preview images.

---

## Architecture & Key Patterns

1. **Global Shell & Interactions (`AppShell.jsx` + `useSiteInteractions.js`)**:
   - Wraps all routes in `RootLayout` (`src/app/layout.js`).
   - Displays `LoadingBar` on initial load and route transitions via `LoadingContext`.
   - Re-binds `useSiteInteractions` on route changes to power 3D tilt/glare on `.bento-card-wrapper` elements and scroll-reveal animations (respecting `prefers-reduced-motion` and touch devices).
   - Handles smooth scrolling to URL `#hash` targets after navigation.
2. **Contact Form & Cloudflare Turnstile (`ContactSection.jsx` + `TurnstileWidget.jsx`)**:
   - `TurnstileWidget.jsx` lazily injects `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` in dark theme.
   - `ContactSection.jsx` prevents submission until `turnstileToken` is present, sends `POST ${NEXT_PUBLIC_API_URL}/api/contact`, and resets the Turnstile widget after every submission attempt.
3. **Calendly Integration (`src/lib/calendly.js`)**:
   - Dynamically loads Calendly's external script and stylesheet only when triggered, and locks background page scroll while the `.calendly-overlay` modal is open.
4. **SEO & Structured Data (`src/lib/seo.js`)**:
   - `RootLayout` injects `Organization` and `WebSite` JSON-LD schemas.
   - Individual pages inject `FAQPage`, `Service`, `CollectionPage`/`ItemList` (portfolio), and `BreadcrumbList` schemas via `serializeJsonLd()`.
5. **Typography (`src/app/layout.js` & `src/app/globals.css`)**:
   - Loads Google Fonts via `next/font/google`: `Hanken_Grotesk`, `Poppins`, `Playfair_Display` (italic), `Geist`, and `Aref_Ruqaa_Ink`, exposed as CSS variables (`--font-*`).

---

## Updating Site Content

All marketing copy and structured data live in `src/constants/`:

- **Add or edit a service**: Update `SERVICES`, `SERVICE_CONTENT`, and `SERVICE_STACK_KEYS` in `src/constants/services.js`. `generateStaticParams()` and `sitemap.js` pick up new slugs automatically.
- **Add a portfolio project**: Edit `src/constants/projects.js`.
- **Update pricing tiers**: Edit `src/constants/pricing.js`.
- **Update FAQs, Team, Testimonials, or Workflow**: Edit `faqs.js`, `team.js`, `testimonials.js`, or `workflow.js`.
- **Update legal copy**: Edit `src/constants/legal.js`.
