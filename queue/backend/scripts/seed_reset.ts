import { db } from "../src/infrastructure/database/database_client.js";

const tables = ["station_tasks", "order_items", "orders", "products", "categories", "sessions", "users"];

db.transaction(() => {
  for (const table of tables) db.exec(`DELETE FROM ${table}`);
  db.exec(`DELETE FROM sqlite_sequence WHERE name IN (${tables.map((name) => `'${name}'`).join(",")})`);
})();

console.log("database wiped: every user, category, product, and order is gone");
console.log("create the admin and categories again with: npm run seed");
