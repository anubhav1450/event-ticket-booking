import Event from '../models/event.js'
import { HttpError } from '../utils/httpError.js'

// Only events that have not started yet
export const upcoming = () => ({ date: { $gt: new Date() } })

// Treats user input as plain text inside a regular expression
const contains = (text) => new RegExp(String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')

// One page of events, earliest first. The _id sort keeps events with the same date in a steady order,
// so no event is shown twice or skipped when paging.
async function findPage(filter, { page, limit }) {
  const [events, total] = await Promise.all([
    Event.find(filter).sort({ date: 1, _id: 1 }).skip((page - 1) * limit).limit(limit),
    Event.countDocuments(filter),
  ])
  return { events, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }
}

export function listUpcomingEvents(paging) {
  return findPage(upcoming(), paging)
}

export function searchEvents({ name, venue, category, from, to, minPrice, maxPrice }, paging) {
  const filters = [upcoming()]

  if (name) filters.push({ name: contains(name) })
  if (venue) filters.push({ venue: contains(venue) })
  if (category) filters.push({ category: contains(category) })
  if (from) filters.push({ date: { $gte: from } })
  if (to) filters.push({ date: { $lte: to } })
  if (minPrice) filters.push({ price: { $gte: minPrice } })
  if (maxPrice) filters.push({ price: { $lte: maxPrice } })

  return findPage({ $and: filters }, paging)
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
  // seats was already checked by the route (see validation/eventSchemas.js)
  const event = await Event.findByIdAndUpdate(id, { $inc: { seats } }, { returnDocument: 'after' })
  if (!event) throw new HttpError(404, 'Event not found')
  return event
}
