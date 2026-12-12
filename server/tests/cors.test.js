import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('CORS', () => {
  it('allows the frontend to call the API', async () => {
    const res = await request(app)
      .options('/api/events')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'GET')

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })
})