# Event Ticket Booking System

A small website where people can book tickets for events.
Admins add and manage the events. It is built test-first (TDD).

## Live versions

Two versions are online at the same time, so they can be compared.

| Version | Frontend | Backend | Built from |
|---|---|---|---|
| **v1** (the first finished version) | https://event-ticket-booking-vert-six.vercel.app | https://ticket-booking-api-s5ht.onrender.com | the `main` branch, also saved as the git tag `v1` |
| **v2** (CI, frontend tests, input validation, rate limiting, paging, new design) | https://event-ticket-booking-git-v2-anubhav1450.vercel.app | https://ticket-booking-api-v2.onrender.com | the `v2` branch |

- **Same database:** both versions use the same MongoDB Atlas database, so an account or a booking made on one version also shows on the other.
- **Slow first load:** both backends run on Render's free plan and go to sleep when nobody uses them, so the first request after a pause can take 30 to 50 seconds. After that it is fast.
- **Health check:** the v2 backend answers `/api/health` (v1 does not have it).

## What it can do

**Everyone (after login)**
- Register and log in
- See upcoming events and search them (name, venue, category, date, price)
- Book tickets (choose how many)
- See "My Bookings" and cancel a booking before the event starts

**Admins only**
- Add, edit and delete events
- Add more seats to an event

## Look and feel

Styled with Tailwind only (no UI library, and no outside images). The Events page has a hero with the search bar, and event cards with a coloured banner, a date badge, the price and a "seats left" bar. The bar compares the seats left with 100, because the server stores only the seats left, not the size of the hall. My bookings shows ticket-style cards, Login and Register have a side panel on wide screens, and there is a footer. There are also status badges, a loading skeleton, clear empty states, and a success message with a link to My bookings after booking. It works from phone width up. Buttons and links have hover, press and focus effects, lists fade in one by one, and every animation is switched off for people who prefer reduced motion. Every input has a label, focus is always visible, and disabled buttons look disabled.

## Built with

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT login
- **Frontend:** React, Tailwind CSS (Vite)
- **Tests:** Vitest and Supertest

## How to run it

You need Node.js 22.22 or newer and a MongoDB database (a free MongoDB Atlas cluster is fine).

### 1. Backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and fill in your values:

```
MONGO_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/ticketing?retryWrites=true&w=majority
JWT_SECRET=any-long-random-text
```

Important: keep the database name `ticketing` in `MONGO_URI`. The tests
automatically use a separate database called `ticketing_test`. If the name
is different, the tests stop with an error instead of touching your data.

Create an admin account, then start the server:

```bash
npm run seed:admin -- "Admin" admin@example.com YourPassword
npm start
```

The API runs on http://localhost:3000

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 and log in.

## Run the tests

