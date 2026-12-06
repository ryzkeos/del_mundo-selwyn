# Dairy Pathway

Follow any dairy product from milk to a finished, stored product.

## About

Dairy Product Pathway System is a decision tree for dairy products. You start at one root, pick a product group such as Milk or Cheese, choose a product and make each decision along the way. Every step on your path shows its own information card at the top of the page, and the path ends at an OK result with a summary you can save.

The tree is the whole app:

- Nine levels: Dairy Pathway, Product Group, Product, Decision, Option, Make It, Pack It, Store and Ship, and the final result. Admins can add more levels anywhere.
- Information cards for each level of your path sit above the tree.
- Process steps are checklists you can tick off.
- The final result summarizes your choices and every step, and can be saved under My Pathways.
- Admins put the information in the nodes and manage the system: add, edit, move and delete any item, and change user roles.
- Users keep saved pathways and their own supplier contacts.

Process steps are general guidance. Always follow your local food safety rules.

## Usage

1. Log in. A first admin is created by the seed (see ../docs/tree/INSTALLATION.md). New people can sign up as regular users.
2. Open a product group, then a product, and choose an option at each decision.
3. Read the information cards above the tree and tick off the steps.
4. At the final result, press Save This Pathway to keep it under My Pathways.
5. Add farms, packers and shops under My Suppliers.
6. Admins use Admin Tools on any item to add children, edit, move or delete, and open Manage Users to change roles.

## Credits

Author: ryzkeos
Published: December 2026
Backend and frontend patterns reused from the SafeSteps tree project. Product data is general guidance and was written for this demo.

## Version History

### v0.1

- First release: dairy tree with 9 levels, 5 product groups and 13 products
- Information cards for each level of the chosen path
- Admin and user roles, tree editing, saved pathways and supplier contacts
- Dark and light themes, mobile first layout

### v0.1.1

- Removed the OK badge at the end of the pathway strip.

### v0.1.2

- Moved the colors to the warm cream and gold theme used on the other systems.
