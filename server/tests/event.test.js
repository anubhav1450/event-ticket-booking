import 'dotenv/config'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

const testUri = process.env.MONGO_URI.replace('/ticketing?', '/ticketing_test?')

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