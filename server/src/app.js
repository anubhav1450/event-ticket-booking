import express from 'express'
import bcrypt from 'bcryptjs'
import User from './models/user.js'
import jwt from 'jsonwebtoken'
import eventRoutes from './routes/event.js'
import bookingRoutes from './routes/booking.js'
const app = express();

app.use(express.json());
app.use('/api/events', eventRoutes)
app.use('/api/bookings', bookingRoutes)
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!email) {
    return res.status(400).json({ message: 'Email is required' })
  }
  if(!password){
    return res.status(400).json({message:'passwor is requied'})
  }

  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'Email is already registered' })
  }

  // Never store the plain password
  const hashedPassword = await bcrypt.hash(password, 10)
  await User.create({ name, email, password: hashedPassword })

  res.status(201).json({ message: 'success' })
})
app.post('/api/auth/login', async (req, res) => {
  const { email, password = '' } = req.body
  const user = await User.findOne({ email })

  // Same message for both cases, so nobody can guess which emails exist
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  })

  res.json({ token })
})
// Turns database errors into clear responses
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Event code already exists' })
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message })
  }
  console.error(err)
  res.status(500).json({ message: 'Something went wrong' })
})
export default app;