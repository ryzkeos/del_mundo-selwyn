import { db, transaction } from '../db.js';
import { config } from '../config.js';
import { hash_password } from '../services/password_service.js';
import { create_user, find_user_by_email } from '../services/user_service.js';
import { CATEGORIES, HUB } from './tree_data.js';

export async function seed_admin() {
  if (find_user_by_email(config.seed_admin_email)) return false;
  const user = create_user({
    email: config.seed_admin_email,
    password_hash: await hash_password(config.seed_admin_password),
    first_name: 'John',
    last_name: 'Ruenz',
    role: 'admin'
  });
  return Boolean(user);
}

export function seed_tree() {
  if (db.prepare('SELECT COUNT(*) AS total FROM nodes').get().total > 0) return null;

  const insert = db.prepare('INSERT INTO nodes (parent_id, kind, name, depth, position, body, meta, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const stamp = new Date().toISOString();
  const add = (parent_id, kind, name, depth, position, body = null, meta = {}) =>
    Number(insert.run(parent_id, kind, name, depth, position, body, JSON.stringify(meta), stamp).lastInsertRowid);

  const add_options = (question_id, options) => {
    options.forEach((option, index) => {
      const option_id = add(question_id, 'answer', option.label, 5, index);
      const make_id = add(option_id, 'step', 'Make It', 6, 0, option.make.join('\n'));
      const pack_id = add(make_id, 'step', 'Pack It', 7, 0, option.pack.join('\n'));
      const store_id = add(pack_id, 'step', 'Store and Ship', 8, 0, option.store.join('\n'));
      add(store_id, 'summary', 'Pathway Complete', 9, 0, option.sum);
    });
  };

  transaction(() => {
    const hub = add(null, 'hub', HUB.name, 1, 0, HUB.body);
    CATEGORIES.forEach((category, category_index) => {
      const category_id = add(hub, 'category', category.name, 2, category_index, category.body, { tone: category.tone });
      category.products.forEach((product, product_index) => {
        const product_id = add(category_id, 'situation', product.name, 3, product_index, product.body, { severity: product.storage });
        const question_id = add(product_id, 'question', product.question, 4, 0);
        add_options(question_id, product.options);
      });
    });
  });
  return db.prepare('SELECT COUNT(*) AS total FROM nodes').get().total;
}

export async function ensure_seed() {
  await seed_admin();
  seed_tree();
}
