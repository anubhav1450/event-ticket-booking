# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Event ticket booking app built test-first (TDD) for the Incubyte assessment. Express + MongoDB backend in `server/`, React + Vite + Tailwind frontend in `client/`. See `README.md` for the API table and rules, and `V2_CONTEXT.md` for design decisions, known gaps and the planned v2 work.

## Commands

Backend (run from `server/`; needs `server/.env` with `MONGO_URI` and `JWT_SECRET`, see `.env.example`):

```bash
npm install
npm run dev                                   # nodemon, API on :3000
npm start
npm test                                      # vitest run --no-file-parallelism
npx vitest run tests/booking.test.js          # one test file
npx vitest run -t "books tickets"             # one test by name
npm run seed:admin -- "Name" email password   # create an admin (the only way to get role=admin)
```

Frontend (run from `client/`; dev server on :5173, API URL from `VITE_API_URL`, default `http://localhost:3000`):

```bash
npm run dev
npm run build
npm run lint      # oxlint
```

Client tests run from `client/` (Vitest + React Testing Library + jsdom, `fetch` mocked):

```bash
npm test                                   # vitest run
npx vitest run src/pages/Events.test.jsx   # one test file
```

Shared helpers are in `client/src/test/helpers.jsx` (`loginAs(role)` stores a fake token, `mockApi(handler)` replaces `fetch`, `renderPage(ui, { path })` wraps a page in a router). The frontend tests were added after the screens, not test-first. Register is not covered.

CI (`.github/workflows/ci.yml`) runs on pushes to `main` and on pull requests: the server tests against a `mongo:7` service container (`MONGO_URI=mongodb://localhost:27017/ticketing`, dummy `JWT_SECRET`, so no secrets and never Atlas), plus client tests, lint and build on Node 22 (both jobs; jsdom 31 needs 22.22.2 or newer and Vitest 5 needs 22.12 or newer, so Node 20 cannot run the tests).

## Architecture

- **Backend layering:** `routes -> controllers -> services -> models`. Controllers stay thin (read request, call service, send response). Business rules (seats, price, cancel) live in `server/src/services/`.
- `server/src/app.js` builds and exports the Express app without listening, so tests import it directly with Supertest. `server/server.js` connects to Mongo and listens.
- **Booking is under `/api/events/:id/book`** (events router), while cancel and "my bookings" are under `/api/bookings`.
- All `/api/events` routes require auth (`router.use(requireAuth)`); mutations add `requireAdmin`. The JWT carries `id` and `role`.
- **Admins cannot book.** `requireUser` (in `middleware/auth.js`) returns 403 on `/api/events/:id/book` for admins, and the UI hides the Book button and the "My bookings" link for them.
- **Atomicity:** booking is one `findOneAndUpdate` with `seats: { $gte: tickets }` and `$inc`; cancel is atomic on `status: 'confirmed'` and returns the seats. Keep that pattern rather than read-then-write.
- **Validation:** `middleware/validate.js` runs a zod schema (in `server/src/validation/`) on `req.body` and throws `HttpError(400, first message)`. It guards register, login, event create/update, book and add-seats (`validation/authSchemas.js`, `eventSchemas.js`); the services no longer repeat the tickets/seats checks. Unknown fields are stripped, not rejected (the register test relies on a sent `role` being ignored), and numbers are not coerced (a test sends `"2"` tickets and expects 400). Passwords need at least 6 characters. `helmet` is on in `app.js` with `crossOriginResourcePolicy: cross-origin`, because the frontend is on another origin.
- **Errors:** throw `HttpError` (`server/src/utils/httpError.js`) from services. `middleware/errorHandler.js` maps it to its status, duplicate key to 409, validation and cast errors to 400, everything else to 500.
- **UI styling:** Tailwind only. Shared class strings live in `client/src/ui.js` (buttons, inputs, cards, links, list-item animation); `Message`, `Spinner`, `ListSkeleton`, `Pagination` and `AuthLayout` are in `client/src/components/`. Custom keyframes are in `client/src/index.css` under `@theme`. Every transition or animation needs a `motion-reduce:` variant, and disabled buttons must not animate. Tests find things by placeholder, button name and text, so keep strings like "₹500 · 10 seats left", "Sold out" and "Page 1 of 3" in a single element. The README screenshots were taken with sample data from a throw-away mock API (not in the repo).
- **Frontend:** plain `useState`/`useEffect`, no state library. All requests go through `client/src/api.js` (`api()` attaches the token from `localStorage` and throws `Error(data.message)`). `getRole()` decodes the JWT client-side for UI gating only; the server enforces roles.

## Gotchas

- **Tests hit a real MongoDB.** Test files get their URI from `getTestUri()` in `server/tests/helpers/testDb.js`, which swaps `ticketing` for `ticketing_test` and throws if `MONGO_URI` does not use the `ticketing` database. Each test file wipes every collection in `beforeEach`, so always go through that helper.
- Test files share one database, which is why `npm test` uses `--no-file-parallelism`. Don't remove that flag.
- Server is ES modules (`"type": "module"`); use `import` and include the `.js` extension.
- **Pagination:** `GET /api/events` and `/api/events/search` return `{ events, page, limit, total, totalPages }` (not a bare array). `validation/pagination.js` reads `page` (default 1) and `limit` (default 10, capped at 50; bad values are a 400); `eventService.findPage` sorts by `date, _id` so pages are stable. The client's Events and Admin pages use `components/Pagination.jsx`; tests use `pageOf()` from `src/test/helpers.jsx`.
- **Health and indexes:** `GET /api/health` (no login, not rate limited) is registered in `app.js` before the auth routes. Indexes are declared in the models; `tests/indexes.test.js` uses `syncIndexes()` so leftovers from earlier runs cannot make it pass.
- **Rate limit:** `app.js` exports `createApp({ authMax })` (the default export is `createApp()`). `/api/auth/login` (failed attempts only) and `/api/auth/register` each allow `AUTH_RATE_LIMIT_MAX` (default 10) requests per 15 minutes per visitor, with separate counters, in memory. `app.set('trust proxy', 2)` is needed on Render (Cloudflare plus Render's own proxy; checked on the live service, 1 made the limiter see Cloudflare addresses). `server/vitest.config.js` sets the limit to 1000 so the other test files are not blocked; `rateLimit.test.js` builds its own app with a small limit.
- Optional `CLIENT_URL` sets the single allowed CORS origin (default `http://localhost:5173`). A CORS test covers this.
- `server/.env` exists locally and holds real secrets; never commit it (`.env.example` is the template).

## Conventions

- Conventional Commits (`feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `ci`, `style`). v2 work is co-authored with Claude.
- Every commit made with AI help ends with two empty lines and a trailer: `Co-authored-by: Claude <noreply@anthropic.com>`.
- `prompts/` holds the raw AI chat history exactly as the tool exports it (or public share links). Never summarise, edit or convert it; only credentials, personal info and local file paths may be redacted. Include every session used.
- Write the failing test first, then the code.

## Deployment

Backend on Render via `render.yaml` (free plan, sleeps when idle; secrets set in the dashboard). Frontend on Vercel with `client/vercel.json` as the SPA rewrite.
