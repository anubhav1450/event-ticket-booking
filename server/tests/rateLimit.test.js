import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'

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

  it('limits register too, and shares the count with login', async () => {
    const app = createApp({ authMax: 2 })

    await login(app)
    await request(app).post('/api/auth/register').send({})
    const res = await request(app).post('/api/auth/register').send({})

    expect(res.status).toBe(429)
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

  it('gives every app its own counter', async () => {
    const first = createApp({ authMax: 1 })
    await login(first)
    expect((await login(first)).status).toBe(429)

    expect((await login(createApp({ authMax: 1 }))).status).toBe(400)
  })
})
