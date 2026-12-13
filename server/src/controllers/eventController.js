import * as eventService from '../services/eventService.js'
import { bookTickets } from '../services/bookingService.js'
import { parsePagination } from '../validation/pagination.js'

export async function list(req, res) {
  res.json(await eventService.listUpcomingEvents(parsePagination(req.query)))
}

export async function search(req, res) {
  res.json(await eventService.searchEvents(req.query, parsePagination(req.query)))
}

export async function create(req, res) {
  res.status(201).json(await eventService.createEvent(req.body))
}

export async function update(req, res) {
  res.json(await eventService.updateEvent(req.params.id, req.body))
}

export async function remove(req, res) {
  await eventService.deleteEvent(req.params.id)
  res.status(204).end()
}

export async function addSeats(req, res) {
  res.json(await eventService.addSeats(req.params.id, req.body.seats))
}

export async function book(req, res) {
  const booking = await bookTickets(req.user.id, req.params.id, req.body.tickets)
  res.status(201).json(booking)
}
