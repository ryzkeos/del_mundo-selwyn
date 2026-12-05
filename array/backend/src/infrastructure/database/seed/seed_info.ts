import bcrypt from "bcryptjs";
import { query_one, run, with_transaction } from "../database_connection";
import { create_category, create_product } from "../../../modules/catalog/catalog_service";
import { change_status, create_order } from "../../../modules/orders/orders_service";
import { seed_admin } from "./seed_admin";

export const MOCK_USERS = [
  { full_name: "Maria Santos", username: "msantos", email: "customer@local.com", phone: "0917 555 0102", role: "customer", password: "customer777" },
  { full_name: "Juan Dela Cruz", username: "jdelacruz", email: "juan@local.com", phone: "0917 555 0103", role: "customer", password: "customer777" },
] as const;

const CATALOG: [string, string, [string, string, number, number, string][]][] = [
  ["Milk", "Fresh and flavored milk", [
    ["Fresh Milk", "1 L", 9500, 40, "Pasteurized whole milk from local farms."],
    ["Low Fat Milk", "1 L", 9900, 28, "Light and creamy with less fat."],
    ["Chocolate Milk", "500 ml", 5500, 3, "Milk with real cocoa."],
    ["Strawberry Milk", "500 ml", 5500, 0, "Sweet strawberry flavored milk."],
    ["Goat Milk", "500 ml", 18500, 12, "Rich goat milk, bottled fresh."],
  ]],
  ["Cheese", "Cheese for every meal", [
    ["Cheddar Cheese", "200 g", 15500, 25, "Sharp and aged cheddar block."],
    ["Quezo De Bola", "250 g", 21000, 8, "Traditional edam style cheese."],
    ["Cream Cheese", "150 g", 11500, 18, "Smooth cream cheese for spreads."],
    ["Mozzarella", "250 g", 17500, 0, "Soft cheese that melts well."],
  ]],
  ["Yogurt", "Plain and flavored yogurt", [
    ["Plain Yogurt", "400 g", 9500, 30, "Unsweetened and creamy."],
    ["Greek Yogurt", "250 g", 12500, 4, "Thick and high in protein."],
    ["Mango Yogurt Drink", "250 ml", 4500, 35, "Ready to drink mango yogurt."],
    ["Blueberry Yogurt", "150 g", 5500, 22, "Yogurt with blueberry bits."],
  ]],
  ["Butter And Cream", "For baking and cooking", [
    ["Salted Butter", "225 g", 13500, 20, "Classic salted butter block."],
    ["Unsalted Butter", "225 g", 13500, 15, "Butter for baking."],
    ["All Purpose Cream", "250 ml", 7500, 2, "Cream for sauces and desserts."],
    ["Whipping Cream", "250 ml", 11000, 14, "Whips into soft peaks."],
  ]],
  ["Ice Cream", "Frozen dairy treats", [
    ["Vanilla Ice Cream", "1 L", 19500, 16, "Creamy vanilla with real beans."],
    ["Chocolate Ice Cream", "1 L", 19500, 0, "Rich chocolate swirl."],
    ["Ube Ice Cream", "1 L", 20500, 11, "Purple yam favorite."],
  ]],
];

const ORDERS: [string, [string, number][], "cod" | "online", string, number][] = [
  ["customer@local.com", [["Fresh Milk", 2], ["Cheddar Cheese", 1]], "cod", "delivered", 6],
  ["juan@local.com", [["Plain Yogurt", 3], ["Salted Butter", 1]], "online", "delivered", 5],
  ["customer@local.com", [["Vanilla Ice Cream", 1], ["Whipping Cream", 2]], "online", "delivered", 3],
  ["juan@local.com", [["Fresh Milk", 4], ["Cream Cheese", 2]], "cod", "preparing", 1],
  ["customer@local.com", [["Mango Yogurt Drink", 6]], "cod", "pending", 0],
  ["juan@local.com", [["Low Fat Milk", 2]], "online", "cancelled", 2],
];

export function seed_info() {
  const admin = seed_admin();
  with_transaction(() => {
    for (const u of MOCK_USERS) run("INSERT OR IGNORE INTO users (full_name, username, email, phone, role, password_hash) VALUES (?,?,?,?,?,?)", u.full_name, u.username, u.email, u.phone, u.role, bcrypt.hashSync(u.password, 12));
    if (query_one("SELECT id FROM categories LIMIT 1")) return;
    const admin_id = query_one<{ id: number }>("SELECT id FROM users WHERE email = ?", admin.email)!.id;
    CATALOG.forEach(([name, description, products], index) => {
      const category_id = create_category({ name, description, sort_order: index, is_active: true });
      for (const [product, unit, price_cents, stock, text] of products) create_product({ category_id, name: product, description: text, unit, price_cents, low_stock_level: 5, is_active: true }, stock, admin_id);
    });
    for (const [email, lines, method, status, days_ago] of ORDERS) {
      const user = query_one<{ id: number; full_name: string; phone: string }>("SELECT id, full_name, phone FROM users WHERE email = ?", email)!;
      const items = lines.map(([name, quantity]) => ({ product_id: query_one<{ id: number }>("SELECT id FROM products WHERE name = ?", name)!.id, quantity }));
      const id = create_order(user.id, { items, customer_name: user.full_name, contact_number: user.phone, address: "12 Mabini Street, Valenzuela City", notes: null, payment_method: method });
      if (status === "preparing" || status === "delivered") change_status(id, "preparing", { id: admin_id, role: "admin" });
      if (status === "delivered") change_status(id, "delivered", { id: admin_id, role: "admin" });
      if (status === "cancelled") change_status(id, "cancelled", { id: admin_id, role: "admin" });
      const stamp = new Date(Date.now() - days_ago * 86400000).toISOString();
      run("UPDATE orders SET created_at = ?, updated_at = ? WHERE id = ?", stamp, stamp, id);
    }
  });
  const count = (table: string) => query_one<{ n: number }>(`SELECT COUNT(*) n FROM ${table}`)!.n;
  return { admin, users: MOCK_USERS, counts: { categories: count("categories"), products: count("products"), orders: count("orders") } };
}
