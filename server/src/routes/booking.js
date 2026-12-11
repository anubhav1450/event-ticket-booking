import { Router } from 'express'
import Booking from '../models/booking.js'
import Event from '../models/event.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/me', async (req, res) => {
  res.json(await Booking.find({ user: req.user.id }).populate('event').sort({ createdAt: -1 }))
})

router.post('/:id/cancel', async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('event')
  if (!booking) return res.status(404).json({ message: 'Booking not found' })
  if (!booking.user.equals(req.user.id)) {
    return res.status(403).json({ message: 'This is not your booking' })
  }
  if (booking.event && booking.event.date <= new Date()) {
    return res.status(400).json({ message: 'The event has already started' })
  }

  // Cancel only if still confirmed, so seats are returned just once
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { status: 'cancelled' },
    { returnDocument: 'after' },
  )
  if (!cancelled) return res.status(400).json({ message: 'Booking is already cancelled' })

  await Event.findByIdAndUpdate(booking.event?._id, { $inc: { seats: booking.tickets } })
  res.json(cancelled)
})

export default router