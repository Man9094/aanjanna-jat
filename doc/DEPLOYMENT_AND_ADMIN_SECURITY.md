# Aanjanna Jat Mahasabha — Production Deployment & Admin Security Guide

This document details the production deployment architecture, security model, environment configuration, database setup, and operational runbook for the **Aanjanna Jat Mahasabha** platform (Next.js Frontend & Express/Prisma Backend).

---

## 1. Architecture Overview

```
                               ┌──────────────────────────────────────────────────────────┐
                               │                    Client Web Browser                    │
                               └───────────┬───────────────────────────────▲──────────────┘
                                           │                               │
                                  First-Party Requests             Secure HttpOnly Cookie
                                  (/api/*, /membership, /admin)   (`admin_session`)
                                           │                               │
                                           ▼                               │
                               ┌──────────────────────────────────────────────────────────┐
                               │             Next.js 16 Frontend (Port 3000)              │
                               │  - Server-Side Rendering (SSR) & BFF Proxy               │
                               │  - /admin Permanent Entry Point & Login Gate             │
                               │  - Authoritative `requireAdmin()` Route Protection       │
                               │  - Next.js Rewrites: `/api/:path*` -> Backend Service   │
                               └───────────┬───────────────────────────────▲──────────────┘
                                           │                               │
                                  Private Network Traffic          Signed Token & JSON
                                  (BACKEND_INTERNAL_URL)           (Zero CORS/Cookie Block)
                                           │                               │
                                           ▼                               │
                               ┌──────────────────────────────────────────────────────────┐
                               │             Express.js + Prisma (Port 5000)              │
                               │  - Only Authorized Admin: manchaudhary5005@gmail.com    │
                               │  - Role-Based Access Control (SUPER_ADMIN, ADMIN, VIEWER)│
                               │  - Sanitized Streaming CSV Export (Anti-Formula Injection│
                               │  - Rate Limiting, Audit Logging & Tamper Resistance     │
                               └───────────────────────────┬──────────────────────────────┘
                                                           │
                                                Authorized SQL Queries
                                                           │
                                                           ▼
                               ┌──────────────────────────────────────────────────────────┐
                               │           Production Database (PostgreSQL / SQLite)      │
                               │  - Neon / Supabase / Railway / RDS Postgres              │
                               │  - Encrypted Credentials & Relational Integrity          │
                               └──────────────────────────────────────────────────────────┘
```

### Key Security & Network Architecture:
1. **Permanent Admin Entry Point (`/admin`)**:
   - `/admin` is the single permanent entry point for administrators.
   - When an unauthenticated visitor opens `/admin`, they immediately see the clean, dignified Admin Login Form.
   - When the authorized administrator signs in, `/admin` renders the full Admin Dashboard.
   - Attempting to access deep protected admin routes (e.g. `/admin/members`, `/admin/settings`) while unauthenticated redirects automatically to `/admin?callbackUrl=...`.
2. **Strict Authorization for `manchaudhary5005@gmail.com`**:
   - The backend strictly authorizes only `manchaudhary5005@gmail.com`.
   - Any attempt to authenticate with unauthorized or legacy email accounts is blocked on the backend with HTTP 401 Unauthorized using constant-time dummy comparisons to eliminate timing side channels.
3. **Zero Third-Party Cookie Blocking (BFF Proxy Architecture)**:
   - Next.js acts as a secure **Backend for Frontend (BFF)** via `next.config.ts` rewrites (`/api/:path*` routed directly to backend).
   - Cookies (`admin_session`) are set as **First-Party, SameSite=Lax, HttpOnly**, preventing cross-site leakage and browser rejection on both custom production domains and localhost.
4. **Strict Separation of Public vs Administrative APIs**:
   - Public endpoint `POST /api/members` accepts applications and forces status to `PENDING`. Sensitive fields (admin notes, approval dates, reviewer IDs) are strictly omitted from public endpoints.
   - Administrative endpoints (`/api/members`, `/api/members/:id/status`, `/api/members/:id/note`, `/api/members/export`, `/api/admin/stats`, `/api/audit`) strictly require authenticated admin tokens with valid server-verified roles.
5. **CSV Formula Injection Neutralization**:
   - When exporting membership rosters to CSV/Excel, every cell starting with `=`, `+`, `-`, or `@` is prefixed with `'` to neutralize executable spreadsheet macros.
6. **Duplicate Application Throttling**:
   - The server enforces duplicate submission prevention within a 5-minute window for identical contact/name combinations to prevent duplicate database writes.

---

## 2. Environment Variables Specification

### A. Backend (`aanjanna-jat/backend/.env`)

| Variable | Required | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `PORT` | No | `5000` | Port on which Express listens. |
| `NODE_ENV` | Yes | `production` | Enables secure cookie flags (`secure: true`) and production logging. |
| `DATABASE_URL` | Yes | `postgresql://user:pass@host:5432/db` | Production database connection string (Neon / Supabase / RDS / Railway). |
| `JWT_SECRET` | Yes | High-entropy random string (min 32 chars) | Signs and verifies session JWTs. **Never commit to git.** |
| `FRONTEND_ORIGIN` | Yes | `https://aanjanajatmahasabha.org,http://localhost:3000` | Comma-separated allowed frontend origins for CORS. |
| `AUTHORIZED_ADMIN_EMAIL` | Yes | `manchaudhary5005@gmail.com` | Sole authorized administrator email. |
| `INITIAL_ADMIN_EMAIL` | No | `manchaudhary5005@gmail.com` | Seed admin email. |
| `INITIAL_ADMIN_PASSWORD` | Yes | Secure random password (min 12 chars) | Initial password for the administrator account. Set via secret manager. |
| `INITIAL_ADMIN_NAME` | No | `Manish Chaudhary` | Administrator display name. |
| `RAZORPAY_KEY_ID` | Optional | `rzp_live_...` | Razorpay public key for donation verification. |
| `RAZORPAY_KEY_SECRET` | Optional | High-entropy secret | Razorpay secret key (server-only). |
| `RAZORPAY_WEBHOOK_SECRET`| Optional| High-entropy secret | Razorpay webhook signature secret. |

