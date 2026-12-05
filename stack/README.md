# Dairy Dock

Pick dairy products, get a clear summary and catch expiry dates early.

## About

Dairy Dock is a dairy products information system. The home board shows four columns, one for each category (Milk, Cheese, Yogurt, Butter and Cream), each with its products listed underneath. Star the products you want, then press OK to open a summary with the brand, pack size, price, stock, next expiry and the total price. Press Save Summary to keep a copy on your device and open it again later.

Admins see a Next button on the board. It opens the input page, where they pick a category and a brand and add a new category, brand or product. Admins can also add, edit and delete batches (lot code, packs, chiller location and dates) on each product page. Users sign up with a name, email and password, can set a profile photo and can browse, pick and save summaries. The expiry watch lists batches that are expired or close to expiry, soonest first. Dairy goes off fast, so the watch window is 3, 7 or 14 days and Expiring means 7 days or less.

The system is local first. All data lives in a SQLite file on your own machine, nothing is loaded from the internet at runtime and the session secret is created on the first run if you do not set one. Picks and saved summaries stay in your browser. It works with no internet and on a local network. Prices are in Philippine pesos, nutrition is per 100 g and storage is at 4 degrees by default.

The database starts empty. In the backend folder, `npm run seed` creates the admin account (admin@local.com, admin777, John Ruenz by default), `npm run seed:info` loads sample data (4 categories, 8 brands, 18 products and about 50 batches, all made up, with dates set relative to today) and `npm run seed:reset` deletes everything. The backend listens on 0.0.0.0:4062 and the frontend on 0.0.0.0:6062.

## Installation

```bash
cd stack/backend
npm install
cp .env.example .env
npm run seed
npm run seed:info
npm run dev
```

In a second terminal:

```bash
cd stack/frontend
npm install
npm run dev
```

## Usage

- Open http://localhost:6062 and press Start.
- On the board, star products, then press OK for the summary and Save Summary to keep it.
- Log in as the admin to see Next, the input page and the edit and delete buttons.
- Open Expiry Watch from the header to see what is close to expiry.
- `SESSION_SECRET` is optional. When it is empty the backend creates one in `backend/data/session_secret`.

## Credits

- Author: ryzkeos
- Published: December 3, 2026
- Built with: React, TypeScript, Vite, Node.js, SQLite

## Version history

### v0.1 (2026-12-03)

- Added the dairy board, the summary with saved copies and the admin input page.
- Added categories, brands, products and batches with the expiry watch.
- Added admin and user accounts, profile photos and search.
- Made it local first with no external resources.