```bash
cd server
npm test
```

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`:

- **Server tests** against a throw-away MongoDB container
- **Client tests, lint and build**

## Test report

### Server (`cd server && npm test`)

Last run: **10 test files, 116 tests, all passed.**

| File | What it checks | Tests |
|---|---|---|
| `auth.test.js` | register and login, and bad input is rejected | 15 |
| `admin.test.js` | admin accounts, role cannot be faked | 2 |
| `cors.test.js` | frontend is allowed to call the API | 1 |
| `security.test.js` | helmet headers are sent and CORS still works | 2 |
| `event.test.js` | events: add, list, search, update, delete, bad input is rejected, and paging | 53 |
| `booking.test.js` | book, cancel, my bookings, add seats, admin cannot book, and bad input is rejected | 27 |
| `rateLimit.test.js` | login (failed attempts only) and register are limited, each with its own counter per visitor, also behind two proxies | 7 |
| `health.test.js` | the health endpoint needs no login and is not rate limited | 2 |
| `indexes.test.js` | the database indexes exist | 3 |
| `testDb.test.js` | tests refuse to run on a database that is not `ticketing` | 4 |

### Frontend (`cd client && npm test`)

Last run: **8 test files, 45 tests, all passed.** They use Vitest and React Testing Library with `fetch` mocked, so no backend or database is needed.

| File | What it checks | Tests |
|---|---|---|
| `Login.test.jsx` | good login stores the token and moves on, bad login shows the error | 2 |
| `Events.test.jsx` | events list, search filters and Clear, Book button (sold out, already started, hidden for admins), booking, paging (uses the applied search) | 16 |
| `Navbar.test.jsx` | menu links for users and admins, logout | 4 |
| `Pagination.test.jsx` | Previous / Next buttons | 3 |
| `Message.test.jsx` | error and success notices are announced the right way | 3 |
| `MyBookings.test.jsx` | bookings list, when Cancel shows, cancelling | 6 |
| `Admin.test.jsx` | add event, delete (with confirm), add seats, server errors, non-admins redirected, paging, retry after a failed load | 9 |
| `test/helpers.test.jsx` | the small test helpers | 2 |

**These frontend tests were added after the screens were built. They were not written test-first** (the server was). To check that each one can really fail, I broke the matching behaviour on purpose once, saw the test fail, then put the code back.

The screens were also checked by hand (see Screenshots). Register is not covered.

## API

| Method | URL | Who |
|---|---|---|
| POST | `/api/auth/register` | anyone |
| POST | `/api/auth/login` | anyone |
| GET | `/api/health` | anyone |
| GET | `/api/events?page=1&limit=10` | logged in |
| GET | `/api/events/search?page=1&limit=10` | logged in |
| POST | `/api/events` | admin |
| PUT | `/api/events/:id` | admin |
| DELETE | `/api/events/:id` | admin |
| POST | `/api/events/:id/add-seats` | admin |
| POST | `/api/events/:id/book` | logged in |
| GET | `/api/bookings/me` | logged in |
| POST | `/api/bookings/:id/cancel` | owner of the booking |

## Rules the app follows

- Input is checked with zod before it reaches the code that uses it: register and login, creating and updating events, booking, and adding seats. Bad input gets a 400 with a clear message. Fields that are not part of the request (like a `role` at registration, or an `_id` on an event) are dropped. Numbers sent as text (like `"2"`) are rejected
- The password needs at least 6 characters
- Security headers are added with helmet. CORS still lets only the frontend address call the API
- Failed logins and registrations are rate limited, each with its own count: 10 per 15 minutes for each visitor. Successful logins are not counted (change it with `AUTH_RATE_LIMIT_MAX`), then a 429 with a clear message. The server trusts two proxies (`trust proxy`), because Cloudflare and Render's own proxy sit in front of it. The counts are kept in memory, so they reset when the server restarts or wakes up
- The event lists are paged: `page` (default 1) and `limit` (default 10, at most 50). The answer is `{ events, page, limit, total, totalPages }`. A page or limit that is not a whole number of at least 1 gets a 400. The events and admin pages have Previous / Next buttons
- `GET /api/health` answers `{ "status": "ok" }` with no login, for checking that the server is up
- Events are indexed by date, category, venue and name, and bookings by user (newest first). The search matches words anywhere in a name, venue or category, which an index cannot speed up, so the date index matters most
- Not done yet: validating the search filters, and a limit for the other routes

- Two events cannot have the same event code
- Tickets must be a whole number, at least 1, and not more than the seats left
- Past events cannot be booked
- Every booking stores the user, event, tickets, total price, time and status
- Only the person who booked can cancel, only before the event starts, and only once.
  Cancelling gives the seats back

## Folder structure

```
server/src/
  routes/       which URL goes where
  controllers/  read the request, send the answer
  services/     the real rules (seats, price, cancel)
  middleware/   login check, admin check, error handling
  models/       database shapes
  utils/        small helpers
client/src/
  pages/        Login, Register, Events, MyBookings, Admin
  components/   Navbar
```

## Screenshots

These screenshots were taken with **sample data** (a small mock API with made-up events and bookings, not the real database), so the events, names and prices are not real.

**Login**

![Login page](docs/screenshots/login.jpg)

**Events (search and book)**

![Events page](docs/screenshots/events.jpg)

**Events, further down: low seats in orange, a sold-out event with its Book button turned off, and the page buttons**

![Events page with a sold-out event and paging](docs/screenshots/events-sold-out.jpg)

**My bookings (with cancel)**

![My bookings page](docs/screenshots/my-bookings.jpg)

**Admin (add, edit, delete events and add seats)**

![Admin page](docs/screenshots/admin.jpg)

**On a phone (375 px wide): login, events and my bookings**

<p>
  <img src="docs/screenshots/login-mobile.jpg" alt="Login page on a phone" width="220">
  <img src="docs/screenshots/events-mobile.jpg" alt="Events page on a phone" width="220">
  <img src="docs/screenshots/my-bookings-mobile.jpg" alt="My bookings page on a phone" width="220">
</p>

## Known issues

These are real problems I know about and have not fixed. Both came from v1 and were found while reviewing v2. v2 did not add them, and I chose not to change them now.

- **Event times shift with the time zone.** The admin form sends a date and time without a time zone, and the server reads it as UTC (it runs on UTC on Render). An admin in India who types 19:00 stores 19:00 UTC, which visitors in India see as 00:30 the next day. The Edit form also shows the stored UTC time as if it were local. The "upcoming" and "already started" checks are off by the same amount.
- **The "To" date filter leaves out the last day.** Choosing a "To" date such as 2030-01-01 means "up to midnight at the start of that day", so an event at 18:00 on that day is not listed.

## My AI Usage

(to be added)

## What I would do next

- Test the Register page
- Nicer design
- Deploy only when CI passes