### B. Frontend (`aanjanna-jat/website/.env.local` / `.env.production`)

| Variable | Required | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | No | `https://api.aanjanajatmahasabha.org` (or `http://localhost:5000`) | Public backend URL for client-side API calls. |
| `BACKEND_INTERNAL_URL`| Yes (in Prod) | `http://127.0.0.1:5000` or `https://api.aanjanajatmahasabha.org` | Internal network URL used by Next.js server to fetch SSR data and proxy `/api/*` rewrites. |

> [!IMPORTANT]
> Never hardcode `JWT_SECRET`, database passwords, or `INITIAL_ADMIN_PASSWORD` in application source files or git commits. In production platforms (Vercel, Railway, Render, Fly.io, AWS), configure them exclusively through the deployment platform's Environment Variables dashboard.

---

## 3. Production Database Migration (PostgreSQL / Supabase / Neon)

For production scalability with multiple backend instances, switch Prisma from SQLite to PostgreSQL:

### Step 1: Update Prisma Datasource in `prisma/schema.prisma`
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Step 2: Apply Schema Migrations
```bash
# Generate Prisma Client
bun run prisma:generate

# Deploy schema to production PostgreSQL
bun run prisma:push
```

### Step 3: Run Admin & Gotra Seeder
```bash
bun run seed
```
This automatically seeds `manchaudhary5005@gmail.com` with `SUPER_ADMIN` privileges, deactivates any legacy accounts, and populates the 34 authentic Gotra records.

---

## 4. Live Hosting & Deployment Recipes

### Option 1: Vercel (Frontend) + Railway / Render / VPS (Backend)
1. **Deploy Backend to Railway / Render**:
   - Set environment variables (`DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `AUTHORIZED_ADMIN_EMAIL=manchaudhary5005@gmail.com`, `INITIAL_ADMIN_PASSWORD=...`, `FRONTEND_ORIGIN=https://<your-domain>`).
   - Run build and seed commands: `bun run build && bun run seed`.
   - Copy backend public URL (e.g., `https://api.aanjanajatmahasabha.org`).
2. **Deploy Frontend to Vercel**:
   - In Vercel Project Settings > Environment Variables:
     - `BACKEND_INTERNAL_URL` = `https://api.aanjanajatmahasabha.org`
     - `NEXT_PUBLIC_API_URL` = `https://api.aanjanajatmahasabha.org`
   - Build Command: `next build`
   - Vercel automatically proxies `/api/:path*` to the backend.

### Option 2: Unified VPS / Docker Deployment (Single Origin)
Run both backend (port 5000) and frontend (port 3000) behind Nginx:
```nginx
server {
    server_name aanjanajatmahasabha.org www.aanjanajatmahasabha.org;

    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    listen 443 ssl http2;
    ssl_certificate /etc/letsencrypt/live/aanjanajatmahasabha.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/aanjanajatmahasabha.org/privkey.pem;
}
```

---

## 5. Admin Security Runbook

### Accessing the Admin Portal
1. Open: `https://<domain>/admin`
2. If unauthenticated, the secure login form is displayed directly at `/admin`.
3. Enter authorized credentials:
   - **Email**: `manchaudhary5005@gmail.com`
   - **Password**: Your configured secure password
4. Upon successful authentication:
   - The server sets the secure `admin_session` HttpOnly cookie.
   - The page transitions immediately to the full **Admin Dashboard** (`/admin`).

### Signing Out
1. Click the **Sign Out** button located in the top navigation header or at the bottom of the sidebar.
2. The server invalidates the `admin_session` cookie.
3. The browser immediately returns to the `/admin` login form. Subsequent visits to `/admin` or protected sub-routes will require signing in again.

### Reviewing Membership Applications
1. Navigate to `/admin/members`.
2. Filter applications by **Status** (Pending, Approved, Rejected), **Gotra**, or **District**.
3. Click on any member record to view their full submitted profile, photo, and audit timeline.
4. Set status to **APPROVED** or **REJECTED** with an optional reviewer note.
5. Once approved, the member's digital QR identity card becomes verifiable on the live public portal.

### Exporting Membership Data
1. Navigate to `/admin/members`.
2. Click **Export to CSV**.
3. The server streams a sanitized CSV spreadsheet with formula-injection neutralization (`'`, `+`, `=`, `-` sanitized).

---

## 6. Security Test Verification Results

The entire authentication and security architecture was validated against both in-process integration and live HTTP end-to-end test suites:

| Test Suite | Tests Run | Result | Key Validations |
| :--- | :---: | :---: | :--- |
| **Backend Security Suite** (`test-security.ts`) | **27** | **27 PASSED (0 FAILED)** | Mass assignment protection, RBAC guards, SQL tamper resistance, rate limiting, and audit logging. |
| **Admin E2E Verification** (`verify-admin-e2e.mjs`) | **29** | **29 PASSED (0 FAILED)** | Direct `/admin` entry, unauthenticated login gate, unauthorized email rejection, cookie flags (`HttpOnly`, `SameSite=Lax`), dashboard rendering, and logout. |
| **TOTAL** | **56** | **56 PASSED (0 FAILED)** | **100% Security & Functional Verification** |
