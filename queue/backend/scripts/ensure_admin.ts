import { env } from "../src/config/environment.js";
import { hash_password } from "../src/core/security/password.js";
import { db } from "../src/infrastructure/database/database_client.js";
import { now_iso } from "../src/shared/utils/time_utils.js";

export const DEFAULT_CATEGORIES = ["Milk", "Cheese", "Yogurt", "Butter & Cream", "Ice Cream"];

export function ensure_admin(): number {
  const email = env.seed_admin_email.toLowerCase();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: number } | undefined;
  if (existing) {
    console.log(`admin exists: ${email}`);
    return existing.id;
  }
  const now = now_iso();
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, 'admin', 1, ?, ?)")
    .run(env.seed_admin_name, email, hash_password(env.seed_admin_password), now, now);
  console.log(`admin created: ${env.seed_admin_name}`);
  return Number(result.lastInsertRowid);
}

export function ensure_categories(): void {
  let added = 0;
  DEFAULT_CATEGORIES.forEach((name, index) => {
    added += db.prepare("INSERT OR IGNORE INTO categories (name, sort_order, active, created_at) VALUES (?, ?, 1, ?)").run(name, index + 1, now_iso()).changes;
  });
  console.log(added > 0 ? `categories added: ${added}` : "categories exist");
}

export function print_admin_login(): void {
  console.log(`  admin  ${env.seed_admin_email.toLowerCase()}  ${env.seed_admin_password}`);
}
