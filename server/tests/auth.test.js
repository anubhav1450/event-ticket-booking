import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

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
})