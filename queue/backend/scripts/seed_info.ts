import { ensure_admin, ensure_categories, print_admin_login } from "./ensure_admin.js";
import { SAMPLE_PASSWORD, load_samples, wipe_catalog } from "./sample_data.js";

ensure_admin();
ensure_categories();
wipe_catalog();
const result = load_samples();

console.log(`mockup data loaded: ${result.products} products, ${result.orders} orders over 14 days`);
console.log("");
console.log("login:");
print_admin_login();
console.log(`  staff  ${result.staff[0]}  ${SAMPLE_PASSWORD}  (runs the first station)`);
console.log("");
console.log("note: seed:info replaces all products and orders with mockup data");
console.log("wipe everything with: npm run seed:reset");
