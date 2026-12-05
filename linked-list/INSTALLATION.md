# Installation

Requires Node.js 22.13 or newer.

## Backend

```
cd linked-list/backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

The api listens on port 4027. The database is created at `linked-list/backend/data/creamline_deck.sqlite` and the session secret at `linked-list/backend/data/session_secret`.

## Frontend

```
cd linked-list/frontend
npm install
npm run dev
```

The app opens on port 6027 and proxies `/api` to port 4027.

## Production

```
cd linked-list/frontend && npm run build
cd ../backend && npm run build && npm start
```

The backend serves `linked-list/frontend/dist` on port 4027.

## Seed Scripts

- `npm run seed`: creates the admin account only
- `npm run seed:info`: adds mock presentations (Cheddar Cheese, Fresh Milk, Yogurt Cups, Revised Prices)
- `npm run seed:reset`: wipes all data

Default admin: admin@local.com / admin777 (John Ruenz). Change it in `.env` for real use.

## Tests

```
cd linked-list/backend
npm test
npm run typecheck
```
