import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app, { createApp } from '../src/app.js'

describe('GET /api/health', () => {
  it('answers ok without a login', async () => {
    const res = await request(app).get('/api/health')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('is not blocked by the login and register rate limit', async () => {
    const limited = createApp({ authMax: 1 })

    for (let i = 0; i < 3; i++) expect((await request(limited).get('/api/health')).status).toBe(200)
  })
})
