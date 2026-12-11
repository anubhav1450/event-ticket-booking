import { Router } from 'express'
import Event from '../models/event.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import Booking from '../models/booking.js'

const router = Router()
router.use(requireAuth)

const upcoming = () => ({ date: { $gt: new Date() } })

// Treats user input as plain text inside a regular expression
const contains = (text) => new RegExp(String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')

router.get('/', async (req, res) => {
  res.json(await Event.find(upcoming()).sort({ date: 1 }))
})

router.get('/search', async (req, res) => {
  const { name, venue, category, from, to, minPrice, maxPrice } = req.query
  const filters = [upcoming()]

  if (name) filters.push({ name: contains(name) })
  if (venue) filters.push({ venue: contains(venue) })
  if (category) filters.push({ category: contains(category) })
  if (from) filters.push({ date: { $gte: from } })
  if (to) filters.push({ date: { $lte: to } })
  if (minPrice) filters.push({ price: { $gte: minPrice } })
  if (maxPrice) filters.push({ price: { $lte: maxPrice } })

  res.json(await Event.find({ $and: filters }).sort({ date: 1 }))
})

router.put('/:id', requireAdmin, async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!event) return res.status(404).json({ message: 'Event not found' })
  res.json(event)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id)
  if (!event) return res.status(404).json({ message: 'Event not found' })
  res.status(204).end()
})

router.post('/', requireAdmin, async (req, res) => {
  const event = await Event.create(req.body)
  res.status(201).json(event)
})
router.post('/:id/book', async (req, res) => {
  const { tickets } = req.body
  if (!Number.isInteger(tickets) || tickets < 1) {
    return res.status(400).json({ message: 'Tickets must be a whole number of at least 1' })
  }

  // Check and reduce seats in one step, so two people cannot take the same seat
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, ...upcoming(), seats: { $gte: tickets } },
    { $inc: { seats: -tickets } },
  )
  if (!event) {
    return res.status(400).json({ message: 'Not enough seats, or the event has already started' })
  }

  const booking = await Booking.create({
    user: req.user.id,
    event: event._id,
    tickets,
    totalPrice: event.price * tickets,
  })
  res.status(201).json(booking)
})
router.post('/:id/add-seats', requireAdmin, async (req, res) => {
  const { seats } = req.body
  if (!Number.isInteger(seats) || seats < 1) {
    return res.status(400).json({ message: 'Seats must be a whole number of at least 1' })
  }

  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { $inc: { seats } },
    { returnDocument: 'after' },
  )
  if (!event) return res.status(404).json({ message: 'Event not found' })
  res.json(event)
})
export default router