# Tasks API

A full-stack task manager built with Express, React, and TypeScript.

## Tech Stack

- **API (`api/`)**: Express 5, TypeScript (strict mode), Zod, Vitest + Supertest
- **Frontend (`web/`)**: React, Vite, TypeScript

## Getting Started

Run the API and the frontend in two separate terminals.

### 1. API (port 3000)

```bash
cd api
npm install
npm run dev
```

### 2. Frontend (port 5173)

```bash
cd web
npm install
npm run dev
```

> **Note:** Always start the frontend with `npm run dev`. The `VITE_API_URL` environment variable is loaded from `web/.env.development`, which is only read in development mode (not during `npm run build` / `npm run preview`).

## API Routes

| Method | Route | Description | Status Code(s) |
| --- | --- | --- | --- |
| `GET` | `/health` | Check if the API is running | `200 OK` |
| `GET` | `/tasks` | List all tasks | `200 OK` |
| `GET` | `/tasks/:id` | Retrieve a single task by ID | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `POST` | `/tasks` | Create a new task | `201 Created`, `400 Bad Request` |
| `PATCH` | `/tasks/:id` | Partially update a task | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/tasks/:id` | Delete a task by ID | `204 No Content`, `400 Bad Request`, `404 Not Found` |

Errors are returned as JSON: `{ "error": "message" }`.

## Tests

Run the API test suite from the `api/` directory:

```bash
cd api
npm test
```

* **Current status:** 11 tests passing (`POST /tasks` validation and CORS).

## Project Structure

* `api/` — Express 5 REST API, Zod validation schemas, in-memory store, and Vitest/Supertest suite.
* `web/` — React + Vite frontend that fetches and creates tasks via the API.

## Known Limitations

* **In-memory storage:** all tasks are lost whenever the API restarts.
* **Unvalidated `PATCH` route:** partial updates are not yet validated with Zod, so invalid payloads are not rejected consistently.
* **No authentication:** all endpoints are publicly accessible.
* **Incomplete frontend actions:** the UI supports listing and creating tasks, but does not yet include toggling completion, editing, or deleting tasks.
* **No pending state on the form:** clicking "Add" twice quickly sends two requests.
* **No frontend tests or CI yet:** only the backend is covered by automated tests, run manually.
* **Hardcoded CORS origin:** the allowed frontend origin is hardcoded in the API instead of being read from an environment variable.

## Next Steps

* **Validate `PATCH` with Zod:** reject invalid payloads consistently across all write routes.
* **GitHub Actions CI:** automatically run lint, build, and tests on every push and pull request.
* **React tests:** verify UI rendering, form submission, and error states without relying only on manual checks.
* **TanStack Query:** centralize server state, caching, loading/error handling, and list invalidation.
* **Zod on the frontend:** validate API responses at runtime and share stronger input checks.
* **SQLite persistence:** keep tasks across server restarts while keeping local setup lightweight.
* **Authentication:** restrict access and scope tasks per user before any real deployment.