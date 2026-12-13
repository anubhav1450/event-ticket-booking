import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('security headers', () => {
  it('adds helmet headers and hides that the server runs Express', async () => {
    const res = await request(app).get('/api/events')

    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })

  it('lets the frontend read API answers from another origin', async () => {
    const res = await request(app).get('/api/events').set('Origin', 'http://localhost:5173')

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin')
  })
})
