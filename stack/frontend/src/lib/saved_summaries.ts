export interface SavedSummary {
  id: string;
  saved_at: string;
  product_ids: string[];
}

const picks_key = 'dairy_dock_picks';
const saved_key = 'dairy_dock_saved';
const max_saved = 20;

function read_list<T>(key: string, accept: (value: unknown) => value is T): T[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(accept) : [];
  } catch {
    return [];
  }
}

function write_list(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const is_text = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);

const is_saved = (value: unknown): value is SavedSummary => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.saved_at === 'string' && Array.isArray(item.product_ids) && item.product_ids.every(is_text);
};

export const load_picks = (): string[] => read_list(picks_key, is_text);
export const store_picks = (ids: string[]): void => write_list(picks_key, ids);
export const load_saved = (): SavedSummary[] => read_list(saved_key, is_saved);

export function store_saved(list: SavedSummary[]): SavedSummary[] {
  const trimmed = list.slice(0, max_saved);
  write_list(saved_key, trimmed);
  return trimmed;
}
