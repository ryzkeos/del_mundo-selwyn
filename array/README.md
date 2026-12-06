# Fresh Dairy

Online dairy product sales system.

## About

Fresh Dairy is a shop for dairy products. The products are grouped in categories such as milk, cheese, yogurt, butter and cream, and ice cream. Each category is shown as a board of product tiles, and a tile that is sold out is crossed out so the customer can see it at a glance.

A customer browses the shop, picks a category and an item, and can keep adding other items. At checkout the customer confirms the name, the contact number and the address, and chooses to pay with cash on delivery or online. A customer can follow every order from pending to preparing to delivered, and can cancel an order that is still pending.

The admin runs the shop. The admin puts the product information with the price, the unit and a photo, manages the categories, replenishes the stock when it runs low, moves the orders forward, and monitors the sales per category, per product and per payment method. Stock goes down when an order is placed and goes back up when an order is cancelled, and every change is written to the activity log.

The site has two roles, which are admin and customer. Anyone can browse the shop, and an account is needed to place an order. Every account has a profile page with an editable name, email and phone, a password change and a photo with a crop dialog.

The database starts empty. `npm run seed` creates the admin account, `npm run seed:info` loads the mock categories, products, customers and orders, and `npm run seed:reset` wipes everything. The setup steps are in `../docs/array/INSTALLATION.md`.

## Credits

Author: ryzkeos
Published: 2026-12-02

## Version History

### v0.1 (2026-12-02)

- First version with the shop boards, the cart and checkout, the order tracking, the product and category management, the inventory replenish, the sales monitoring and the profile page.

### v0.1.1 (2026-12-07)

- The actions on the orders tab are icon buttons.

### v0.1.2 (2026-12-07)

- The payment column of the orders tab shows only the payment method.

### v0.1.3 (2026-12-07)

- Moved the colors to the warm cream and gold theme used on the other systems.

### v0.1.4 (2026-12-07)

- Browser tab and home screen icons use the cream and gold theme.
