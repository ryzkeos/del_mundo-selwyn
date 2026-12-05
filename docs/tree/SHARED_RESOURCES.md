# Shared resources

Things other agents should reuse instead of recreating. This folder has no npm packages: Node 22.5 built-ins only (`node:http`, `node:sqlite`) and vanilla ES modules.

## Backend (`backend/src`)

- `db.js`: the only place that opens sqlite. Exports db and transaction(). Tables: users, sessions, nodes, saved_plans, my_contacts
- `config.js`: env values (ports 4063 and 6063, database and uploads paths, seed admin)
- `lib/router.js`, `http.js`, `validate.js`, `api_error.js`, `static_files.js`: route table (`{ auth: false }` skips login, `{ role: 'admin' }` needs an admin), json helpers, field checks, errors, static serving
- `services/tree_service.js`: the only place that changes the `nodes` tree. Exports `CHILD_RULES` (which kind may sit under which), `KINDS`, `SEVERITIES` (storage: chilled, frozen, ambient), `TONES` (icon styles), `get_node_details`, `build_journey`, `search_nodes`, `tree_stats`, `create_node`, `update_node`, `delete_node`, `move_node`
- `services/user_service.js`, `password_service.js`, `login_throttle.js`, `avatar_service.js`: users and roles, scrypt, login limiter, photo upload
- `services/plan_service.js`: saved pathways, a snapshot taken from a result node
- `routes/`: auth, profile, tree, admin, plan and contact routes. Admin routes need the admin role
- `seed/`: `npm run seed` (admin and tree), `seed:info`, `seed:reset`. The tree itself lives in `seed/tree_data.js`

## Frontend (`frontend/src`)

- `shared/dom.js` (`h`), `format.js`, `format_text.js`, `icons.js`, `constants.js` (kind labels, storage, tones, ruler labels)
- `services/api.js` is the only place that calls fetch; `tree_api.js`, `plans_api.js`, `contacts_api.js`, `admin_api.js` wrap it
- `state/`: store, session, theme, plans
- `components/common/`: button, modal (custom confirm, never window.confirm), toast, text_field (floating labels, password, select, textarea), form, states, table_wrapper, call_link, async_view
- `components/tree/`: tree_model, tree_canvas, node_panel, journey_view (decisions, steps, suppliers), path_strip (info card for each level of the chosen path), node_form (admin add and edit), tree_search
- `styles/`: tokens.css holds every color, space and level hue. Add new colors there only
