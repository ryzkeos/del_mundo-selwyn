import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { require_user } from "../../core/middleware/authentication.js";
import { id_param, parse_input } from "../../shared/utils/validation.js";
import { finish_task, list_stations, prepare_next } from "./station_service.js";

const params_schema = z.object({ id: id_param });

export async function station_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/stations", async (request) => {
    const user = require_user(request, "admin", "staff");
    return { stations: list_stations(user, true) };
  });

  app.post("/api/stations/:id/prepare_next", async (request) => {
    const user = require_user(request, "admin", "staff");
    return { task: prepare_next(parse_input(params_schema, request.params).id, user) };
  });

  app.post("/api/stations/:id/done", async (request) => {
    const user = require_user(request, "admin", "staff");
    return { task: finish_task(parse_input(params_schema, request.params).id, user) };
  });
}
