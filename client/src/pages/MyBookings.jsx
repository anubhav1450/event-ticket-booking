import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, getToken } from '../api.js'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [message, setMessage] = useState('')

  async function loadBookings() {
    try {
      setBookings(await api('/api/bookings/me'))
    } catch (err) {
      setMessage(err.message)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  async function cancel(id) {
    try {
      await api(`/api/bookings/${id}/cancel`, { method: 'POST' })
      await loadBookings() // refresh the list first, so the status is already updated
      setMessage('Booking cancelled')
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (!getToken()) return <Navigate to="/login" />

  return (
    <main className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold">My bookings</h1>
      {message && <p className="mb-3 text-blue-700">{message}</p>}
      {bookings.length === 0 && <p>You have no bookings yet.</p>}

      <ul className="flex flex-col gap-3">
        {bookings.map((booking) => {
          // The event can be missing if an admin deleted it
          const event = booking.event
          const canCancel = booking.status === 'confirmed' && event && new Date(event.date) > new Date()

          return (
            <li key={booking._id} className="flex items-center justify-between border p-3">
              <div>
                <p className="font-bold">{event ? event.name : 'Event removed'}</p>
                <p>{booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · ₹{booking.totalPrice}</p>
                <p>Booked on {new Date(booking.createdAt).toLocaleString()}</p>
                <p className={booking.status === 'cancelled' ? 'text-red-600' : 'text-green-700'}>
                  {booking.status}
                </p>
              </div>
              {canCancel && (
                <button onClick={() => cancel(booking._id)} className="border px-3 py-2">
                  Cancel
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </main>
  )
}