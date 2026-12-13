import 'dotenv/config'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import Event from '../src/models/event.js'
import { getTestUri } from './helpers/testDb.js'

const testUri = getTestUri(process.env.MONGO_URI)

beforeAll(async () => {
  await mongoose.connect(testUri)
  // Build unique indexes before the tests run
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()))
})
beforeEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({})
})
afterAll(() => mongoose.disconnect())

const tokenFor = (role) =>
  jwt.sign({ id: new mongoose.Types.ObjectId(), role }, process.env.JWT_SECRET)

const event = {
  eventCode: 'EVT001',
  name: 'Rock Night',
  venue: 'City Hall',
  category: 'concert',
  date: '2030-01-01T18:00:00Z',
  price: 500,
  seats: 100,
}

const createEvent = (role, body = event) =>
  request(app).post('/api/events').set('Authorization', `Bearer ${tokenFor(role)}`).send(body)
describe('GET /api/events', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/events')

    expect(res.status).toBe(401)
  })
})
describe('POST /api/events', () => {
  it('lets an admin add an event', async () => {
    const res = await createEvent('admin')
    expect(res.status).toBe(201)
    expect(res.body.eventCode).toBe('EVT001')
  })

  it('returns 403 for a normal user', async () => {
    const res = await createEvent('user')
    expect(res.status).toBe(403)
  })

  it('returns 409 for a duplicate event code', async () => {
    await createEvent('admin')
    const res = await createEvent('admin')
    expect(res.status).toBe(409)
  })

  it('returns 400 when details are missing', async () => {
    const res = await createEvent('admin', { name: 'Only a name' })
    expect(res.status).toBe(400)
  })
})
const as = (role, method, url) =>
  request(app)[method](url).set('Authorization', `Bearer ${tokenFor(role)}`)

describe('GET, PUT, DELETE /api/events', () => {
  it('lists only upcoming events', async () => {
    await createEvent('admin')
    await createEvent('admin', { ...event, eventCode: 'OLD', date: '2020-01-01' })

    const res = await as('user', 'get', '/api/events')

    expect(res.body.events.map((e) => e.eventCode)).toEqual(['EVT001'])
  })

  it('searches by name and price range', async () => {
    await createEvent('admin')
    await createEvent('admin', { ...event, eventCode: 'EVT002', name: 'Tech Talk', price: 100 })

    const res = await as('user', 'get', '/api/events/search?name=rock&minPrice=200&maxPrice=600')

    expect(res.body.events.map((e) => e.eventCode)).toEqual(['EVT001'])
  })

  it('lets an admin update an event', async () => {
    const { body } = await createEvent('admin')

    const res = await as('admin', 'put', `/api/events/${body._id}`).send({ price: 900 })

    expect(res.body.price).toBe(900)
  })

  it('lets an admin delete an event', async () => {
    const { body } = await createEvent('admin')

    const res = await as('admin', 'delete', `/api/events/${body._id}`)

    expect(res.status).toBe(204)
  })
})
describe('input validation on create and update', () => {
  const put = (id, body) => as('admin', 'put', `/api/events/${id}`).send(body)

  it.each([
    ['a negative price', { price: -1 }, /Price/],
    ['a price that is not a number', { price: 'abc' }, /Price/],
    ['seats that are not whole', { seats: 1.5 }, /Seats/],
    ['negative seats', { seats: -5 }, /Seats/],
    ['a date that is not a date', { date: 'not-a-date' }, /Date/],
    ['a name that is not text', { name: { first: 'A' } }, /Name/],
    ['an empty venue', { venue: '   ' }, /Venue/],
  ])('create rejects %s', async (_label, change, message) => {
    const res = await createEvent('admin', { ...event, ...change })

    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(message)
  })

  it('create ignores fields that are not event details, like _id', async () => {
    const chosenId = '507f1f77bcf86cd799439011'

    const res = await createEvent('admin', { ...event, _id: chosenId })

    expect(res.status).toBe(201)
    expect(res.body._id).not.toBe(chosenId)
  })

  it('create still accepts a date-time without seconds, like the admin form sends', async () => {
    const res = await createEvent('admin', { ...event, date: '2030-01-01T18:00' })

    expect(res.status).toBe(201)
  })

  it.each([
    ['seats that are not whole', { seats: 2.5 }],
    ['a negative price', { price: -10 }],
    ['a date that is not a date', { date: 'soon' }],
    ['nothing to change', {}],
    ['only Mongo operators', { $set: { price: 1 } }],
  ])('update rejects %s and keeps the event as it was', async (_label, change) => {
    const { body } = await createEvent('admin')

    const res = await put(body._id, change)

    expect(res.status).toBe(400)
    const after = await as('admin', 'get', '/api/events')
    expect(after.body.events[0].price).toBe(500)
    expect(after.body.events[0].seats).toBe(100)
  })

  it('update changes only the fields that are sent', async () => {
    const { body } = await createEvent('admin')

    const res = await put(body._id, { price: 700 })

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ price: 700, name: 'Rock Night', seats: 100 })
  })
})

