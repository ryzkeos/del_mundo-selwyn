import { ensure_admin, ensure_categories, print_admin_login } from "./ensure_admin.js";

ensure_admin();
ensure_categories();
console.log("");
console.log("login:");
print_admin_login();
