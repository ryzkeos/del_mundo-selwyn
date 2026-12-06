import { randomBytes } from "node:crypto";
import { db } from "../src/infrastructure/database/database_client.js";
import { ORDER_TOKEN_ALPHABET } from "../src/shared/constants/domain.js";
import { hash_password } from "../src/core/security/password.js";
import { date_key, pad_number } from "../src/shared/utils/time_utils.js";

const FIRST = ["Alex", "Bianca", "Carlo", "Dana", "Elena", "Felix", "Grace", "Hugo", "Isla", "Jon", "Kira", "Liam", "Mina", "Noel", "Olive", "Paolo", "Rafael", "Sofia", "Tomas", "Wendy"];
const LAST = ["Reyes", "Santos", "Cruz", "Garcia", "Mendoza", "Torres", "Flores", "Ramos", "Aquino", "Castro", "Bautista", "Navarro", "Salazar", "Domingo", "Pascual", "Lim", "Rivera", "Soriano"];
const STREETS = ["Mabini St.", "Rizal Ave.", "Sampaguita Rd.", "Narra St.", "Acacia Lane", "Bonifacio St.", "Luna St.", "Del Pilar St."];
const AREAS = ["Brgy. San Roque", "Brgy. Poblacion", "Brgy. Sta. Lucia", "Brgy. Bagong Silang", "Brgy. San Isidro"];

type Kind = "bottle" | "carton" | "cheese" | "cup" | "butter" | "cone" | "tub";
interface Sample { category: string; name: string; unit: string; price: number; stock?: number; kind: Kind; color: string; description: string }

const PRODUCTS: Sample[] = [
  { category: "Milk", name: "Fresh Whole Milk", unit: "1 L", price: 95, kind: "carton", color: "#dbeafe", description: "Pasteurized whole milk from local farms." },
  { category: "Milk", name: "Low Fat Milk", unit: "1 L", price: 98, kind: "carton", color: "#bfdbfe", description: "Lighter milk with the same fresh taste." },
  { category: "Milk", name: "Chocolate Milk", unit: "500 ml", price: 65, kind: "bottle", color: "#a16207", description: "Rich cocoa milk, served cold." },
  { category: "Milk", name: "Strawberry Milk", unit: "500 ml", price: 65, kind: "bottle", color: "#f9a8d4", description: "Sweet strawberry milk drink." },
  { category: "Milk", name: "Skim Milk", unit: "1 L", price: 99, kind: "carton", color: "#e0f2fe", description: "Fat free milk for everyday use." },
  { category: "Milk", name: "Evaporated Milk", unit: "410 ml", price: 48, kind: "cup", color: "#fde68a", description: "Creamy canned milk for cooking and coffee." },
  { category: "Cheese", name: "Cheddar Block", unit: "200 g", price: 165, kind: "cheese", color: "#fbbf24", description: "Sharp cheddar for sandwiches and sauces." },
  { category: "Cheese", name: "Mozzarella", unit: "250 g", price: 210, kind: "cheese", color: "#fef3c7", description: "Soft stretchy cheese for pizza and pasta." },
  { category: "Cheese", name: "Cream Cheese", unit: "150 g", price: 128, kind: "butter", color: "#fff7ed", description: "Smooth spread for bagels and desserts." },
  { category: "Cheese", name: "Quezo de Bola", unit: "300 g", price: 240, kind: "cheese", color: "#f59e0b", description: "Aged Edam style cheese with a red wax coat." },
  { category: "Cheese", name: "Parmesan Wedge", unit: "100 g", price: 280, kind: "cheese", color: "#fcd34d", description: "Hard aged cheese for grating." },
  { category: "Yogurt", name: "Plain Greek Yogurt", unit: "400 g", price: 185, kind: "cup", color: "#f8fafc", description: "Thick and creamy, high in protein." },
  { category: "Yogurt", name: "Strawberry Yogurt", unit: "150 g", price: 42, kind: "cup", color: "#fb7185", description: "Fruit yogurt cup with real strawberry." },
  { category: "Yogurt", name: "Mango Yogurt Drink", unit: "250 ml", price: 55, kind: "bottle", color: "#fdba74", description: "Drinkable yogurt with ripe mango." },
  { category: "Yogurt", name: "Blueberry Yogurt", unit: "150 g", price: 44, kind: "cup", color: "#818cf8", description: "Fruit yogurt cup with blueberry." },
  { category: "Butter & Cream", name: "Salted Butter", unit: "225 g", price: 155, kind: "butter", color: "#fde047", description: "Classic salted butter block." },
  { category: "Butter & Cream", name: "Unsalted Butter", unit: "225 g", price: 160, kind: "butter", color: "#fef08a", description: "Pure butter for baking." },
  { category: "Butter & Cream", name: "Whipping Cream", unit: "250 ml", price: 135, kind: "carton", color: "#fefce8", description: "Whips up light and fluffy." },
  { category: "Butter & Cream", name: "All-Purpose Cream", unit: "250 ml", price: 72, kind: "carton", color: "#fef9c3", description: "For sauces, soups and desserts." },
  { category: "Butter & Cream", name: "Sour Cream", unit: "200 g", price: 98, kind: "cup", color: "#ecfccb", description: "Tangy cream for dips and tacos." },
  { category: "Ice Cream", name: "Vanilla Ice Cream", unit: "1 L", price: 220, kind: "tub", color: "#fef3c7", description: "Classic vanilla bean ice cream." },
  { category: "Ice Cream", name: "Chocolate Ice Cream", unit: "1 L", price: 220, kind: "tub", color: "#92400e", description: "Deep chocolate ice cream." },
  { category: "Ice Cream", name: "Ube Ice Cream", unit: "1 L", price: 235, kind: "tub", color: "#a78bfa", description: "Purple yam ice cream, a local favorite." },
  { category: "Ice Cream", name: "Mango Sorbet Cup", unit: "120 ml", price: 48, kind: "cone", color: "#fbbf24", description: "Dairy free mango sorbet." },
];

