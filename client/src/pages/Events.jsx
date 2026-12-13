import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, getRole, getToken } from '../api.js'
import Pagination from '../components/Pagination.jsx'

const emptyFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

export default function Events() {
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [tickets, setTickets] = useState({}) // tickets chosen for each event
  const [message, setMessage] = useState('')
  const [paging, setPaging] = useState({ page: 1, totalPages: 1 })
  const isAdmin = getRole() === 'admin' // admins manage events, they do not book

  // Asks the backend for one page of events, using only the filters that are filled in
  async function loadEvents(currentFilters = filters, page = 1) {
    const filled = Object.entries(currentFilters).filter(([, value]) => value)
    const query = new URLSearchParams([...filled, ['page', page]]).toString()
    try {
      const data = await api(`/api/events/search?${query}`)
      setEvents(data.events)
      setPaging({ page: data.page, totalPages: data.totalPages })
    } catch (err) {
      setMessage(err.message)
    }
  }

  // Runs once, when the page opens
  useEffect(() => {
    loadEvents()
  }, [])

  async function book(event) {
    try {
      await api(`/api/events/${event._id}/book`, {
        method: 'POST',
        body: { tickets: Number(tickets[event._id] || 1) },
      })
      setMessage(`Booked ${event.name}`)
      loadEvents(filters, paging.page) // stay on the same page
    } catch (err) {
      setMessage(err.message)
    }
  }

  function clearFilters() {
    setFilters(emptyFilters)
    loadEvents(emptyFilters)
  }

  const change = (field) => (e) => setFilters({ ...filters, [field]: e.target.value })

  if (!getToken()) return <Navigate to="/login" />

  return (
    <main className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Upcoming events</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          loadEvents()
        }}
        className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4"
      >
        <input className="border p-2" placeholder="Name" value={filters.name} onChange={change('name')} />
        <input className="border p-2" placeholder="Venue" value={filters.venue} onChange={change('venue')} />
        <input className="border p-2" placeholder="Category" value={filters.category} onChange={change('category')} />
        <input className="border p-2" type="number" placeholder="Min price" value={filters.minPrice} onChange={change('minPrice')} />
        <input className="border p-2" type="number" placeholder="Max price" value={filters.maxPrice} onChange={change('maxPrice')} />
        <input className="border p-2" type="date" value={filters.from} onChange={change('from')} />
        <input className="border p-2" type="date" value={filters.to} onChange={change('to')} />
        <div className="flex gap-2">
          <button className="flex-1 bg-slate-900 p-2 text-white">Search</button>
          <button type="button" onClick={clearFilters} className="border p-2">Clear</button>
        </div>
      </form>

      {message && <p className="mb-3 text-blue-700">{message}</p>}
      {events.length === 0 && <p>No upcoming events found.</p>}

      <ul className="flex flex-col gap-3">
        {events.map((event) => {
          const started = new Date(event.date) <= new Date()
          const soldOut = event.seats === 0

          return (
            <li key={event._id} className="flex items-center justify-between border p-3">
              <div>
                <p className="font-bold">{event.name} <span className="font-normal text-slate-500">({event.eventCode})</span></p>
                <p>{event.venue} · {event.category}</p>
                <p>{new Date(event.date).toLocaleString()}</p>
                <p>₹{event.price} · {soldOut ? 'Sold out' : `${event.seats} seats left`}</p>
              </div>
              {!isAdmin && (
                <div className="flex gap-2">
                  <input
                    className="w-16 border p-2"
                    type="number"
                    min="1"
                    defaultValue="1"
                    onChange={(e) => setTickets({ ...tickets, [event._id]: e.target.value })}
                  />
                  <button
                    disabled={soldOut || started}
                    onClick={() => book(event)}
                    className="bg-slate-900 px-3 text-white disabled:bg-slate-300"
                  >
                    Book
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Pagination page={paging.page} totalPages={paging.totalPages} onChange={(page) => loadEvents(filters, page)} />
    </main>
  )
}