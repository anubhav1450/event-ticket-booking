import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, getRole, getToken } from '../api.js'
import ListSkeleton from '../components/ListSkeleton.jsx'
import Message from '../components/Message.jsx'
import Pagination from '../components/Pagination.jsx'
import { btnPrimary, btnSecondary, card, cardHover, input, inputBase, label, listItemIn, stagger } from '../ui.js'

const emptyFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

// The filter boxes: [field, label, extra input props]. On a phone the three text boxes
// use the full width, and the price and date boxes sit in pairs, so the list starts sooner.
const wide = 'col-span-2 sm:col-span-1'
const filterFields = [
  ['name', 'Name', { placeholder: 'Name' }, wide],
  ['venue', 'Venue', { placeholder: 'Venue' }, wide],
  ['category', 'Category', { placeholder: 'Category' }, wide],
  ['minPrice', 'Min price', { type: 'number', placeholder: 'Min price' }],
  ['maxPrice', 'Max price', { type: 'number', placeholder: 'Max price' }],
  ['from', 'From date', { type: 'date' }],
  ['to', 'To date', { type: 'date' }],
]

export default function Events() {
  const [events, setEvents] = useState([])
  const [loaded, setLoaded] = useState(false) // false until the first answer arrives
  const [filters, setFilters] = useState(emptyFilters) // what is typed in the boxes
  const [applied, setApplied] = useState(emptyFilters) // the search the list on screen is showing
  const [tickets, setTickets] = useState({}) // tickets chosen for each event
  const [message, setMessage] = useState(null) // { type: 'error' | 'success', text }
  const [paging, setPaging] = useState({ page: 1, totalPages: 1 })
  const isAdmin = getRole() === 'admin' // admins manage events, they do not book

  // Asks the backend for one page of events, using only the filters that are filled in
  // Paging and reloads use the applied search, so typing in the boxes without pressing Search changes nothing
  async function loadEvents(currentFilters = filters, page = 1) {
    setApplied(currentFilters)
    const filled = Object.entries(currentFilters).filter(([, value]) => value)
    const query = new URLSearchParams([...filled, ['page', page]]).toString()
    try {
      const data = await api(`/api/events/search?${query}`)
      setEvents(data.events)
      setPaging({ page: data.page, totalPages: data.totalPages })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
    setLoaded(true)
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
      setMessage({ type: 'success', text: `Booked ${event.name}` })
      loadEvents(applied, paging.page) // stay on the same page and search
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  function clearFilters() {
    setFilters(emptyFilters)
    loadEvents(emptyFilters)
  }

  const change = (field) => (e) => setFilters({ ...filters, [field]: e.target.value })

  if (!getToken()) return <Navigate to="/login" />

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">Upcoming events</h1>
      <p className="mt-1 mb-6 text-slate-600">Pick an event and grab your seats.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          loadEvents()
        }}
        className={`${card} mb-6 grid grid-cols-2 gap-x-3 gap-y-4 p-4 lg:grid-cols-4`}
      >
        {filterFields.map(([field, text, props, span]) => (
          <div key={field} className={span}>
            <label htmlFor={`filter-${field}`} className={label}>{text}</label>
            <input id={`filter-${field}`} className={input} value={filters[field]} onChange={change(field)} {...props} />
          </div>
        ))}
        <div className="col-span-2 flex items-end gap-2 sm:col-span-1">
          <button className={`${btnPrimary} flex-1`}>Search</button>
          <button type="button" onClick={clearFilters} className={btnSecondary}>Clear</button>
        </div>
      </form>

      {message && <Message key={message.text} type={message.type}>{message.text}</Message>}

      {!loaded && <ListSkeleton />}

      {loaded && events.length === 0 && (
        <div className={`${card} animate-fade-in p-10 text-center motion-reduce:animate-none`}>
          <p className="text-lg font-semibold text-slate-900">No upcoming events found.</p>
          <p className="mt-1 text-sm text-slate-600">Try changing or clearing your filters.</p>
        </div>
      )}

      <ul className="flex flex-col gap-4">
        {events.map((event, index) => {
          const started = new Date(event.date) <= new Date()
          const soldOut = event.seats === 0
          const date = new Date(event.date)

          return (
            <li
              key={event._id}
              style={stagger(index)}
              className={`${card} ${cardHover} ${listItemIn} flex flex-col gap-4 p-4 sm:flex-row sm:items-center`}
            >
              <div className="flex min-w-0 flex-1 gap-4">
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-indigo-50 text-indigo-700" aria-hidden="true">
                <span className="text-xs font-semibold uppercase tracking-wide">{date.toLocaleString('en', { month: 'short' })}</span>
                <span className="text-2xl font-bold leading-tight">{date.getDate()}</span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold leading-snug text-slate-900">{event.name} <span className="text-sm font-normal text-slate-600">({event.eventCode})</span></p>
                <p className="text-sm text-slate-600">{event.venue} · {event.category}</p>
                <p className="text-sm text-slate-600">{new Date(event.date).toLocaleString()}</p>
                <p className="mt-1 font-medium text-slate-900">
                  ₹{event.price} · {soldOut
                    ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Sold out</span>
                    : event.seats <= 5
                      ? <span className="font-semibold text-amber-700">{`${event.seats} seats left`}</span>
                      : `${event.seats} seats left`}
                </p>
                {started && <span className="mt-1 inline-block animate-pop-in rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 motion-reduce:animate-none">Already started</span>}
              </div>
              </div>

              {!isAdmin && (
                <div className="flex items-center gap-2">
                  <input
                    className={`${inputBase} w-20`}
                    type="number"
                    min="1"
                    defaultValue="1"
                    aria-label={`Tickets for ${event.name}`}
                    onChange={(e) => setTickets({ ...tickets, [event._id]: e.target.value })}
                  />
                  <button disabled={soldOut || started} onClick={() => book(event)} className={`${btnPrimary} flex-1 sm:flex-none`}>
                    Book
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Pagination page={paging.page} totalPages={paging.totalPages} onChange={(page) => loadEvents(applied, page)} />
    </main>
  )
}
