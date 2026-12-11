import { registerUser, loginUser } from '../services/authService.js'

export async function register(req, res) {
  await registerUser(req.body)
  res.status(201).json({ message: 'success' })
}

export async function login(req, res) {
  const token = await loginUser(req.body)
  res.json({ token })
}
