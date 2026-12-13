import jwt from 'jsonwebtoken'

// Allows the request only if it carries a valid token
export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Please log in to continue' })
  }
}

// Use after requireAuth
export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only admins can do this' })
  }
  next()
}

// Use after requireAuth. Admins run events, they do not book tickets
export function requireUser(req, res, next) {
  if (req.user.role === 'admin') {
    return res.status(403).json({ message: 'Admins cannot book tickets' })
  }
  next()
}
