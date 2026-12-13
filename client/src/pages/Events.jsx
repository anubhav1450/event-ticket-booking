import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, getRole, getToken } from '../api.js'
import EventBanner from '../components/EventBanner.jsx'
import ListSkeleton from '../components/ListSkeleton.jsx'
import Message from '../components/Message.jsx'
import Pagination from '../components/Pagination.jsx'
import SeatsBar from '../components/SeatsBar.jsx'
import { btnPrimary, btnSecondary, card, cardHover, input, inputBase, label, listItemIn, stagger } from '../ui.js'

const emptyFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

// The filter boxes: [field, label, extra input props]. On a phone the name box uses the full
// width and the other boxes sit in pairs, so the list starts sooner.
const wide = 'col-span-2 sm:col-span-1'
const filterFields = [
  ['name', 'Name', { placeholder: 'Name' }, wide],
  ['venue', 'Venue', { placeholder: 'Venue' }],
  ['category', 'Category', { placeholder: 'Category' }],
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
  const [failed, setFailed] = useState(null) // the search that could not be loaded, so Try again can repeat it
  const [paging, setPaging] = useState({ page: 1, totalPages: 1 })
  const isAdmin = getRole() === 'admin' // admins manage events, they do not book

  // Asks the backend for one page of events, using only the filters that are filled in
  // Paging and reloads use the applied search, so typing in the boxes without pressing Search changes nothing
  // quiet: a reload after booking. If it fails, the list stays as it was and the "Booked" message is not replaced.
  async function loadEvents(currentFilters = filters, page = 1, { quiet = false } = {}) {
    const filled = Object.entries(currentFilters).filter(([, value]) => value)
    const query = new URLSearchParams([...filled, ['page', page]]).toString()
    try {
      const data = await api(`/api/events/search?${query}`)
      setEvents(data.events)
      setPaging({ page: data.page, totalPages: data.totalPages })
      setApplied(currentFilters) // only a search that worked becomes the applied one
      setFailed(null)
    } catch (err) {
      if (!quiet) {
        setMessage({ type: 'error', text: err.message })
        setFailed({ filters: currentFilters, page })
      }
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
      loadEvents(applied, paging.page, { quiet: true }) // stay on the same page and search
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
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-600">
        <div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 sm:pt-14">
          <h1 className="animate-fade-in-up text-3xl font-extrabold tracking-tight text-white motion-reduce:animate-none sm:text-5xl">Upcoming events</h1>
          <p className="mt-2 mb-6 max-w-xl text-indigo-100 sm:text-lg">Pick an event and grab your seats.</p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              loadEvents()
            }}
            className={`${card} grid grid-cols-2 gap-x-3 gap-y-4 border-white/40 bg-white/95 p-4 shadow-xl backdrop-blur lg:grid-cols-4`}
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
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        {message && (
          <Message key={message.text} type={message.type}>
            {message.text}
            {message.type === 'success' && !isAdmin && (
              <Link to="/bookings" className="ml-3 font-semibold underline underline-offset-2 hover:text-emerald-900">View my bookings</Link>
            )}
          </Message>
        )}

        {!loaded && <ListSkeleton />}

        {failed && (
          <button
            type="button"
            className={`${btnSecondary} mb-4`}
            onClick={() => {
              setMessage(null)
              loadEvents(failed.filters, failed.page)
            }}
          >
            Try again
          </button>
        )}

        {loaded && !failed && events.length === 0 && (
          <div className={`${card} animate-fade-in p-12 text-center motion-reduce:animate-none`}>
            <div aria-hidden="true" className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-indigo-50 text-indigo-600">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 11h18" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-slate-900">No upcoming events found.</p>
            <p className="mt-1 text-sm text-slate-600">Try changing or clearing your filters.</p>
          </div>
        )}

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => {
            const started = new Date(event.date) <= new Date()
            const soldOut = event.seats === 0
            const date = new Date(event.date)

            return (
              <li
                key={event._id}
                style={stagger(index)}
                className={`${card} ${cardHover} ${listItemIn} flex flex-col overflow-hidden`}
              >
                <EventBanner seed={event.category || event.eventCode}>
                  <div className="absolute left-3 top-3 flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-white text-indigo-700 shadow-md" aria-hidden="true">
                    <span className="text-[11px] font-semibold uppercase tracking-wide">{date.toLocaleString('en', { month: 'short' })}</span>
                    <span className="text-xl font-bold leading-tight">{date.getDate()}</span>
                  </div>
                  {started && <span className="absolute right-3 top-3 animate-pop-in rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 motion-reduce:animate-none">Already started</span>}
                </EventBanner>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold leading-snug text-slate-900">{event.name} <span className="text-sm font-normal text-slate-600">({event.eventCode})</span></p>
                    <p className="mt-0.5 text-sm text-slate-600">{event.venue} · {event.category}</p>
                    <p className="text-sm text-slate-600">{new Date(event.date).toLocaleString()}</p>
                  </div>

                  <div>
                    <p className="mb-2 text-base font-bold text-slate-900">
                      ₹{event.price} · {soldOut
                        ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Sold out</span>
                        : event.seats <= 5
                          ? <span className="text-sm font-semibold text-amber-700">{`${event.seats} seats left`}</span>
                          : `${event.seats} seats left`}
                    </p>
                    <SeatsBar seats={event.seats} />
                  </div>

                  {!isAdmin && (
                    <div className="mt-auto flex items-center gap-2 pt-1">
                      <input
                        className={`${inputBase} w-20`}
                        type="number"
                        min="1"
                        defaultValue="1"
                        aria-label={`Tickets for ${event.name}`}
                        onChange={(e) => setTickets({ ...tickets, [event._id]: e.target.value })}
                      />
                      <button disabled={soldOut || started} onClick={() => book(event)} className={`${btnPrimary} flex-1`}>
                        Book
                      </button>
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <Pagination page={paging.page} totalPages={paging.totalPages} onChange={(page) => loadEvents(applied, page)} />
      </main>
    </>
  )
}
