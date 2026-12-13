import 'dotenv/config'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { getTestUri } from './helpers/testDb.js'
import Event from '../src/models/event.js'

const testUri = getTestUri(process.env.MONGO_URI)

beforeAll(() => mongoose.connect(testUri))
beforeEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({})
})
afterAll(() => mongoose.disconnect())

const token = jwt.sign({ id: new mongoose.Types.ObjectId(), role: 'user' }, process.env.JWT_SECRET)

describe('bookings', () => {
  it('books tickets, stores the total and reduces seats', async () => {
    const event = await Event.create({
      eventCode: 'EVT001', name: 'Rock Night', venue: 'City Hall', category: 'concert',
      date: '2030-01-01', price: 500, seats: 10,
    })

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 })

    expect(res.status).toBe(201)
    expect(res.body.totalPrice).toBe(1000)
    expect((await Event.findById(event.id)).seats).toBe(8)
  })
  const bookNew = async (tickets, changes) => {
  const event = await Event.create({
    eventCode: 'EVT002', name: 'Rock Night', venue: 'City Hall', category: 'concert',
    date: '2030-01-01', price: 500, seats: 10, ...changes,
  })
  const res = await request(app)
    .post(`/api/events/${event.id}/book`)
    .set('Authorization', `Bearer ${token}`)
    .send({ tickets })

  return { res, seats: (await Event.findById(event.id)).seats }
}

it.each([0, 1.5, 11, '2'])('rejects %s tickets and keeps seats', async (tickets) => {
  const { res, seats } = await bookNew(tickets)

  expect(res.status).toBe(400)
  expect(seats).toBe(10)
})

it('rejects booking a past event', async () => {
  const { res } = await bookNew(1, { date: '2020-01-01' })

  expect(res.status).toBe(400)
})
const bob = jwt.sign({ id: new mongoose.Types.ObjectId(), role: 'user' }, process.env.JWT_SECRET)
const admin = jwt.sign({ id: new mongoose.Types.ObjectId(), role: 'admin' }, process.env.JWT_SECRET)

const post = (who, url, body) =>
  request(app).post(url).set('Authorization', `Bearer ${who}`).send(body)

const makeEvent = () =>
  Event.create({
    eventCode: 'EVT003', name: 'Rock Night', venue: 'City Hall', category: 'concert',
    date: '2030-01-01', price: 500, seats: 10,
  })

const bookTwo = async () => {
  const event = await makeEvent()
  const { body } = await post(token, `/api/events/${event.id}/book`, { tickets: 2 })
  return { event, cancelUrl: `/api/bookings/${body._id}/cancel` }
}

it('shows only my own bookings', async () => {
  const { event } = await bookTwo()
  await post(bob, `/api/events/${event.id}/book`, { tickets: 3 })

  const res = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${token}`)

  expect(res.body.map((b) => b.tickets)).toEqual([2])
})

it('cancels once and returns the seats', async () => {
  const { event, cancelUrl } = await bookTwo()

  expect((await post(token, cancelUrl)).body.status).toBe('cancelled')
  expect((await post(token, cancelUrl)).status).toBe(400)
  expect((await Event.findById(event.id)).seats).toBe(10)
})

it('does not let another user cancel', async () => {
  const { cancelUrl } = await bookTwo()

  expect((await post(bob, cancelUrl)).status).toBe(403)
})

it('does not cancel after the event has started', async () => {
  const { event, cancelUrl } = await bookTwo()
  await Event.findByIdAndUpdate(event.id, { date: '2020-01-01' })

  expect((await post(token, cancelUrl)).status).toBe(400)
})

it('lets an admin add seats', async () => {
  const event = await makeEvent()
  const res = await post(admin, `/api/events/${event.id}/add-seats`, { seats: 50 })

  expect(res.body.seats).toBe(60)
})

it('does not let an admin book tickets', async () => {
  const event = await makeEvent()
  const res = await post(admin, `/api/events/${event.id}/book`, { tickets: 1 })

  expect(res.status).toBe(403)
  expect((await Event.findById(event.id)).seats).toBe(10)
})

it.each([undefined, null, '2', 0, -1, 1.5, [2], { n: 2 }])(
  'booking with tickets=%j is rejected before touching the seats',
  async (tickets) => {
    const event = await makeEvent()

    const res = await post(token, `/api/events/${event.id}/book`, tickets === undefined ? {} : { tickets })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Tickets must be a whole number of at least 1')
    expect((await Event.findById(event.id)).seats).toBe(10)
  },
)

it.each([undefined, null, '5', 0, -3, 1.5])('add-seats with seats=%j is rejected', async (seats) => {
  const event = await makeEvent()

  const res = await post(admin, `/api/events/${event.id}/add-seats`, seats === undefined ? {} : { seats })

  expect(res.status).toBe(400)
  expect(res.body.message).toBe('Seats must be a whole number of at least 1')
  expect((await Event.findById(event.id)).seats).toBe(10)
})

it('add-seats still answers 404 for an event that does not exist', async () => {
  const res = await post(admin, `/api/events/${new mongoose.Types.ObjectId()}/add-seats`, { seats: 5 })

  expect(res.status).toBe(404)
})
})
