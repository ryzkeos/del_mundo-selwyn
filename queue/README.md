# Cream Cart

Dairy Product Order Queuing System

## About

Cream Cart queues dairy orders. A customer fills in the order sheet with a name, contact number and address, lists the products and quantities, and takes a T.N. such as T-014. Every product belongs to a category, and every category is a preparing station with its own queue. An order with milk and cheese joins the milk line and the cheese line at the same time, and each station prepares its part in first in, first out order.

Once every station has finished its part, the order moves to the dock and the customer claims it with the T.N. The queue board shows the same flow as the sketch: the orders being prepared, the orders on the dock waiting to be claimed, and the line at each station with finished numbers crossed out. Staff run a station or the dock, and the admin monitors sales and keeps the product information.

- Order sheet: name, C.N, address, items with quantity, price and subtotal, total and the T.N.
- Station queues: one linked queue per category with enqueue, dequeue, peek and size, rebuilt from the database on start
- Queue board: preparing, on dock, claimed and every station line
- Staff: prepare the next order, finish it, and claim orders on the dock
- Admin: sales monitor, orders, products with photos, categories and users

## Usage

1. Open the shop, add products and press Order to fill in the order sheet.
2. Place the order and keep the T.N. The order page and the queue board show its progress.
3. Staff log in, press Prepare Next at their station, then Done.
4. When all stations are done the T.N. appears On Dock. Staff press Claim when the customer arrives.
5. The admin logs in to read sales, manage products and categories, and assign staff to stations.

Setup, seed commands and ports are in [INSTALLATION.md](../docs/queue/INSTALLATION.md).

## Credits

Author: ryzkeos
Published: December 2, 2026
Built with Next.js, React, TypeScript, Fastify, SQLite and Zod. Products, names and numbers in the sample data are made up.

## Version History

- v0.1.3: moved the colors to the warm cream and gold theme used on the other systems
- v0.1.2: queue board header has a dashboard link, removed the footer admin link
- v0.1.1: footer stays at the bottom of the screen on short pages
- v0.1.0: first release
