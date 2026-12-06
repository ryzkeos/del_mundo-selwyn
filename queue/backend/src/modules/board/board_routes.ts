import type { FastifyInstance } from "fastify";
import { db } from "../../infrastructure/database/database_client.js";
import { today_key } from "../../shared/utils/time_utils.js";
import { list_stations } from "../stations/station_service.js";

export async function board_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/board", async () => {
    const date = today_key();
    const preparing = db
      .prepare(
        `SELECT o.number, (SELECT COUNT(*) FROM station_tasks t WHERE t.order_id = o.id AND t.status = 'done') AS done_tasks,
                (SELECT COUNT(*) FROM station_tasks t WHERE t.order_id = o.id AND t.status != 'cancelled') AS total_tasks
         FROM orders o WHERE o.business_date = ? AND o.status = 'preparing' ORDER BY o.id`,
      )
      .all(date);
    const dock = db.prepare("SELECT number, ready_at FROM orders WHERE business_date = ? AND status = 'ready' ORDER BY ready_at, id").all(date);
    const claimed = db.prepare("SELECT number FROM orders WHERE business_date = ? AND status = 'claimed' ORDER BY claimed_at DESC LIMIT 4").all(date);
    const stations = list_stations(null, false).map((station) => ({
      id: station.id,
      name: station.name,
      queue: [
        ...station.recent_done.slice(-2).map((task) => ({ number: task.number, state: "done" })),
        ...(station.now_preparing ? [{ number: station.now_preparing.number, state: "now" }] : []),
        ...station.waiting.slice(0, 6).map((task) => ({ number: task.number, state: "waiting" })),
      ],
      waiting_count: station.waiting.length,
    }));
    const totals = db.prepare("SELECT COUNT(*) AS orders, COALESCE(SUM(status = 'claimed'), 0) AS claimed FROM orders WHERE business_date = ? AND status != 'cancelled'").get(date);
    return { date, preparing, dock, claimed: claimed.reverse(), stations, totals };
  });
}
