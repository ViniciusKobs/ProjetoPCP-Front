# PCPex — Frontend

Web app for **PCP (Planejamento e Controle da Produção)**: production planning and control for a
manufacturing client. It is the frontend of the
[ProjetoPCP-Back](https://github.com/PedroBaumhardt/ProjetoPCP-Back) API (FastAPI + PostgreSQL).

The UI is in Portuguese; code, comments and commit messages are in English.

## Features

| Page                    | Route                | What it does                                                                           |
| ----------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| **Login**               | `/auth/login`        | JWT login (`POST /auth/login`); the session is kept in `localStorage`                  |
| **Visão geral**         | `/dashboard`         | Placeholder charts and table, waiting for report routes in the backend                 |
| **Pedidos**             | `/orders`            | Sales orders: list, filters, details, new order, priority                              |
| **Produtos**            | `/products`          | Products: list, filters, details and product structure (materials)                     |
| **Ordens de Produção**  | `/production-orders` | Production queue: new order, priority, queue position, start / register batch / cancel |
| **Materiais e Estoque** | `/materials`         | Materials: list, filters, details with stock, stock entry                              |
| **Importação**          | `/imports`           | Upload of the JSON import files (`POST /import/*`), in the order the backend requires  |

The frontend only implements what the backend supports: no buttons or pages for routes the API
doesn't have.

## Stack

- [Vue 3](https://vuejs.org/) (`<script setup>`) + [Vite](https://vite.dev/)
- [Vuetify 4](https://vuetifyjs.com/) with [Material Design Icons](https://pictogrammers.com/library/mdi/)
- [Vue Router](https://router.vuejs.org/), [Pinia](https://pinia.vuejs.org/), [VueUse](https://vueuse.org/)
- [Axios](https://axios-http.com/) for the API
- [Prettier](https://prettier.io/) for formatting

## Getting started

### Requirements

- Node.js 20.19+ or 22.12+ (required by Vite)
- Docker (to run the backend locally)

### 1. Environment

```bash
cp .env.example .env
```

| Variable           | Description                                                                        |
| ------------------ | ---------------------------------------------------------------------------------- |
| `VITE_API_URL`     | Base URL the app calls. Keep `/api` in development (goes through the Vite proxy)   |
| `VITE_APP_TITLE`   | App title                                                                          |
| `VITE_APP_VERSION` | App version                                                                        |
| `VITE_CLIENT_NAME` | Client company name, shown under the logo in the sidebar                           |
| `BACKEND_URL`      | Dev server only: where the proxy forwards `/api` (default `http://localhost:8000`) |

### 2. Backend

The backend repository is cloned into `./backend` (git-ignored, not part of this repo) and run with
the `docker-compose.yml` at the root, which starts the API and its PostgreSQL database:

```bash
git clone https://github.com/PedroBaumhardt/ProjetoPCP-Back.git backend
docker compose up -d --build   # API on http://localhost:8000, migrations applied on start
```

The API container mounts `./backend` and reloads on changes. Other commands:

```bash
docker compose logs -f api     # follow the API logs
docker compose down            # stop (the database is kept)
docker compose down -v         # stop and wipe the database
```

To get data, create a user with `POST /auth/signin` (e.g. from the Postman collection in
`backend/`), log in, and upload the sample files from `backend/seeds/` on the **Importação** page,
in the order shown there.

### 3. Frontend

```bash
npm install
npm run dev                    # http://localhost:5173
```

The browser only ever calls `/api/*` on the app's own origin; Vite forwards it to `BACKEND_URL`
with the `/api` prefix removed. The backend has no CORS support, so it must not be called
cross-origin.

## Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Dev server with hot reload          |
| `npm run build`        | Production build into `dist/`       |
| `npm run preview`      | Serve the production build locally  |
| `npm run format`       | Format the whole project (Prettier) |
| `npm run format:check` | Check formatting without writing    |

## Project structure

```
src/
├── components/     Reusable components (layout, dialogs, forms, report tables/charts)
├── composables/    useReportTable (table state), useLatestRequest (ignores stale responses)
├── constants/      App-wide constants (index.js) and per-feature enums (labels + colors)
├── layouts/        DefaultLayout (sidebar + header) and AuthLayout
├── middleware/     Router auth guard
├── pages/          One folder per page: Page.vue + its *.filters.js, *.details.js, *.form.js
├── router/         Router setup and one routes file per page
├── services/       One service per backend resource; all calls go through services/api.js
├── stores/         Pinia stores: auth (session) and toast (notifications)
└── utils/          Report format, form/filter fields, dates, formatters, validators, JWT
```

## How it works

### API client

[`src/services/api.js`](src/services/api.js) is the shared Axios instance:

- attaches the JWT to every request (except those with `skipAuth: true`);
- shows the `info` message of every response as a toast (`silent: true` skips it on success;
  errors are always shown);
- on `401`, clears the session and sends the user to the login page.

Every backend response uses the same envelope: `{ data?, info: { message, type }, error }`, where
`info.type` is `1` success, `2` warning, `3` error (`INFO_TYPE` in `src/constants`).

### Tables, filters and forms

Pages are mostly configuration over a few generic pieces:

- **`ReportTableCard`** renders the backend's table format (columns described by a `header`,
  values per column; see [`src/utils/reports.js`](src/utils/reports.js)), with pagination,
  sortable headers, row actions and a filters modal. **`useReportTable`** holds its state.
- **Filters** (`*.filters.js`) and **forms** (`*.form.js`) are arrays of fields in the shared
  format described in [`src/utils/fields.js`](src/utils/fields.js). Each filter becomes a query
  parameter on the table request ([`src/utils/filters.js`](src/utils/filters.js)).
- **`FormDialog`**, **`DetailsDialog`** and **`ConfirmDialog`** are the generic modals for create /
  edit, view and confirm actions.
- Enum columns (statuses, types, priorities) get their label and chip color from the maps in
  `src/constants/<feature>.js`.

### Adding a page

1. Add a service in `src/services/` for the backend routes it uses.
2. Create `src/pages/<feature>/` with the page and its filters / details / form configs.
3. Add a routes file in `src/router/routes/` and include it in `src/router/index.js`.
4. Add the sidebar item in `src/constants/navigation.js`.

## Conventions

- Format with Prettier before committing (`npm run format`); the config is in `.prettierrc.json`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
  (`feat:`, `fix:`, `refactor:`, `chore:`).
