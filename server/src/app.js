import express from 'express'
import authRoutes from './routes/auth.js'
import eventRoutes from './routes/events.js'
import bookingRoutes from './routes/bookings.js'
import cors from 'cors'
import helmet from 'helmet'
import { errorHandler } from './middleware/errorHandler.js'
import { authLimiter } from './middleware/rateLimit.js'

// authMax: how many failed logins, and how many registrations, one visitor may make in 15 minutes
export function createApp({ authMax = Number(process.env.AUTH_RATE_LIMIT_MAX) || 10 } = {}) {
  const app = express()

  // Render puts a proxy in front of the server. Trust that one proxy, so the limiter
  // sees the real visitor address instead of counting everybody as the proxy.
  app.set('trust proxy', 1)

  // The frontend is on another origin, so its browser must be allowed to read our answers
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
  app.use(express.json())

  // No login needed: used to check the server is up (and to keep the free Render plan awake)
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

  // Login and register each get their own counter, so one cannot use up the other's attempts
  app.use('/api/auth/login', authLimiter({ max: authMax, onlyFailures: true }))
  app.use('/api/auth/register', authLimiter({ max: authMax }))
  app.use('/api/auth', authRoutes)
  app.use('/api/events', eventRoutes)
  app.use('/api/bookings', bookingRoutes)

  app.use(errorHandler)

  return app
}

export default createApp()
