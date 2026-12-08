# Suraj.dev — Production Deployment Guide

This guide documents how to prepare, configure, verify, and operate **Suraj.dev** in production while preserving the application's security model.

---

## 1. Architecture Overview

- **Frontend (`frontend/`)**: React + Vite single-page application (`npm run build` outputs static assets to `frontend/dist/`).
- **Backend (`backend/`)**: Node.js + Express.js REST API (`npm start` runs `node src/server.js`) with Mongoose ODM.
- **Database**: MongoDB (e.g., MongoDB Atlas).
- **Authentication**: HS256 JWT stored in an `HttpOnly`, `SameSite=Strict`, `Secure` (in production) cookie scoped to `path: '/api'`, paired with `Origin`/`Referer` CSRF validation (`verifyCsrfOrigin`).

---

## 2. Required Environment Variables

### Backend (`backend/.env` or hosting provider environment settings)

| Variable | Required | Production Recommendation | Purpose |
|---|---|---|---|
| `NODE_ENV` | Yes | `production` | Enables `Secure` cookies and suppresses error stack traces in responses |
| `PORT` | Yes | Hosting provider's assigned `PORT` (defaults to `5000` locally) | HTTP port Express binds to |
| `MONGODB_URI` | Yes | MongoDB Atlas SRV connection string | Database connection |
| `JWT_SECRET` | Yes | Cryptographically random string, **32+ characters** | Signs and verifies admin JWTs (server refuses to start if missing/short) |
| `JWT_EXPIRES_IN` | No | `1d` | JWT expiration & cookie `maxAge` |
| `COOKIE_NAME` | No | `suraj_admin_token` | Name of the HTTP-only auth cookie |
| `COOKIE_SECURE` | Yes | `true` | Enforces HTTPS-only cookie transmission |
| `CLIENT_URL` | Yes | Exact production frontend origin (e.g., `https://suraj.dev`, no trailing slash) | Allowed CORS origin and CSRF `Origin`/`Referer` check |
| `TRUST_PROXY` | Yes (if proxied) | `1` behind a single reverse proxy (Nginx/cloud LB), or `0` if direct | Ensures `express-rate-limit` tracks real client IPs without trusting arbitrary `X-Forwarded-For` headers |

> Generate a strong `JWT_SECRET` locally with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### Frontend (`frontend/.env` or build-time environment)

| Variable | Required | Production Recommendation | Purpose |
|---|---|---|---|
| `VITE_API_URL` | Conditional | Leave empty (`""`) when serving frontend + `/api` under the same domain via reverse proxy; otherwise set to the backend origin | Base URL prepended to `/api/...` requests |

Never place backend secrets (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_PASSWORD`) in `VITE_*` variables.

---

## 3. Same-Site Routing & Cookie Configuration

Because authentication uses `HttpOnly` + `SameSite=Strict` cookies scoped to `path: '/api'`:

- **Recommended topology (Same-Origin Reverse Proxy)**:
  - Serve `frontend/dist/` at `https://your-domain.com/` and proxy `https://your-domain.com/api/*` to the Express backend.
  - Set `CLIENT_URL=https://your-domain.com` on the backend and leave `VITE_API_URL` empty on the frontend.
  - Both `SameSite=Strict` cookies and `verifyCsrfOrigin` work seamlessly without weakening cookie security.
- **Cross-origin hosting caveat**:
  - If the frontend and backend are hosted on different domains (e.g., `frontend.example.com` and `api.other.com`), browsers will block `SameSite=Strict` cookies on cross-site requests. Prefer a reverse proxy/rewrite under one domain rather than relaxing `SameSite` or disabling CSRF checks.

---

## 4. MongoDB Atlas Preparation

1. Create a dedicated database user with read/write privileges limited to the portfolio database (`suraj_portfolio`).
2. Configure **Network Access** to allow your backend hosting provider's outbound IP addresses (avoid leaving `0.0.0.0/0` open permanently unless required by dynamic-IP serverless/PaaS hosting, in which case rely on strong credentials and TLS).
3. Verify indexes exist for `Admin` (`email` unique), `Project` (`slug` unique, `status`, `featured`, `displayOrder`), `Blog` (`slug` unique, `status`, `publishedAt`, `category`), and `Message` (`status`, `createdAt`). You can verify schema/index sync in a non-destructive check via `node backend/src/utils/validateModels.js` during staging.

---

## 5. Build, Test & Startup Commands

From the repository root (`/run/media/robo/data/CODING/portfolio`):

```bash
# Install dependencies (run per package or root)
npm install
npm install --prefix backend
npm install --prefix frontend

# Lint frontend
npm run lint --prefix frontend

# Build frontend production bundle (outputs to frontend/dist/)
npm run build

# Run full backend security & integration test suite
npm test

# Start backend in production mode
npm start
```

---

## 6. Initial Admin Account Creation

There is **no** public admin registration endpoint. After configuring `MONGODB_URI` and `JWT_SECRET` in `backend/.env` (or in your production shell):

```bash
npm run create-admin --prefix backend
```

Follow the interactive prompts (or provide `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` via environment variables). Never commit or log admin credentials.

---

## 7. Post-Deployment Verification & Security Checklist

- [ ] `GET https://<your-domain>/api/health` returns HTTP `200` with `"database": "connected"`.
- [ ] `NODE_ENV=production` and `COOKIE_SECURE=true` are set; stack traces are not returned in error responses.
- [ ] Admin login sets `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api` cookie.
- [ ] Unauthenticated `GET /api/auth/me` and `/api/*/admin/*` return `401`.
- [ ] Draft projects and draft blog posts do not appear on `/api/projects` or `/api/blogs`.
- [ ] Contact form submissions (`POST /api/messages`) succeed (`201`) and rate limiting triggers (`429`) after repeated requests.
- [ ] `TRUST_PROXY` matches the exact number of trusted proxy hops in front of Express.
- [ ] `.env` files are excluded from Git (`git status --ignored`).

---

## 8. Rollback & Troubleshooting

- **Server exits immediately on startup**:
  - Check logs for `JWT_SECRET must be configured and at least 32 characters long` or `MONGODB_URI is not defined`.
- **`/api/health` returns `503` (`"database": "disconnected"`)**:
  - Verify `MONGODB_URI` credentials and MongoDB Atlas Network Access IP allowlist.
- **Admin login succeeds (`200`) but `/api/auth/me` immediately returns `401`**:
  - Verify HTTPS is active (`COOKIE_SECURE=true`), frontend and `/api` share the same origin (or reverse proxy), and `CLIENT_URL` matches the exact browser origin without a trailing slash.
- **`403 CSRF validation failed` on admin mutations**:
  - Verify `CLIENT_URL` in backend environment matches the exact `https://...` origin in the browser address bar, and that your reverse proxy forwards the `Origin` / `Referer` headers.
- **Rollback**:
  - Re-deploy the previous known-good Git commit and rebuild `frontend/dist/` (`npm run build`), then verify `/api/health`.
