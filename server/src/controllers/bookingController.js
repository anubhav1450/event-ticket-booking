import { listBookingsOfUser, cancelBooking } from '../services/bookingService.js'

export async function listMine(req, res) {
  res.json(await listBookingsOfUser(req.user.id))
}

export async function cancel(req, res) {
  res.json(await cancelBooking(req.user.id, req.params.id))
}
