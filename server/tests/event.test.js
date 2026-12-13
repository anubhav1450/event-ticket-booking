import 'dotenv/config'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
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

    expect(res.body.map((e) => e.eventCode)).toEqual(['EVT001'])
  })

  it('searches by name and price range', async () => {
    await createEvent('admin')
    await createEvent('admin', { ...event, eventCode: 'EVT002', name: 'Tech Talk', price: 100 })

    const res = await as('user', 'get', '/api/events/search?name=rock&minPrice=200&maxPrice=600')

    expect(res.body.map((e) => e.eventCode)).toEqual(['EVT001'])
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
    expect(after.body[0].price).toBe(500)
    expect(after.body[0].seats).toBe(100)
  })

  it('update changes only the fields that are sent', async () => {
    const { body } = await createEvent('admin')

    const res = await put(body._id, { price: 700 })

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ price: 700, name: 'Rock Night', seats: 100 })
  })
})
