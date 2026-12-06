# Milk Trail

Find dairy sellers by the road you will actually take.

## About

Milk Trail is a dairy product finder. A buyer lists the dairy items they need with quantities, pins their location, and sees which sellers have each item in stock. Sellers are ranked by real road distance and travel time, calculated on a road graph built from OpenStreetMap, instead of the straight line.

Buyers can:

- Enter their name, contact number and address, then save the details.
- Pin a location with their device or a map click and choose drive or walk.
- Build a shopping list with a quantity per item and press Find on one item or Find All Items.
- Read a summary with total cost, sellers and trip distance, and a ranked seller list per item with price, stock, distance, travel time, opening state and a call link.
- See a numbered map with a colored road route from their pin to the chosen seller of each item.
- Browse every seller with filters, open store pages, save stores and write reviews.

Sellers can register themselves with their name, contact number, address, business name, a pinned location and their items. They then manage their business details, hours, cover image, items, prices and stock quantities.

Admins manage all stores, products, categories, users, reviews and map data.

## Installation

See [INSTALLATION.md](../docs/graph/INSTALLATION.md).

## Usage

1. Run `npm run seed:info` in `backend/`. It imports roads and shops from `backend/osm/`, creates the accounts and dairy categories, and lists a seller with dairy items for every shop found.
2. Start the backend and frontend, then open http://localhost:6060.

Demo logins after seeding:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@local.com | admin777 |
| Buyer | buyer@milktrail.com | Password123 |
| Seller | seller@milktrail.com | Password123 |

Items, prices, stock and reviews created by the seed are sample data.

## Structure

```
graph/
  backend/   express, sqlite, road graph (a star routing)
  frontend/  react, typescript, vite, leaflet
```

## Credits

Author: ryzkeos
Published: December 2026
Map data: OpenStreetMap contributors

## Version history

- v0.1: first release with the shopping list finder, per item road ranking and routes, seller registration and self service, reviews, saved stores and the admin area.
- v0.1.1: moved the colors to the warm cream and gold theme used on the other systems.
- v0.1.2: gold browser tab icon, route color changed from pink to blue
