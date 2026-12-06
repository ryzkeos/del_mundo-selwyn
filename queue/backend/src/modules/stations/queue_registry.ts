import { Queue } from "../../core/data_structures/queue.js";
import { db } from "../../infrastructure/database/database_client.js";

const lines = new Map<number, Queue<number>>();
let loaded_version = -1;

function current_version(): number {
  return db.pragma("data_version", { simple: true }) as number;
}

function line_of(category_id: number): Queue<number> {
  let line = lines.get(category_id);
  if (!line) {
    line = new Queue<number>();
    lines.set(category_id, line);
  }
  return line;
}

export function rebuild_lines(): void {
  lines.clear();
  const rows = db.prepare("SELECT id, category_id FROM station_tasks WHERE status = 'waiting' ORDER BY id").all() as { id: number; category_id: number }[];
  for (const row of rows) line_of(row.category_id).enqueue(row.id);
  loaded_version = current_version();
}

export function refresh_if_changed(): void {
  if (loaded_version !== current_version()) rebuild_lines();
}

export function get_line(category_id: number): Queue<number> {
  refresh_if_changed();
  return line_of(category_id);
}
