import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { Skeleton } from "@/components/common/skeleton";
import { PublicLayout } from "@/layouts/public_layout";
import { api_get } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_text } from "@/shared/utils/format_text";
import type { BoardData } from "@/types/models";

export default function BoardPage() {
  const board = use_async_data((signal) => api_get<BoardData>("/board", signal), [], 3000);
  const data = board.data;
  return (
    <PublicLayout wide>
      {board.status === "loading" ? <Skeleton rows={4} height="6rem" /> : null}
      {board.status === "error" ? <ErrorState message={board.error?.message ?? ""} onRetry={board.reload} /> : null}
      {data ? (
        <>
          <div className="display_summary" aria-label="Summary">
            <span><strong>{data.preparing.length}</strong> {format_text("Preparing")}</span>
            <span><strong>{data.dock.length}</strong> {format_text("On dock")}</span>
            <span><strong>{data.totals.claimed}</strong> {format_text("Claimed today")}</span>
          </div>
          <div className="board_two">
            <section className="board_box" aria-label="Preparing">
              <h2>{format_text("Preparing")}</h2>
              {data.preparing.length === 0 ? <p className="muted">{format_text("No orders in the queue")}</p> : (
                <ul className="plain_list chip_list">
                  {data.preparing.map((order, index) => <li key={order.number} className={["chip", index === 0 ? "chip_next" : ""].join(" ")}>{order.number}<span className="chip_note">{order.done_tasks}/{order.total_tasks}</span></li>)}
                </ul>
              )}
            </section>
            <section className="board_box board_box_dock" aria-label="On dock">
              <h2>{format_text("On dock · claim now")}</h2>
              {data.dock.length === 0 ? <p className="muted">{format_text("Nothing is ready yet")}</p> : (
                <ul className="plain_list chip_list">{data.dock.map((order) => <li key={order.number} className="chip chip_dock">{order.number}</li>)}</ul>
              )}
              {data.claimed.length > 0 ? <ul className="plain_list chip_list chip_list_small" aria-label="Recently claimed">{data.claimed.map((order) => <li key={order.number} className="chip chip_done">{order.number}</li>)}</ul> : null}
            </section>
          </div>
          <h2 className="board_title">{format_text("Stations")}</h2>
          {data.stations.length === 0 ? <EmptyState icon="box" title="No Stations" /> : null}
          <div className="station_boxes">
            {data.stations.map((station) => (
              <section key={station.id} className="station_box" aria-label={station.name}>
                <header><h3>{format_text(station.name)}</h3><span className="muted">{station.waiting_count} {format_text("waiting")}</span></header>
                <ul className="plain_list station_list">
                  {station.queue.length === 0 ? <li className="muted">{format_text("Empty")}</li> : station.queue.map((item) => <li key={`${item.number}_${item.state}`} className={["chip", `chip_${item.state}`].join(" ")}>{item.number}{item.state === "now" ? <span className="chip_note">{format_text("now")}</span> : null}</li>)}
                </ul>
              </section>
            ))}
          </div>
        </>
      ) : null}
    </PublicLayout>
  );
}
