# Project context: Event Ticket Booking System

Paste this into the new workspace. It describes the project only.

## What it is
A website where logged-in users browse and book tickets for events, and admins manage the events.
Built test-first (TDD). v1 is finished and deployed. v2 is the next iteration.

- Repo: https://github.com/anubhav1450/event-ticket-booking (branch `main`)
- Frontend (Vercel): https://event-ticket-booking-vert-six.vercel.app
- Backend (Render, free plan): https://ticket-booking-api-s5ht.onrender.com
- The free backend sleeps after ~15 min idle; the first request can take up to a minute.

## Stack
- Backend: Node, Express 5, Mongoose 9, MongoDB Atlas, bcryptjs, jsonwebtoken, cors, dotenv. ES modules.
- Tests: Vitest + Supertest on the server, Vitest + React Testing Library on the client (server: 114 tests in 10 files, run with `--no-file-parallelism` because they share one test database; client: 43 tests in 8 files).
- Frontend: React 19, Vite 8, Tailwind v4, react-router-dom 7. Plain `useState`/`useEffect` and a small `fetch` helper (`client/src/api.js`).

## Folder layout
```
server/
  server.js            connects to Mongo and listens
  src/app.js           builds the Express app (exported, used by tests)
  src/routes/          auth.js, events.js, bookings.js
  src/controllers/     thin: read request, call service, send response
  src/services/        business rules (authService, eventService, bookingService)
  src/models/          user, event, booking
  src/middleware/      auth.js (requireAuth, requireAdmin), errorHandler.js
  src/utils/           httpError.js, token.js
  scripts/createAdmin.js   `npm run seed:admin -- "Name" email password`
  tests/               auth, admin, cors, event, booking
client/
  src/pages/           Login, Register, Events, Admin, MyBookings
  src/components/      Navbar
  vercel.json          SPA rewrite
render.yaml            Render Blueprint for the backend
docs/screenshots/      images used in the README
prompts/               empty (to be filled in v2)
```

## API
| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| GET | /api/events (search by name/venue/category, price and date filters) | logged in |
| POST / PUT / DELETE | /api/events, /api/events/:id | admin |
| POST | /api/events/:id/add-seats | admin |
| POST | /api/events/:id/book (book tickets) | logged in |
| GET | /api/bookings/me | logged in |
| POST | /api/bookings/:id/cancel | logged in |

## Rules and design decisions
- JWT carries id and role, expires in 1 day. Registration always creates role `user`; admins are created only through the seed script.
- Login returns one generic error message for wrong email or wrong password.
- Booking is atomic: one `findOneAndUpdate` with `seats: { $gte: tickets }` and `$inc`, so two people cannot take the last seat. Cancel is atomic on `status: 'confirmed'` and gives the seats back.
- Only upcoming events are listed. Search escapes regex input.
- Errors go through one central handler: `HttpError` uses its status, duplicate key is 409, validation and cast errors are 400, anything else is 500.
- Layers: routes -> controllers -> services -> models.
- Commits follow Conventional Commits (`feat`, `fix`, `test`, `refactor`, `docs`, `chore`).

## Environment variables
- Server: `MONGO_URI`, `JWT_SECRET`, optional `CLIENT_URL` (allowed CORS origin, default `http://localhost:5173`).
- Client: `VITE_API_URL` (backend URL, no trailing slash).
- See `server/.env.example`. Real values are never committed.

## Known gaps in v1
- (Fixed in v1) Test database URI now goes through `getTestUri()` in `server/tests/helpers/testDb.js`, which refuses any database that is not `ticketing`.
- Frontend tests exist (43, added after the screens were built; Register not covered). Input is validated with zod (min password 6) on register, login, event create/update, book and add-seats; helmet is on; login and register are rate limited (in memory, `trust proxy` 1). Search filters are not validated and other routes have no limit.
- No logging or caching. Done in v2: pagination, a health endpoint and indexes.
- Basic UI only; no seat selection, payments, email, password reset or refresh tokens.
- Free Render plan sleeps when idle.

## Planned for v2 (suggested order)
1. CI/CD with GitHub Actions: run tests on pushes to main and on pull requests (done: `.github/workflows/ci.yml`); deploy only when they pass (needs a required check on `main`, see branch protection).
2. Frontend tests (Vitest + React Testing Library) (done: Login, Events, Navbar, MyBookings, Admin; added after the screens, not test-first).
3. Validation (zod or similar), helmet, rate limiting. Done: helmet, zod validation, rate limiting on login and register (with `trust proxy` for Render). Left: search filter validation, a limit for other routes.
4. Scalability: pagination, indexes, health check (done); logging, transactions or idempotency for bookings (left).
5. Product features: better responsive UI (done: all pages restyled with Tailwind, mobile layouts, motion with reduced-motion support), admin dashboard, email confirmation, refresh tokens, password reset.

## How v2 is being built
v2 is built with Claude as a co-author. Every prompt used goes into the `prompts/` folder, and commits carry a `Co-authored-by` trailer.