function svg_for(item: Sample): string {
  const c = item.color;
  const shapes: Record<Kind, string> = {
    bottle: `<rect x="190" y="90" width="100" height="50" rx="14" fill="#cbd5e1"/><rect x="150" y="130" width="180" height="270" rx="44" fill="${c}"/><rect x="150" y="230" width="180" height="90" fill="#ffffff" fill-opacity="0.85"/><circle cx="240" cy="275" r="22" fill="${c}"/>`,
    carton: `<polygon points="140,170 240,90 340,170" fill="#e2e8f0"/><rect x="140" y="170" width="200" height="240" rx="10" fill="${c}"/><rect x="140" y="250" width="200" height="90" fill="#ffffff" fill-opacity="0.85"/><circle cx="240" cy="295" r="24" fill="${c}"/>`,
    cheese: `<polygon points="90,330 390,330 390,210 90,260" fill="${c}"/><polygon points="90,260 390,210 330,150" fill="${c}" fill-opacity="0.8"/><circle cx="170" cy="295" r="16" fill="#000" fill-opacity="0.12"/><circle cx="260" cy="280" r="22" fill="#000" fill-opacity="0.12"/><circle cx="330" cy="300" r="12" fill="#000" fill-opacity="0.12"/>`,
    cup: `<rect x="130" y="110" width="220" height="40" rx="12" fill="#e2e8f0"/><polygon points="145,150 335,150 310,390 170,390" fill="${c}"/><rect x="160" y="230" width="160" height="70" fill="#ffffff" fill-opacity="0.85"/><circle cx="240" cy="265" r="20" fill="${c}"/>`,
    butter: `<rect x="100" y="190" width="280" height="170" rx="18" fill="${c}"/><rect x="100" y="190" width="280" height="60" rx="18" fill="#ffffff" fill-opacity="0.45"/><rect x="150" y="285" width="180" height="26" rx="13" fill="#ffffff" fill-opacity="0.8"/>`,
    cone: `<polygon points="170,250 310,250 240,420" fill="#d97706"/><circle cx="240" cy="205" r="82" fill="${c}"/><circle cx="195" cy="170" r="26" fill="#ffffff" fill-opacity="0.35"/>`,
    tub: `<rect x="120" y="120" width="240" height="46" rx="14" fill="#e2e8f0"/><polygon points="130,166 350,166 322,400 158,400" fill="${c}"/><rect x="150" y="235" width="180" height="90" rx="10" fill="#ffffff" fill-opacity="0.85"/><circle cx="240" cy="280" r="26" fill="${c}"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2937"/><stop offset="1" stop-color="#111827"/></linearGradient></defs><rect width="480" height="480" fill="url(#b)"/><ellipse cx="240" cy="418" rx="130" ry="18" fill="#000" fill-opacity="0.35"/>${shapes[item.kind]}</svg>`;
}

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const make_token = () => Array.from(randomBytes(10), (byte) => ORDER_TOKEN_ALPHABET[byte % ORDER_TOKEN_ALPHABET.length]).join("");

export const SAMPLE_PASSWORD = "Sample1234";
const STAFF = ["Marco Dizon", "Lena Evangelista", "Paulo Ocampo", "Rica Valdez", "Nico Abad"];

export function wipe_catalog(): void {
  db.transaction(() => {
    db.exec("UPDATE categories SET staff_user_id = NULL");
    for (const table of ["station_tasks", "order_items", "orders", "products"]) db.exec(`DELETE FROM ${table}`);
    db.exec("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@sample.local')");
    db.exec("DELETE FROM users WHERE email LIKE '%@sample.local'");
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('station_tasks','order_items','orders','products')");
  })();
}

export function load_samples(): { products: number; orders: number; staff: string[] } {
  const rand = seeded(2026);
  const now = new Date();
  const hash = hash_password(SAMPLE_PASSWORD);
  const staff: string[] = [];
  let order_count = 0;

  db.transaction(() => {
    const categories = db.prepare("SELECT id, name FROM categories ORDER BY sort_order, name").all() as { id: number; name: string }[];
    const category_ids = new Map(categories.map((row) => [row.name, row.id]));
    categories.forEach((category, index) => {
      const email = `staff${index + 1}@sample.local`;
      staff.push(email);
      const id = Number(db.prepare("INSERT INTO users (name, email, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, 'staff', 1, ?, ?)").run(STAFF[index % STAFF.length], email, hash, now.toISOString(), now.toISOString()).lastInsertRowid);
      db.prepare("UPDATE categories SET staff_user_id = ? WHERE id = ?").run(id, category.id);
    });
    const insert_product = db.prepare("INSERT INTO products (category_id, name, description, unit, price_minor, active, image_data, image_type, image_version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, 'image/svg+xml', 1, ?, ?)");
    const stamp = new Date(now.getTime() - 20 * 86_400_000).toISOString();
    const products = PRODUCTS.map((item) => ({ item, id: Number(insert_product.run(category_ids.get(item.category), item.name, item.description, item.unit, item.price * 100, Buffer.from(svg_for(item)), stamp, stamp).lastInsertRowid), category_id: category_ids.get(item.category) as number }));

    const insert_order = db.prepare("INSERT INTO orders (business_date, seq, number, token, customer_name, contact_number, address, notes, status, total_minor, created_at, ready_at, claimed_at, cancelled_at, claimed_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)");
    const insert_item = db.prepare("INSERT INTO order_items (order_id, product_id, category_id, product_name, unit, price_minor, quantity, line_total_minor) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    const insert_task = db.prepare("INSERT INTO station_tasks (order_id, category_id, status, created_at, started_at, done_at, prepared_by_user_id) VALUES (?, ?, ?, ?, ?, ?, NULL)");
    const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)] as T;
    const person = () => ({ name: `${pick(FIRST)} ${pick(LAST)}`, contact: `09${Math.floor(100000000 + rand() * 899999999)}`, address: `${Math.floor(1 + rand() * 120)} ${pick(STREETS)}, ${pick(AREAS)}` });
    const make_lines = () => {
      const lines = new Map<number, { row: (typeof products)[number]; quantity: number }>();
      for (let n = 0; n < 1 + Math.floor(rand() * 4); n += 1) {
        const row = pick(products);
        lines.set(row.id, { row, quantity: 1 + Math.floor(rand() * 3) });
      }
      return [...lines.values()];
    };

    for (let back = 13; back >= 1; back -= 1) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
      const business_date = date_key(day);
      const count = 8 + Math.floor(rand() * 10);
      for (let seq = 1; seq <= count; seq += 1) {
        const created = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 8 + Math.floor(rand() * 11), Math.floor(rand() * 60));
        const at = (minutes: number) => new Date(created.getTime() + minutes * 60_000).toISOString();
        const lines = make_lines();
        const total = lines.reduce((sum, line) => sum + line.row.item.price * 100 * line.quantity, 0);
        const cancelled = rand() < 0.05;
        const person_info = person();
        const id = Number(insert_order.run(business_date, seq, `T-${pad_number(seq, 3)}`, make_token(), person_info.name, person_info.contact, person_info.address, null, cancelled ? "cancelled" : "claimed", total, created.toISOString(), cancelled ? null : at(14), cancelled ? null : at(22), cancelled ? at(6) : null).lastInsertRowid);
        order_count += 1;
        for (const line of lines) insert_item.run(id, line.row.id, line.row.category_id, line.row.item.name, line.row.item.unit, line.row.item.price * 100, line.quantity, line.row.item.price * 100 * line.quantity);
        for (const category_id of new Set(lines.map((line) => line.row.category_id))) insert_task.run(id, category_id, cancelled ? "cancelled" : "done", created.toISOString(), at(3), cancelled ? null : at(12));
      }
    }

    const today = date_key(now);
    const free_at = new Map<number, number>();
    for (let seq = 1; seq <= 24; seq += 1) {
      const created = new Date(now.getTime() - (24 - seq) * 1.3 * 60_000 - 60_000 * 4);
      const lines = make_lines();
      const total = lines.reduce((sum, line) => sum + line.row.item.price * 100 * line.quantity, 0);
      const person_info = person();
      const cancelled = seq === 2;
      const stations = [...new Set(lines.map((line) => line.row.category_id))];
      const plan = stations.map((category_id) => {
        const start = Math.max(created.getTime() + 20_000, free_at.get(category_id) ?? 0);
        const done = start + (2 + rand() * 4) * 60_000;
        if (!cancelled) free_at.set(category_id, done);
        const status = cancelled ? "cancelled" : done <= now.getTime() ? "done" : start <= now.getTime() ? "preparing" : "waiting";
        return { category_id, start, done, status };
      });
      const all_done = !cancelled && plan.every((task) => task.status === "done");
      const ready_time = all_done ? Math.max(...plan.map((task) => task.done)) : 0;
      const claimed = all_done && (seq < 7 || now.getTime() - ready_time > 12 * 60_000);
      const status = cancelled ? "cancelled" : claimed ? "claimed" : all_done ? "ready" : "preparing";
      const id = Number(insert_order.run(today, seq, `T-${pad_number(seq, 3)}`, make_token(), person_info.name, person_info.contact, person_info.address, null, status, total, created.toISOString(), all_done ? new Date(ready_time).toISOString() : null, claimed ? new Date(ready_time + 5 * 60_000).toISOString() : null, cancelled ? new Date(created.getTime() + 120_000).toISOString() : null).lastInsertRowid);
      order_count += 1;
      for (const line of lines) insert_item.run(id, line.row.id, line.row.category_id, line.row.item.name, line.row.item.unit, line.row.item.price * 100, line.quantity, line.row.item.price * 100 * line.quantity);
      for (const task of plan) insert_task.run(id, task.category_id, task.status, created.toISOString(), task.status === "waiting" || task.status === "cancelled" ? null : new Date(task.start).toISOString(), task.status === "done" ? new Date(task.done).toISOString() : null);
    }
  })();
  return { products: PRODUCTS.length, orders: order_count, staff };
}
