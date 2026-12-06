export const USER_ROLES = ["admin", "staff"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ORDER_STATUSES = ["preparing", "ready", "claimed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const TASK_STATUSES = ["waiting", "preparing", "done", "cancelled"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const MAX_ORDER_LINES = 30;
export const MAX_LINE_QUANTITY = 50;
export const DEFAULT_TASK_MINUTES = 4;
export const MAX_LOGIN_ATTEMPTS = 8;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const ORDER_WINDOW_MS = 10 * 60 * 1000;
export const MAX_ORDERS_PER_WINDOW = 15;
export const MAINTENANCE_INTERVAL_MS = 60 * 1000;
export const ORDER_TOKEN_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
