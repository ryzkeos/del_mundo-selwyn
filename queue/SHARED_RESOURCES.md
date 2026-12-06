# Shared resources

Things to reuse instead of recreating.

## Backend (`backend/src`)

- `core/data_structures/queue.ts`: linked Queue with enqueue, dequeue, peek, peek_last, size, is_empty, index_of, remove, to_array and clear
- `modules/stations/queue_registry.ts`: one Queue per category, rebuilt from the database when it changes
- `modules/stations/station_service.ts`: station_state, prepare_next, finish_task, task_eta, drop_order_tasks
- `modules/orders/order_service.ts`: place_order, order_view, cancel_order, claim_order, dock_orders
- `shared/constants/domain.ts`, `shared/types/rows.ts`, `shared/utils/`: constants, row types, validation, lookups, time helpers
- `core/middleware/authentication.ts` and `core/errors/application_error.ts`: sessions, role check and the error shape

## Frontend (`frontend/src`)

- `components/common/`: row (justify-content layout), button, icon, fields, custom date and time pickers, modal, toast, table wrapper, status tag, page and section heads, logo
- `components/feature/`: product card, quantity stepper, queue line, bar chart, order timeline and the forms
- `state/cart_context.tsx`: the order sheet kept in the browser
- `shared/utils/format_text.ts` and `formatters.ts`: title case, dates, numbers and money
- `shared/hooks/use_async_data.ts` and `services/api_service.ts`: loading, polling and the api client
- `styles/tokens.css`: design tokens for the light and dark themes
