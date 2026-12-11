import Event from '../models/event.js'
import { HttpError } from '../utils/httpError.js'

// Only events that have not started yet
export const upcoming = () => ({ date: { $gt: new Date() } })

// Treats user input as plain text inside a regular expression
const contains = (text) => new RegExp(String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')

export function listUpcomingEvents() {
  return Event.find(upcoming()).sort({ date: 1 })
}

export function searchEvents({ name, venue, category, from, to, minPrice, maxPrice }) {
  const filters = [upcoming()]

  if (name) filters.push({ name: contains(name) })
  if (venue) filters.push({ venue: contains(venue) })
  if (category) filters.push({ category: contains(category) })
  if (from) filters.push({ date: { $gte: from } })
  if (to) filters.push({ date: { $lte: to } })
  if (minPrice) filters.push({ price: { $gte: minPrice } })
  if (maxPrice) filters.push({ price: { $lte: maxPrice } })

  return Event.find({ $and: filters }).sort({ date: 1 })
}

export function createEvent(details) {
  return Event.create(details)
}

export async function updateEvent(id, details) {
  const event = await Event.findByIdAndUpdate(id, details, {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!event) throw new HttpError(404, 'Event not found')
  return event
}

export async function deleteEvent(id) {
  const event = await Event.findByIdAndDelete(id)
  if (!event) throw new HttpError(404, 'Event not found')
}

export async function addSeats(id, seats) {
  if (!Number.isInteger(seats) || seats < 1) {
    throw new HttpError(400, 'Seats must be a whole number of at least 1')
  }

  const event = await Event.findByIdAndUpdate(id, { $inc: { seats } }, { returnDocument: 'after' })
  if (!event) throw new HttpError(404, 'Event not found')
  return event
}
