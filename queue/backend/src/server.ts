import { env } from "./config/environment.js";
import { build_app } from "./app.js";
import { MAINTENANCE_INTERVAL_MS } from "./shared/constants/domain.js";
import { close_old_days } from "./modules/orders/order_service.js";
import { rebuild_lines } from "./modules/stations/queue_registry.js";

close_old_days();
rebuild_lines();

const app = await build_app();
const timer = setInterval(() => {
  try {
    close_old_days();
  } catch (error) {
    app.log.error(error);
  }
}, MAINTENANCE_INTERVAL_MS);
app.addHook("onClose", async () => clearInterval(timer));

try {
  await app.listen({ port: env.port, host: env.host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
