import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, getToken } from '../api.js'
import EventBanner from '../components/EventBanner.jsx'
import ListSkeleton from '../components/ListSkeleton.jsx'
import Message from '../components/Message.jsx'
import { btnDanger, btnPrimary, btnSecondary, card, cardHover, listItemIn, stagger } from '../ui.js'

const badge = {
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loaded, setLoaded] = useState(false) // false until the first answer arrives
  const [message, setMessage] = useState(null) // { type: 'error' | 'success', text }
  const [loadFailed, setLoadFailed] = useState(false) // the last load did not work

  async function loadBookings() {
    try {
      setBookings(await api('/api/bookings/me'))
      setLoadFailed(false)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
      setLoadFailed(true)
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
    <>
      <section className="bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-600">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
          <h1 className="animate-fade-in-up text-3xl font-extrabold tracking-tight text-white motion-reduce:animate-none sm:text-4xl">My bookings</h1>
          <p className="mt-1 text-indigo-100">Your tickets. You can cancel until the event starts.</p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-4xl px-4 py-8">

      {message && <Message key={message.text} type={message.type}>{message.text}</Message>}

      {!loaded && <ListSkeleton count={3} />}

      {loadFailed && (
        <button
          type="button"
          className={`${btnSecondary} mb-4`}
          onClick={() => {
            setMessage(null)
            loadBookings()
          }}
        >
          Try again
        </button>
      )}

      {loaded && !loadFailed && bookings.length === 0 && (
        <div className={`${card} animate-fade-in p-12 text-center motion-reduce:animate-none`}>
          <div aria-hidden="true" className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-indigo-50 text-indigo-600">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3v3Z" />
              <path d="M13 6v12" strokeDasharray="2 2" />
            </svg>
          </div>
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
              className={`${card} ${cardHover} ${listItemIn} flex overflow-hidden`}
            >
              <EventBanner
                seed={event ? event.name : 'removed'}
                className={`w-3 shrink-0 sm:w-24 ${booking.status === 'confirmed' ? '' : 'grayscale'}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute inset-0 m-auto hidden h-9 w-9 text-white sm:block" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                  <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3v3Z" />
                  <path d="M13 6v12" strokeDasharray="2 2" />
                </svg>
              </EventBanner>
              <div className="flex min-w-0 flex-1 flex-col gap-4 border-l-2 border-dashed border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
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
              </div>
            </li>
          )
        })}
      </ul>
      </main>
    </>
  )
}
