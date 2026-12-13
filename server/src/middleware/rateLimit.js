import { rateLimit } from 'express-rate-limit'

// Stops one visitor from trying passwords or creating accounts over and over.
// Counts are kept in memory, so they start again when the server restarts.
// onlyFailures: successful requests are not counted (used for login, so people who type the
// right password are never blocked, only repeated wrong guesses)
export function authLimiter({ max, windowMs = 15 * 60 * 1000, onlyFailures = false }) {
  return rateLimit({
    windowMs,
    limit: max,
    skipSuccessfulRequests: onlyFailures,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ message: 'Too many attempts, please try again later' }),
  })
}
