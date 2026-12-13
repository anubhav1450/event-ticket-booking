import 'dotenv/config'
import mongoose from 'mongoose'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { getTestUri } from './helpers/testDb.js'
import User from '../src/models/user.js'
import { createAdminUser } from '../src/services/authService.js'

const testUri = getTestUri(process.env.MONGO_URI)

beforeAll(() => mongoose.connect(testUri))
beforeEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({})
})
afterAll(() => mongoose.disconnect())

describe('admin accounts', () => {
  it('creates an admin who can log in', async () => {
    await createAdminUser({ name: 'Admin', email: 'admin@example.com', password: 'secret123' })

    const user = await User.findOne({ email: 'admin@example.com' })
    expect(user.role).toBe('admin')
    expect(user.password).not.toBe('secret123')

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'secret123' })
    expect(res.status).toBe(200)
  })

  it('ignores a role sent during registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Sneaky', email: 'sneaky@example.com', password: 'secret123', role: 'admin' })

    const user = await User.findOne({ email: 'sneaky@example.com' })
    expect(user.role).toBe('user')
  })
})