import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('GET /api/events', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/events')

    expect(res.status).toBe(401)
  })
})