import { rateLimit } from 'express-rate-limit'

// Stops one visitor from trying passwords or creating accounts over and over.
// Counts are kept in memory, so they start again when the server restarts.
export function authLimiter({ max, windowMs = 15 * 60 * 1000 }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ message: 'Too many attempts, please try again later' }),
  })
}
