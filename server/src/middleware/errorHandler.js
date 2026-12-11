import { HttpError } from '../utils/httpError.js'

// Turns errors into clear responses
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message })
  if (err.code === 11000) return res.status(409).json({ message: 'Event code already exists' })
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message })
  }

  console.error(err)
  res.status(500).json({ message: 'Something went wrong' })
}
