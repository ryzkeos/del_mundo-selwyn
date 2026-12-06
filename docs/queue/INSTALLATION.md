# Installation

Needs Node.js 22 or newer.

## Backend

```bash
cd queue/backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

The backend runs on port 4064 and creates `backend/data/cream_cart.sqlite` on the first start.

`npm run seed` creates the admin John Ruenz with the email `admin@local.com` and the password `admin777`, and the five default categories. Change them with `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env`.

`npm run seed:info` loads mockup data: 24 products with drawings, a staff account for every station, two weeks of orders and a live queue for today. The staff accounts are `staff1@sample.local` to `staff5@sample.local` with the password `Sample1234`. It replaces all products and orders, so use it on a demo database only.

`npm run seed:reset` wipes the whole database. Run `npm run seed` after it.

## Frontend

```bash
cd queue/frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs on port 6064 and proxies `/api` to the backend. Set `BACKEND_URL` in `.env` if the backend runs somewhere else.

## First run

1. Open http://localhost:6064 to see the shop and http://localhost:6064/login for staff and admin.
2. As the admin, add products in Products and assign a staff member to every category in Categories.
3. Customers need no account. They order from the shop and follow their T.N.

Another device on the same network opens `http://<computer address>:6064`.

## Production

```bash
npm run build
npm start
```

Run both commands in `backend` and in `frontend`, and serve the frontend over HTTPS.
