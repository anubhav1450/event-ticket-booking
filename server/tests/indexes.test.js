import 'dotenv/config'
import mongoose from 'mongoose'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import Event from '../src/models/event.js'
import Booking from '../src/models/booking.js'
import { getTestUri } from './helpers/testDb.js'

beforeAll(async () => {
  await mongoose.connect(getTestUri(process.env.MONGO_URI))
  // Make the test database match the schema exactly (also removes indexes the schema no longer has)
  await Promise.all([Event.syncIndexes(), Booking.syncIndexes()])
})
afterAll(() => mongoose.disconnect())

// Every index as text, like "user:1,createdAt:-1"
const indexesOf = async (Model) =>
  (await Model.collection.indexes()).map((index) =>
    Object.entries(index.key).map(([field, direction]) => `${field}:${direction}`).join(','))

describe('database indexes', () => {
  it('events can be found and sorted by date, category, venue and name', async () => {
    const indexes = await indexesOf(Event)

    expect(indexes).toEqual(expect.arrayContaining(['date:1', 'category:1', 'venue:1', 'name:1']))
  })

  it('the event code stays unique', async () => {
    const indexes = await Event.collection.indexes()

    expect(indexes.find((index) => index.key.eventCode)?.unique).toBe(true)
  })

  it('bookings are found by user, newest first', async () => {
    const indexes = await indexesOf(Booking)

    expect(indexes).toContain('user:1,createdAt:-1')
  })
})
