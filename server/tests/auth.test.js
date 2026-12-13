import 'dotenv/config'
import mongoose from 'mongoose'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { getTestUri } from './helpers/testDb.js'

// Tests use a separate database so real data stays safe
const testUri = getTestUri(process.env.MONGO_URI)

beforeAll(() => mongoose.connect(testUri))
beforeEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) {
    await c.deleteMany({})
  }
})
afterAll(() => mongoose.disconnect())

describe('POST /api/auth/register', () => {
  it('creates a user and returns 201', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'secret123' })
    expect(res.status).toBe(201)
  })
    it('return 400 when email is missing', async()=>{
    const res = await request(app).post('/api/auth/register').send({ name: 'Test User', password: 'secret123'})
     expect(res.status).toBe(400)
})
  it('return 400 when password is missing', async()=>{
        const res = await request(app).post('/api/auth/register').send({name : 'Test User', email:'nopass@example.com'})
        expect(res.status).toBe(400);
    })
    it('return 400 when name is missing', async()=>{
        const res = await request(app).post('/api/auth/register').send({ email:'nopass@example.com', password:'secret123'})
        expect(res.status).toBe(400);
    })

    it('returns 409 when email is already registered', async () => {
  const user = { name: 'Test User', email: 'dup@example.com', password: 'secret123' }
  await request(app).post('/api/auth/register').send(user)

  const res = await request(app).post('/api/auth/register').send(user)

  expect(res.status).toBe(409)
})
})

describe('POST /api/auth/login', () => {
  const user = { name: 'Test User', email: 'login@example.com', password: 'secret123' }

  beforeEach(() => request(app).post('/api/auth/register').send(user))

  it('returns a token for correct email and password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password })

    expect(res.status).toBe(200)
    expect(res.body.token).toBeDefined()
  })

  it('returns 401 for a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' })

    expect(res.status).toBe(401)
  })
})
describe('input validation on register and login', () => {
  const good = { name: 'Test User', email: 'valid@example.com', password: 'secret' }
  const register = (body) => request(app).post('/api/auth/register').send(body)
  const login = (body) => request(app).post('/api/auth/login').send(body)

  it('accepts a password of exactly 6 characters', async () => {
    expect((await register(good)).status).toBe(201)
  })

  it('rejects a password shorter than 6 characters', async () => {
    const res = await register({ ...good, password: '12345' })

    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/at least 6/)
  })

  it('rejects an email that is not an email', async () => {
    expect((await register({ ...good, email: 'not-an-email' })).status).toBe(400)
  })

  it('rejects values that are not text', async () => {
    expect((await register({ ...good, email: { $ne: null } })).status).toBe(400)
    expect((await register({ ...good, name: { first: 'A' } })).status).toBe(400)
    expect((await register({ ...good, password: 123456 })).status).toBe(400)
  })

  it('still ignores a role sent during registration', async () => {
    expect((await register({ ...good, role: 'admin' })).status).toBe(201)
  })

  it('login rejects a Mongo operator in place of the email', async () => {
    await register(good)

    const res = await login({ email: { $ne: null }, password: 'secret' })

    expect(res.status).toBe(400)
  })

  it('login returns 400 when email or password is missing', async () => {
    expect((await login({ password: 'secret' })).status).toBe(400)
    expect((await login({ email: good.email })).status).toBe(400)
  })

  it('login keeps the same 401 for a wrong password', async () => {
    await register(good)

    expect((await login({ email: good.email, password: 'wrong-pass' })).status).toBe(401)
  })
})
