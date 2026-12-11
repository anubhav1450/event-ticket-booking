import express from 'express'
import bcrypt from 'bcryptjs'
import User from './models/user.js'
const app = express();

app.use(express.json());
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!email) {
    return res.status(400).json({ message: 'Email is required' })
  }

  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'Email is already registered' })
  }

  // Never store the plain password
  const hashedPassword = await bcrypt.hash(password, 10)
  await User.create({ name, email, password: hashedPassword })

  res.status(201).json({ message: 'success' })
})


export default app;