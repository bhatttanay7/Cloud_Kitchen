# Saffron & Stone — Cloud Kitchen

Production-ready React, Fastify, and PostgreSQL cloud kitchen application.

## Features

- PWA install support and offline app shell caching
- Light/dark theme with remembered preference
- Scroll and page animations with reduced-motion support
- SweetAlert confirmations and typed toast notifications
- Customer, employee, and administrator roles
- Menu, cart, checkout, order status, bills, recipes, reviews, and income views
- PostgreSQL initialization and first-administrator setup
- No SMTP, email verification, or password-reset email dependencies

## Local setup

1. Install Node.js 20.19+ and PostgreSQL 15+.
2. Create a database named `cloud_kitchen`.
3. Copy `.env.example` to `.env` and replace placeholders.
4. Run `npm.cmd install`.
5. Run `npm.cmd run dev`.
6. Open `http://localhost:5173`.

The API listens on `http://localhost:3001` locally.

## Render deployment

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string |
| `DATABASE_SSL` | Yes on Neon | Set to `true`; set `false` only for a local database |
| `JWT_SECRET` | Yes | Random string of at least 32 characters |
| `NODE_ENV` | Yes | Set to `production` |
| `ADMIN_EMAIL` | Yes | Initial administrator email |
| `ADMIN_PASSWORD` | Yes | Initial administrator password |
| `FRONTEND_URL` | Optional | Comma-separated allowed browser origins; same-origin deployments can omit it |
| `PORT` / `API_PORT` | Optional | Render supplies `PORT`; use `3001` locally |

Use the Neon `postgresql://...` connection string as `DATABASE_URL`. Neon URLs normally include `sslmode=require`; the app also enables SSL from `DATABASE_SSL=true`.

### Render settings

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Health check: `/api/health`
- Instance size: Free is sufficient for initial deployment

The build creates `frontend/dist`, and the Fastify server serves that build together with `/api` routes. A Render Blueprint is included in `render.yaml`.

## Database initialization and import

Starting the API automatically creates missing tables, default site settings, and sample menu items. It creates the configured administrator only once and does not overwrite an existing account.

To import an existing PostgreSQL database into Neon:

```powershell
pg_dump --format=custom --no-owner --no-acl "postgresql://LOCAL_USER:LOCAL_PASSWORD@localhost:5432/cloud_kitchen" --file=cloud-kitchen.dump
pg_restore --clean --if-exists --no-owner --no-acl "NEON_DATABASE_URL" cloud-kitchen.dump
```

If `pg_restore --clean` contains objects that need a fresh destination, create a clean Neon database first. After import, set Neon as `DATABASE_URL` and restart the Render service. The startup migration will safely add missing columns or defaults.

## Commands

- `npm.cmd run dev` - local frontend and backend
- `npm.cmd run build` - production build
- `npm.cmd start` - serve API and built PWA
