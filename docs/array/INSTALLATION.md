# Installation

How to set up and run Fresh Dairy.

## Prerequisites

- Node.js 22.13 or newer and npm.
- No database server is needed. The system uses a local SQLite file that is created on the first start.

## Backend

```bash
cd array/backend
npm install
cp .env.example .env
```

Set `JWT_SECRET` to a random string of at least 32 characters in `array/backend/.env`, then:

```bash
npm run seed
npm run dev
```

- The backend runs on http://localhost:4059 by default.
- `npm run seed` creates the admin account. The defaults are John Ruenz, admin@local.com and admin777, and they can be changed with `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env`.
- `npm run seed:info` loads the mock information: categories, products, two customers and sample orders.
- `npm run seed:reset` wipes the whole database. Run `npm run seed` after it to create the admin again.
- The database is `array/backend/data/fresh_dairy.sqlite`.

## Frontend

In a second terminal:

```bash
cd array/frontend
npm install
cp .env.example .env
npm run dev
```

- The frontend runs on http://localhost:6059 by default.
- It proxies `/api` to the backend, so `API_TARGET` in `.env` must point to the backend port.
- Both ports can be changed with `PORT` in each `.env` file.

## Accounts from seed:info

| Role | Email | Password |
| --- | --- | --- |
| admin | admin@local.com | admin777 |
| customer | customer@local.com | customer777 |
| customer | juan@local.com | customer777 |
