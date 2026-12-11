import Booking from '../models/booking.js'
import Event from '../models/event.js'
import { HttpError } from '../utils/httpError.js'
import { upcoming } from './eventService.js'

export async function bookTickets(userId, eventId, tickets) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new HttpError(400, 'Tickets must be a whole number of at least 1')
  }

  // Check and reduce seats in one step, so two people cannot take the same seat
  const event = await Event.findOneAndUpdate(
    { _id: eventId, ...upcoming(), seats: { $gte: tickets } },
    { $inc: { seats: -tickets } },
  )
  if (!event) {
    throw new HttpError(400, 'Not enough seats, or the event has already started')
  }

  return Booking.create({
    user: userId,
    event: event._id,
    tickets,
    totalPrice: event.price * tickets,
  })
}

export function listBookingsOfUser(userId) {
  return Booking.find({ user: userId }).populate('event').sort({ createdAt: -1 })
}

export async function cancelBooking(userId, bookingId) {
  const booking = await Booking.findById(bookingId).populate('event')
  if (!booking) throw new HttpError(404, 'Booking not found')
  if (!booking.user.equals(userId)) throw new HttpError(403, 'This is not your booking')
  if (booking.event && booking.event.date <= new Date()) {
    throw new HttpError(400, 'The event has already started')
  }

  // Cancel only if still confirmed, so seats are returned just once
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { status: 'cancelled' },
    { returnDocument: 'after' },
  )
  if (!cancelled) throw new HttpError(400, 'Booking is already cancelled')

  await Event.findByIdAndUpdate(booking.event?._id, { $inc: { seats: booking.tickets } })
  return cancelled
}
