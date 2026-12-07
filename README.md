# FoodBridge (MERN)

Surplus food. Zero waste. Same day. Donors post surplus food, admins review and dispatch agents, agents collect it. Every step is tracked with a timestamped history.

**Stack:** MongoDB + Mongoose, Express (Node 20), React 18 (Vite), Node.
Frontend extras: Tailwind CSS, Framer Motion, Lucide, Recharts, Leaflet, Sonner. Backend extras: Zod, JWT (httpOnly cookies), bcryptjs, helmet, Nodemailer, Multer (+ optional Cloudinary).

## Folder structure

```
foodbridge/
├── docker-compose.yml        app + mongo (+ nginx-served client)
├── DESIGN_SYSTEM.md          tokens, type, spacing, components
├── server/
│   ├── src/
│   │   ├── app.js            middleware stack + routes (importable by tests)
│   │   ├── index.js          boot, DB connect, graceful shutdown
│   │   ├── config/           env.js (Zod-validated at startup), db.js
│   │   ├── models/           User, Donation, Notification, RefreshToken
│   │   ├── middleware/       auth (JWT + RBAC), csrf, sanitize, validate, error
│   │   ├── routes/           auth, donations (donor), admin, agent, misc (notifications, profile, public)
│   │   ├── services/         donationService (lifecycle state machine), notificationService
│   │   ├── validators/       Zod schemas
│   │   ├── utils/            tokens, mailer, upload, logger, paginate, ApiError
│   │   └── seed/seed.js      1 admin, 3 donors, 3 agents, 14 sample donations
│   └── tests/                vitest + supertest + mongodb-memory-server
└── client/
    ├── src/
    │   ├── App.jsx           routes (lazy-loaded) + role guards
    │   ├── layouts/          PublicLayout, DashboardLayout (sidebar, Ctrl+K palette)
    │   ├── components/       ui/ primitives + StatusPill, Stepper, Timeline, charts, map...
    │   ├── context/          Auth, Theme
    │   ├── lib/              api (axios, CSRF, silent refresh), hooks, utils
    │   └── pages/            public/ donor/ admin/ agent/ shared/
    ├── nginx.conf, Dockerfile, vercel.json
```

## Quick start (local)

Requirements: Node 20+, MongoDB running locally (or an Atlas URI).

```bash
cd server && cp .env.example .env     # then set the two JWT secrets (see below)
cd .. && npm run install:all
npm run seed                          # demo data
npm run dev:server                    # http://localhost:5000
npm run dev:client                    # http://localhost:5173  (proxies /api to :5000)
```

Generate secrets: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**Demo logins** (password `Password@123`, change via `SEED_PASSWORD`):
`admin@foodbridge.dev`, `donor1..3@foodbridge.dev`, `agent1..3@foodbridge.dev`

## Docker

```bash
cp .env.example .env        # fill in the two secrets
docker compose up --build   # http://localhost:8080
docker compose exec server npm run seed
```

## Environment variables (`server/.env`)

| Var | Notes |
|---|---|
| `MONGO_URI` | Mongo connection string (required) |
| `CLIENT_URL` | Exact origin of the SPA, used for CORS and email links |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | 32+ chars, required. The server refuses to start without them |
| `ACCESS_TTL_MIN`, `REFRESH_TTL_DAYS` | Default 15 min / 7 days |
| `COOKIE_SAMESITE`, `COOKIE_SECURE` | `lax` by default. See deployment note on cross-site cookies |
| `SMTP_*`, `MAIL_FROM` | Optional. Without `SMTP_HOST`, emails are logged, not sent |
| `CLOUDINARY_URL` | Optional. Without it, images are saved to `server/uploads` |
| `SEED_PASSWORD` | Password for seeded demo users |

Client: `VITE_API_URL` (optional, empty in dev).

## Scripts

Server: `npm run dev | start | seed | test | lint | format`. Client: `npm run dev | build | preview | lint | format`.

## Tests

```bash
cd server && npm test
```
`mongodb-memory-server` downloads a MongoDB binary on its first run (needs internet once). Coverage: auth (register, login, CSRF, refresh rotation, logout, password change, NoSQL-injection), role guards and data scoping, and the full donation lifecycle (valid and illegal transitions, rejection reason, agent ownership, cancel rules, bulk actions, CSV).

## API summary

