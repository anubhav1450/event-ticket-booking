import 'dotenv/config'
import mongoose from 'mongoose'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { getTestUri } from './helpers/testDb.js'

// Only the test about successful logins needs the database
beforeAll(() => mongoose.connect(getTestUri(process.env.MONGO_URI)))
beforeEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({})
})
afterAll(() => mongoose.disconnect())

// Empty bodies are rejected by validation (400) before the database is used,
// but they still count towards the limit, so these tests need no database.
const login = (app, ip) => {
  const req = request(app).post('/api/auth/login').send({})
  return ip ? req.set('X-Forwarded-For', ip) : req
}

describe('rate limit on login and register', () => {
  it('blocks the request after the limit with a 429 and a clear message', async () => {
    const app = createApp({ authMax: 3 })

    for (let i = 0; i < 3; i++) expect((await login(app)).status).toBe(400)
    const res = await login(app)

    expect(res.status).toBe(429)
    expect(res.body.message).toBe('Too many attempts, please try again later')
    expect(res.headers['retry-after']).toBeDefined()
  })

  it('limits register too, with its own count separate from login', async () => {
    const app = createApp({ authMax: 2 })
    const register = () => request(app).post('/api/auth/register').send({})

    await login(app)
    await login(app)
    expect((await login(app)).status).toBe(429)

    expect((await register()).status).toBe(400) // login being blocked does not block register
    expect((await register()).status).toBe(400)
    expect((await register()).status).toBe(429)
  })

  it('does not count successful logins', async () => {
    const app = createApp({ authMax: 2 })
    const user = { name: 'Test User', email: 'ok@example.com', password: 'secret123' }
    await request(app).post('/api/auth/register').send(user)

    for (let i = 0; i < 4; i++) {
      const res = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password })
      expect(res.status).toBe(200)
    }
    // wrong passwords still count
    const wrong = () => request(app).post('/api/auth/login').send({ email: user.email, password: 'nope-nope' })
    expect((await wrong()).status).toBe(401)
    expect((await wrong()).status).toBe(401)
    expect((await wrong()).status).toBe(429)
  })

  it('does not limit other routes', async () => {
    const app = createApp({ authMax: 1 })
    await login(app)
    expect((await login(app)).status).toBe(429)

    expect((await request(app).get('/api/events')).status).toBe(401)
  })

  it('counts each visitor separately behind a proxy (trust proxy)', async () => {
    const app = createApp({ authMax: 1 })

    expect((await login(app, '1.1.1.1')).status).toBe(400)
    expect((await login(app, '2.2.2.2')).status).toBe(400)
    expect((await login(app, '1.1.1.1')).status).toBe(429)
  })

  it('behind two proxies (Cloudflare and Render) counts the visitor, not the edge address', async () => {
    const app = createApp({ authMax: 1 })
    const edge = '172.70.0.1'

    // two different visitors that arrive through the same edge address
    expect((await login(app, `1.1.1.1, ${edge}`)).status).toBe(400)
    expect((await login(app, `2.2.2.2, ${edge}`)).status).toBe(400)
    // the same visitor again is blocked, even through another edge address
    expect((await login(app, '1.1.1.1, 172.71.0.9')).status).toBe(429)
    // a made-up address added by the visitor at the front does not give a new count
    expect((await login(app, `9.9.9.9, 1.1.1.1, ${edge}`)).status).toBe(429)
  })

  it('gives every app its own counter', async () => {
    const first = createApp({ authMax: 1 })
    await login(first)
    expect((await login(first)).status).toBe(429)

    expect((await login(createApp({ authMax: 1 }))).status).toBe(400)
  })
})
