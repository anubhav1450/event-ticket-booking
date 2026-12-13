import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // The test files register and log in many times from one address.
    // rateLimit.test.js builds its own app with a small limit.
    env: { AUTH_RATE_LIMIT_MAX: '1000' },
  },
})
