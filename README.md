# Event Ticket Booking System

A small website where people can book tickets for events.
Admins add and manage the events. It is built test-first (TDD).

## Live versions

This project has two versions, deployed separately so you can compare them.

| Version | Website | Backend | Built from |
|---|---|---|---|
| **v1** (this branch) | https://event-ticket-booking-vert-six.vercel.app | https://ticket-booking-api-s5ht.onrender.com | `main`, git tag `v1` |
| **v2** | https://event-ticket-booking-git-v2-anubhav1450.vercel.app | https://ticket-booking-api-v2.onrender.com | the `v2` branch ([pull request #1](https://github.com/anubhav1450/event-ticket-booking/pull/1)) |

- v2 adds input validation, paging, a rate limit on login, a health check, database indexes, GitHub Actions CI, frontend tests and a redesigned look.
- Both versions use the same MongoDB Atlas database, so the same accounts work on both.
- The backends run on Render's free plan, so the first request after a pause can take 30 to 50 seconds.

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

You need Node.js 20 or newer and a MongoDB database (a free MongoDB Atlas cluster is fine).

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

## Test report

Last run: **6 test files, 35 tests, all passed.**

| File | What it checks | Tests |
|---|---|---|
| `auth.test.js` | register and login | 7 |
| `admin.test.js` | admin accounts, role cannot be faked | 2 |
| `cors.test.js` | frontend is allowed to call the API | 1 |
| `event.test.js` | events: add, list, search, update, delete | 9 |
| `booking.test.js` | book, cancel, my bookings, add seats, admin cannot book | 12 |
| `testDb.test.js` | tests refuse to run on a database that is not `ticketing` | 4 |

The frontend was checked by hand (see Screenshots). It has no automated tests yet.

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

- Frontend tests, a nicer design, CI, paging and validation: done in v2 (see above)
