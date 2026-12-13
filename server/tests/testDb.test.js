import { describe, it, expect } from 'vitest'
import { getTestUri } from './helpers/testDb.js'

describe('test database guard', () => {
  it('points the URI at the ticketing_test database', () => {
    const uri = 'mongodb+srv://user:pw@cluster.mongodb.net/ticketing?retryWrites=true'

    expect(getTestUri(uri)).toBe(
      'mongodb+srv://user:pw@cluster.mongodb.net/ticketing_test?retryWrites=true'
    )
  })

  it('works when the URI has no query string', () => {
    expect(getTestUri('mongodb://localhost:27017/ticketing')).toBe(
      'mongodb://localhost:27017/ticketing_test'
    )
  })

  it('refuses a URI that does not use the ticketing database', () => {
    expect(() => getTestUri('mongodb://localhost:27017/shop?a=b')).toThrow(/ticketing/)
  })

  it('refuses a missing URI', () => {
    expect(() => getTestUri(undefined)).toThrow(/MONGO_URI/)
  })
})
