import bcrypt from 'bcryptjs'
import User from '../models/user.js'
import { HttpError } from '../utils/httpError.js'
import { signToken } from '../utils/token.js'
async function saveUser({ name, email, password, role }) {

  const hashedPassword = await bcrypt.hash(password, 10)
  return User.create({ name, email, password: hashedPassword, role })
}
// Never store the plain password
export async function registerUser({ name, email, password }) {
  if (!email) throw new HttpError(400, 'Email is required')
  if (!password) throw new HttpError(400, 'Password is required')

  if (await User.findOne({ email })) {
    throw new HttpError(409, 'Email is already registered')
  }
// Saves a user with a hashed password and the given role
  await saveUser({ name, email, password, role: 'user' })
}
export function createAdminUser(details) {
  return saveUser({ ...details, role: 'admin' })
}
export async function loginUser({ email, password = '' }) {
  const user = await User.findOne({ email })

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Invalid email or password')
  }

  return signToken(user)
}
