import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, getToken } from '../api.js'
import ListSkeleton from '../components/ListSkeleton.jsx'
import Message from '../components/Message.jsx'
import { btnDanger, btnPrimary, card, cardHover, listItemIn, stagger } from '../ui.js'

const badge = {
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loaded, setLoaded] = useState(false) // false until the first answer arrives
  const [message, setMessage] = useState(null) // { type: 'error' | 'success', text }

  async function loadBookings() {
    try {
      setBookings(await api('/api/bookings/me'))
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
    setLoaded(true)
  }

  useEffect(() => {
    loadBookings()
  }, [])

  async function cancel(id) {
    try {
      await api(`/api/bookings/${id}/cancel`, { method: 'POST' })
      await loadBookings() // refresh the list first, so the status is already updated
      setMessage({ type: 'success', text: 'Booking cancelled' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  if (!getToken()) return <Navigate to="/login" />

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">My bookings</h1>
      <p className="mt-1 mb-6 text-slate-600">Your tickets. You can cancel until the event starts.</p>

      {message && <Message key={message.text} type={message.type}>{message.text}</Message>}

      {!loaded && <ListSkeleton count={3} />}

      {loaded && bookings.length === 0 && (
        <div className={`${card} animate-fade-in p-10 text-center motion-reduce:animate-none`}>
          <p className="text-lg font-semibold text-slate-900">You have no bookings yet.</p>
          <p className="mt-1 mb-5 text-sm text-slate-600">Find an event you like and book your first tickets.</p>
          <Link to="/events" className={btnPrimary}>Browse events</Link>
        </div>
      )}

      <ul className="flex flex-col gap-4">
        {bookings.map((booking, index) => {
          // The event can be missing if an admin deleted it
          const event = booking.event
          const canCancel = booking.status === 'confirmed' && event && new Date(event.date) > new Date()

          return (
            <li
              key={booking._id}
              style={stagger(index)}
              className={`${card} ${cardHover} ${listItemIn} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-semibold text-slate-900">{event ? event.name : 'Event removed'}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badge[booking.status] ?? 'bg-slate-100 text-slate-700'}`}>
                    {booking.status}
                  </span>
                </div>
                <p className="mt-1 font-medium text-slate-900">{booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · ₹{booking.totalPrice}</p>
                {event && <p className="text-sm text-slate-600">Event on {new Date(event.date).toLocaleString()}</p>}
                <p className="text-sm text-slate-600">Booked on {new Date(booking.createdAt).toLocaleString()}</p>
              </div>
              {canCancel && (
                <button onClick={() => cancel(booking._id)} className={btnDanger}>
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