| Area | Endpoints |
|---|---|
| Auth | `GET /api/auth/csrf`, `POST /register /login /refresh /logout /change-password`, `GET /me` |
| Donor | `POST /api/donations` (multipart), `GET /donations/mine`, `/donations/mine/stats`, `/donations/:id`, `POST /donations/:id/cancel` |
| Admin | `GET /api/admin/stats /donations /donations/export.csv /agents /donors`; `POST /donations/:id/accept /reject /assign`, `/donations/bulk`, `/users`; `PATCH /users/:id/active` |
| Agent | `GET /api/agent/pickups /history`; `POST /donations/:id/collect`; `PATCH /availability` |
| Shared | `GET/POST /api/notifications...`, `PATCH /api/profile`, `POST /api/profile/avatar`, `GET /api/public/impact` |

Lifecycle: `pending -> accepted | rejected -> assigned -> collected` (+ `cancelled` by the donor while pending). Transitions are enforced in `services/donationService.js` with a conditional atomic update, so two admins can't both act on one donation. Each change appends `{status, at, actor, note}` to `history`.

## Deployment (Vercel + Render/Railway + MongoDB Atlas)

1. **Atlas:** create a free cluster, a database user, and allow your API host's IP (or `0.0.0.0/0` while testing). Copy the connection string.
2. **API on Render** (Railway is the same idea): New Web Service from this repo, root `server`, build `npm install`, start `npm start`. Set env vars: `MONGO_URI`, `CLIENT_URL` (your Vercel URL), both JWT secrets, `NODE_ENV=production`, plus optional SMTP/Cloudinary. **Use Cloudinary in production**: Render's disk is ephemeral, so local uploads disappear on redeploy. Then run the seed once from the Render shell: `npm run seed`.
3. **Client on Vercel:** import the repo, root `client`, framework Vite. Edit `client/vercel.json` and replace `YOUR-API.onrender.com` with your API host. The rewrites proxy `/api` and `/uploads`, so the browser only ever talks to your Vercel domain and cookies stay **same-site** (recommended).
4. If you'd rather call the API directly, set `VITE_API_URL=https://your-api`, and on the API set `COOKIE_SAMESITE=none` (HTTPS only). Browsers increasingly block third-party cookies, so the rewrite approach is more reliable.

## Security checklist (what was fixed vs. a typical starter)

- No hardcoded secrets; env validated with Zod at boot (fails fast).
- Sessions are a persistent store: refresh tokens are hashed (HMAC) in MongoDB with a TTL index, rotated on every use, and revoked on logout and password change. No in-memory session store.
- helmet, strict CORS (single origin + credentials), rate limiting (global + stricter on login/register), double-submit CSRF token on every state-changing request, input sanitisation (XSS strip, `$`/dotted-key removal), Zod validation on every input, CSV formula-injection guard.
- Server-side authorization on every route: RBAC middleware plus ownership checks (a donor only reads their own donations; only the assigned agent can collect; others get 404 rather than 403 so IDs don't leak).
- Central error handler with correct status codes, structured logging (pino, cookies redacted), pagination everywhere, indexes on all query paths.

## Decisions and trade-offs

- **MERN instead of Next.js.** You asked for MERN, so the frontend is React + Vite and the backend is a standalone Express API (cleaner for a separate Render/Railway deploy, and the role guards live in one place).
- **JavaScript, not TypeScript.** I chose plain ESM JavaScript to keep the codebase compact and easy to run without a build step on the server. Zod provides runtime validation at the boundaries; migrating to TS is straightforward since the structure is already modular.
- **shadcn/ui is hand-rolled.** The `ui/` primitives follow the same pattern (variant-based, token-driven) without needing the shadcn CLI.
- **Notifications use 30s polling.** Simple and robust; swap for SSE/WebSockets if you need instant delivery.
- **Maps** use Leaflet with OpenStreetMap tiles (no API key). No route optimisation: the agent view shows pins only.
- **Cmd/Ctrl+K palette** navigates and toggles theme; it doesn't search data yet.
- **Not included:** password reset by email, email verification, search across donors, image malware scanning.

## Honest status

The code was syntax-checked (server with `node --check`, client JSX with the TypeScript parser), but it was **written in a sandbox with no network**, so I could not run `npm install`, the test suite, or the app. Expect to spend a few minutes on first run fixing small things (a version bump, a typo). Run `cd server && npm test` first: it will surface backend issues fast.
