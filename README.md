# Event Ticket Booking System

A small website where people can book tickets for events.
Admins add and manage the events. It is built test-first (TDD).

**Live:** https://event-ticket-booking-vert-six.vercel.app
(the backend runs on Render's free plan, so the first request after a pause can take up to a minute)

## What it can do

**Everyone (after login)**
- Register and log in
- See upcoming events and search them (name, venue, category, date, price)
- Book tickets (choose how many)
- See "My Bookings" and cancel a booking before the event starts

**Admins only**
- Add, edit and delete events
- Add more seats to an event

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

Last run: **8 test files, 80 tests, all passed.**

| File | What it checks | Tests |
|---|---|---|
| `auth.test.js` | register and login, and bad input is rejected | 15 |
| `admin.test.js` | admin accounts, role cannot be faked | 2 |
| `cors.test.js` | frontend is allowed to call the API | 1 |
| `security.test.js` | helmet headers are sent and CORS still works | 2 |
| `event.test.js` | events: add, list, search, update, delete, and bad input is rejected | 24 |
| `booking.test.js` | book, cancel, my bookings, add seats, admin cannot book, and bad input is rejected | 27 |
| `rateLimit.test.js` | login and register are limited, one counter per visitor | 5 |
| `testDb.test.js` | tests refuse to run on a database that is not `ticketing` | 4 |

### Frontend (`cd client && npm test`)

Last run: **6 test files, 29 tests, all passed.** They use Vitest and React Testing Library with `fetch` mocked, so no backend or database is needed.

| File | What it checks | Tests |
|---|---|---|
| `Login.test.jsx` | good login stores the token and moves on, bad login shows the error | 2 |
| `Events.test.jsx` | events list, search filters and Clear, Book button (sold out, already started, hidden for admins), booking | 9 |
| `Navbar.test.jsx` | menu links for users and admins, logout | 4 |
| `MyBookings.test.jsx` | bookings list, when Cancel shows, cancelling | 6 |
| `Admin.test.jsx` | add event, delete (with confirm), add seats, server errors, non-admins redirected | 6 |
| `test/helpers.test.jsx` | the small test helpers | 2 |

**These frontend tests were added after the screens were built. They were not written test-first** (the server was). To check that each one can really fail, I broke the matching behaviour on purpose once, saw the test fail, then put the code back.

The screens were also checked by hand (see Screenshots). Register is not covered.

## API

| Method | URL | Who |
|---|---|---|
| POST | `/api/auth/register` | anyone |
| POST | `/api/auth/login` | anyone |
| GET | `/api/events` | logged in |
| GET | `/api/events/search` | logged in |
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
- Login and register are rate limited: 10 requests per 15 minutes for each visitor (change it with `AUTH_RATE_LIMIT_MAX`), then a 429 with a clear message. The server trusts one proxy (`trust proxy`), because Render puts a proxy in front of it. The counts are kept in memory, so they reset when the server restarts or wakes up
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

**Login**

![Login page](docs/screenshots/login.jpg)

**Events (search and book)**

![Events page](docs/screenshots/events.jpg)

**My bookings (with cancel)**

![My bookings page](docs/screenshots/my-bookings.jpg)

**Admin (add, edit, delete events and add seats)**

![Admin page](docs/screenshots/admin.jpg)

## My AI Usage

(to be added)

## What I would do next

- Test the Register page
- Nicer design
- Deploy only when CI passes
