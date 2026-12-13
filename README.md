# Event Ticket Booking System

A small website where people can book tickets for events.
Admins add and manage the events. It is built test-first (TDD).

## Live versions

This project has two versions, deployed separately so you can compare them.

| Version | Website | Backend | Built from |
|---|---|---|---|
| **v1** (this branch) | https://event-ticket-booking-vert-six.vercel.app | https://ticket-booking-api-s5ht.onrender.com | `main`, git tag `v1` |
| **v2** | https://event-ticket-booking-git-v2-anubhav1450.vercel.app | https://ticket-booking-api-v2.onrender.com | the `v2` branch ([pull request #1](https://github.com/anubhav1450/event-ticket-booking/pull/1)) |

- Both versions use the same MongoDB Atlas database, so the same accounts work on both.
- The backends run on Render's free plan, so the first request after a pause can take 30 to 50 seconds.

### What is different in v2, and why

v1 is the first version: the full app, with the backend built test-first. It
works, but it was missing things a real project needs, and my own list at the
end of this README said so. v2 is the same app with those things added. I kept
both live so you can compare them.

| | v1 (`main`) | v2 (`v2` branch) |
|---|---|---|
| Look | Plain, simple pages | Redesigned: event cards with a seats bar, hero with search, ticket-style bookings, works on phones |
| Events list | Returns all events at once | Paged, with Previous and Next buttons |
| Input checks | Basic checks in the code | Every write route is checked with zod and bad input gets a clear 400 |
| Security | CORS and login | Also helmet headers and a rate limit on failed logins and registrations |
| Admins | Cannot book tickets | Same |
| Database | No extra indexes | Indexes on events and bookings |
| Server health | None | `GET /api/health` |
| Tests | 35 server tests, frontend checked by hand | 116 server tests and 45 frontend tests |
| CI | None | GitHub Actions runs the tests, lint and build on every pull request |

The app does the same job in both versions. v2 does not change what a user can
do, it makes the app safer, easier to use and easier to keep working.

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

## Test report (v1)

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

### v1 (this branch)

**Login**

![Login page](docs/screenshots/login.jpg)

**Events (search and book)**

![Events page](docs/screenshots/events.jpg)

**My bookings (with cancel)**

![My bookings page](docs/screenshots/my-bookings.jpg)

**Admin (add, edit, delete events and add seats)**

![Admin page](docs/screenshots/admin.jpg)

### v2

These screenshots were taken with sample data (a small mock API with made-up
events and bookings, not the real database), so the events, names and prices
are not real. You can open the live v2 link above to see the real thing.

**Login**

![v2 login page](docs/screenshots/v2/login.jpg)

**Events (search and book)**

![v2 events page](docs/screenshots/v2/events.jpg)

**Events, further down: low seats in orange, a sold-out event with its Book button turned off, and the page buttons**

![v2 events page with a sold-out event and paging](docs/screenshots/v2/events-sold-out.jpg)

**My bookings (with cancel)**

![v2 my bookings page](docs/screenshots/v2/my-bookings.jpg)

**Admin (add, edit, delete events and add seats)**

![v2 admin page](docs/screenshots/v2/admin.jpg)

**On a phone (375 px wide): login, events and my bookings**

<p>
  <img src="docs/screenshots/v2/login-mobile.jpg" alt="v2 login page on a phone" width="220">
  <img src="docs/screenshots/v2/events-mobile.jpg" alt="v2 events page on a phone" width="220">
  <img src="docs/screenshots/v2/my-bookings-mobile.jpg" alt="v2 my bookings page on a phone" width="220">
</p>

## My AI Usage

### AI Tools Used

- Claude (Anthropic)

### How I Used AI

I used Claude in two different ways. In v1 it was a tutor and an ally. In v2 it
was a co-author that worked on its own against a plan. I kept both versions
live so the difference can be seen.

**v1: tutor and ally**

Most of the backend logic, including authentication, authorization, the events
APIs and the booking and seat flows, was implemented by me manually. Claude did
the initial setup of the backend and the frontend projects (folder structure,
installing packages, first configuration). I occasionally used it during
debugging, for small boilerplate sections and for minor improvements to the
code.

What was new for me was building with tests first. I knew unit testing from
Jasmine, but I had never used TDD, and Vitest and Supertest were new tools. I
first studied the material that Claude pointed me to, then I learned how to
write a failing test, make it pass and clean up, and then I applied it myself.
At some points while writing tests, I asked Claude to explain what I was doing
wrong or why a test behaved the way it did. Claude also helped me with
planning, deployment and decisions, for example why an admin should not be able
to book tickets.

On the frontend side, the overall layout and core logic were implemented by me.
To save time because of the deadline, I used Claude for boilerplate code,
styling help, a few JSX snippets and debugging, and then refined everything
manually.

**v2: AI-assisted and autonomous work, guided by a plan**

v1 was a first version, and I wanted to see how far a proper plan and an AI
co-author could take the same app. I started with grill-me sessions, where
Claude questioned my ideas one by one. These sessions defined the scope of v2.

With the scope fixed, Claude worked through it largely on its own in small
steps: it wrote a failing test, wrote the code, ran the tests, committed,
pushed and checked that CI passed. In about three hours it covered CI with
GitHub Actions, input validation, rate limiting, paging, indexes, a health
check, frontend tests and a redesigned look. Claude also helped with the
deployment of both versions.

When the work was done, I asked for an AI code review of the whole v2 branch.
It reported ten findings, ranked by how serious they were. I chose which ones
to fix and which to leave out, and the fixes were done as small commits with
tests.

I decided what to build and in what order, and I reviewed the results.

### Reflection on AI Usage

AI had a positive effect on my workflow, and it was different in each version.

In v1 it worked as a learning aid. TDD, Vitest and Supertest were new to me, and
instead of studying first and building later, I could learn while building,
with someone to ask at the hard moments. It helped me move faster through
setup-heavy work, which left more time for the core logic, debugging and
understanding how the system behaves. It did not replace my problem solving: I
thought through the solution first and used AI to check my approach and catch
small mistakes. The backend logic stayed mine.

In v2 it worked as a productivity tool. It let me build much more in a short
time, but only because the scope was clear and every step was small and
checked by tests and CI. The planning mattered more than the prompts.

It also taught me not to trust output just because it looks right. The review
of the finished v2 branch found real bugs in code that AI had written, and I
fixed the ones I chose to. So I read what it gives me, test it, and make sure
I can explain it.

Overall, AI helped me keep up the pace without becoming something I depend on.
I decide what to build, and I am comfortable explaining and defending the
code in both versions.

## What I would do next

- Frontend tests, a nicer design, CI, paging and validation: done in v2 (see above)