describe('pagination of GET /api/events and /api/events/search', () => {
  // 25 upcoming events, one day apart: EVT001 is the earliest. Odd ones are concerts, even ones comedy.
  const code = (n) => `EVT${String(n).padStart(3, '0')}`
  const codes = (res) => res.body.events.map((e) => e.eventCode)
  const get = (url) => as('user', 'get', url)

  beforeEach(async () => {
    await Event.insertMany(
      Array.from({ length: 25 }, (_, i) => ({
        eventCode: code(i + 1), name: `Event ${i + 1}`, venue: 'City Hall',
        category: i % 2 === 0 ? 'concert' : 'comedy',
        date: new Date(Date.UTC(2099, 0, 1 + i)), price: 100, seats: 10,
      })),
    )
  })

  describe.each(['/api/events', '/api/events/search'])('%s', (base) => {
    const url = (query = '') => `${base}?${query}`

    it('sends the first 10 events, earliest first, with the paging details', async () => {
      const res = await get(url())

      expect(res.status).toBe(200)
      expect(res.body).toMatchObject({ page: 1, limit: 10, total: 25, totalPages: 3 })
      expect(codes(res)).toEqual(Array.from({ length: 10 }, (_, i) => code(i + 1)))
    })

    it('sends the rest on the last page', async () => {
      expect(codes(await get(url('page=3')))).toEqual(Array.from({ length: 5 }, (_, i) => code(21 + i)))
    })

    it('sends no events, but the same totals, beyond the last page', async () => {
      const res = await get(url('page=9'))

      expect(res.body).toMatchObject({ events: [], page: 9, total: 25, totalPages: 3 })
    })

    it('uses the page and limit that were asked for', async () => {
      const res = await get(url('limit=5&page=2'))

      expect(res.body).toMatchObject({ page: 2, limit: 5, totalPages: 5 })
      expect(codes(res)).toEqual(['EVT006', 'EVT007', 'EVT008', 'EVT009', 'EVT010'])
    })

    it('never sends more than 50 at once', async () => {
      const res = await get(url('limit=500'))

      expect(res.body.limit).toBe(50)
      expect(res.body.events).toHaveLength(25)
    })

    it('shows every event exactly once when paging through', async () => {
      const seen = []
      for (const page of [1, 2, 3]) seen.push(...codes(await get(url(`limit=10&page=${page}`))))

      expect(new Set(seen).size).toBe(25)
    })

    it.each(['page=0', 'page=abc', 'page=1.5', 'page=-1', 'limit=0', 'limit=abc', 'limit=2.5'])(
      'rejects %s with a 400',
      async (query) => {
        const res = await get(url(query))

        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/Page|Limit/)
      },
    )
  })

  it('search counts only the events that match, and page/limit are not filters', async () => {
    const res = await get('/api/events/search?category=concert&limit=5&page=3')

    expect(res.body).toMatchObject({ page: 3, limit: 5, total: 13, totalPages: 3 })
    expect(res.body.events).toHaveLength(3)
    expect(res.body.events.every((e) => e.category === 'concert')).toBe(true)
  })

  it('does not count events that have already started', async () => {
    await Event.create({
      eventCode: 'OLD001', name: 'Old', venue: 'Hall', category: 'concert',
      date: new Date('2000-01-01'), price: 1, seats: 1,
    })

    expect((await get('/api/events')).body.total).toBe(25)
  })

  it('answers with one empty page when there are no events', async () => {
    await Event.deleteMany({})

    const res = await get('/api/events')

    expect(res.body).toMatchObject({ events: [], page: 1, total: 0, totalPages: 1 })
  })
})
