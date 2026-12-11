import 'dotenv/config'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import Event from '../src/models/event.js'

const testUri = process.env.MONGO_URI.replace('/ticketing?', '/ticketing_test?')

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
})