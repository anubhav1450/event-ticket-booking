import bcrypt from 'bcryptjs'
import User from '../models/user.js'
import { HttpError } from '../utils/httpError.js'
import { signToken } from '../utils/token.js'

export async function registerUser({ name, email, password }) {
  if (!email) throw new HttpError(400, 'Email is required')
  if (!password) throw new HttpError(400, 'Password is required')

  if (await User.findOne({ email })) {
    throw new HttpError(409, 'Email is already registered')
  }

  // Never store the plain password
  const hashedPassword = await bcrypt.hash(password, 10)
  await User.create({ name, email, password: hashedPassword })
}

export async function loginUser({ email, password = '' }) {
  const user = await User.findOne({ email })

  // Same message for both cases, so nobody can guess which emails exist
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Invalid email or password')
  }

  return signToken(user)
}
