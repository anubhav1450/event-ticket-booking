import jwt from 'jsonwebtoken'

// Creates the login token for a user
export function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  })
}
