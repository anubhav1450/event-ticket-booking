import { describe, it, expect } from 'vitest'
import { getRole, getToken } from '../api.js'
import { loginAs, mockApi } from './helpers.jsx'
import { api } from '../api.js'

describe('test helpers', () => {
  it('loginAs stores a token the app reads the role from', () => {
    expect(getToken()).toBeNull()
    loginAs('admin')
    expect(getRole()).toBe('admin')
  })

  it('mockApi answers api() calls and turns error statuses into errors', async () => {
    mockApi((path) => (path === '/ok' ? { body: { hi: 1 } } : { status: 400, body: { message: 'Nope' } }))

    expect(await api('/ok')).toEqual({ hi: 1 })
    await expect(api('/bad')).rejects.toThrow('Nope')
  })
})
