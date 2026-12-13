import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, getRole } from '../api.js'
import EventBanner from '../components/EventBanner.jsx'
import ListSkeleton from '../components/ListSkeleton.jsx'
import Message from '../components/Message.jsx'
import Pagination from '../components/Pagination.jsx'
import SeatsBar from '../components/SeatsBar.jsx'
import { btnDanger, btnPrimary, btnSecondary, card, cardHover, input, inputBase, label, listItemIn, stagger } from '../ui.js'

const emptyEvent = { eventCode: '', name: '', venue: '', category: '', date: '', price: '', seats: '' }

// The form boxes: [field, label, extra input props, extra classes for the grid cell]
// On a phone the long text boxes use the full width and the short ones sit in pairs.
const wide = 'col-span-2 sm:col-span-1'
const formFields = [
  ['eventCode', 'Event code', { placeholder: 'Event code' }, ''],
  ['category', 'Category', { placeholder: 'Category' }, ''],
  ['name', 'Name', { placeholder: 'Name' }, wide],
  ['venue', 'Venue', { placeholder: 'Venue' }, wide],
  ['date', 'Date and time', { type: 'datetime-local' }, wide],
  ['price', 'Price (₹)', { type: 'number', placeholder: 'Price' }, ''],
  ['seats', 'Seats', { type: 'number', placeholder: 'Seats' }, ''],
]

export default function Admin() {
  const [events, setEvents] = useState([])
  const [loaded, setLoaded] = useState(false) // false until the first answer arrives
  const [loadFailed, setLoadFailed] = useState(false) // the last load did not work
  const [form, setForm] = useState(emptyEvent)
  const [editingId, setEditingId] = useState(null) // null means we are adding a new event
  const [extraSeats, setExtraSeats] = useState({})
  const [message, setMessage] = useState(null) // { type: 'error' | 'success', text }
  const [paging, setPaging] = useState({ page: 1, totalPages: 1 })

  async function loadEvents(page = paging.page) {
    setLoadFailed(false)
    try {
      const data = await api(`/api/events?page=${page}`)
      // The last event of the last page was just deleted: show the page before it
      if (data.events.length === 0 && data.page > 1) return loadEvents(data.totalPages)
      setEvents(data.events)
      setPaging({ page: data.page, totalPages: data.totalPages })
      setLoaded(true)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
      setLoadFailed(true)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function save(event) {
    event.preventDefault()
    const body = { ...form, price: Number(form.price), seats: Number(form.seats) }
    try {
      if (editingId) {
        await api(`/api/events/${editingId}`, { method: 'PUT', body })
        setMessage({ type: 'success', text: 'Event updated' })
      } else {
        await api('/api/events', { method: 'POST', body })
        setMessage({ type: 'success', text: 'Event added' })
      }
      setForm(emptyEvent)
      setEditingId(null)
      loadEvents()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  // Fills the form with an existing event so it can be changed
  function edit(event) {
    setEditingId(event._id)
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: event.date.slice(0, 16), // the format a date-time input needs
      price: event.price,
      seats: event.seats,
    })
    // The form is at the top of the page: bring it into view
    document.getElementById('event-form')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  async function remove(id) {
    if (!window.confirm('Delete this event?')) return
    try {
      await api(`/api/events/${id}`, { method: 'DELETE' })
      setMessage({ type: 'success', text: 'Event deleted' })
      loadEvents()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  async function addSeats(id) {
    try {
      await api(`/api/events/${id}/add-seats`, {
        method: 'POST',
        body: { seats: Number(extraSeats[id]) },
      })
      setMessage({ type: 'success', text: 'Seats added' })
      loadEvents()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  if (getRole() !== 'admin') return <Navigate to="/events" />

  return (
    <>
      <section className="bg-gradient-to-br from-slate-800 via-indigo-800 to-violet-700">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
          <h1 className="animate-fade-in-up text-3xl font-extrabold tracking-tight text-white motion-reduce:animate-none sm:text-4xl">Admin</h1>
          <p className="mt-1 text-indigo-100">Add, edit and remove events, and open more seats.</p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl px-4 py-8">

      {message && <Message key={message.text} type={message.type}>{message.text}</Message>}

      <form
        id="event-form"
        onSubmit={save}
        className={`${card} mb-8 scroll-mt-20 p-5 shadow-md transition duration-200 motion-reduce:transition-none ${editingId ? 'ring-2 ring-indigo-300' : ''}`}
      >
        <h2 className="mb-4 text-lg font-semibold">{editingId ? 'Edit event' : 'Add a new event'}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-4">
          {formFields.map(([field, text, props, span]) => (
            <div key={field} className={span}>
              <label htmlFor={`event-${field}`} className={label}>{text}</label>
              <input id={`event-${field}`} className={input} value={form[field]} onChange={change(field)} {...props} />
            </div>
          ))}
          <div className="col-span-2 flex items-end sm:col-span-1">
            <button className={`${btnPrimary} w-full`}>{editingId ? 'Update event' : 'Add event'}</button>
          </div>
        </div>
      </form>

      <h2 className="mb-3 text-xl font-semibold">Events</h2>

      {!loaded && !loadFailed && <ListSkeleton count={3} />}

      {!loaded && loadFailed && (
        <button type="button" className={btnSecondary} onClick={() => loadEvents()}>Try again</button>
      )}

      {loaded && events.length === 0 && (
        <div className={`${card} animate-fade-in p-12 text-center motion-reduce:animate-none`}>
          <div aria-hidden="true" className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-indigo-50 text-indigo-600">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 11h18M12 14v4M10 16h4" />
            </svg>
          </div>
          <p className="text-lg font-semibold text-slate-900">No events yet.</p>
          <p className="mt-1 text-sm text-slate-600">Use the form above to add the first one.</p>
        </div>
      )}

      <ul className="flex flex-col gap-4">
        {events.map((event, index) => (
          <li
            key={event._id}
            style={stagger(index)}
            className={`${card} ${cardHover} ${listItemIn} flex overflow-hidden`}
          >
            <EventBanner seed={event.category || event.eventCode} className="w-3 shrink-0 sm:w-16" />
            <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 lg:flex-1">
              <p className="text-lg font-semibold text-slate-900">{event.name} ({event.eventCode})</p>
              <p className="text-sm text-slate-600">{event.venue} · {event.category} · ₹{event.price}</p>
              <p className="text-sm text-slate-600">{new Date(event.date).toLocaleString()} · {event.seats} seats</p>
              <div className="mt-2 max-w-xs"><SeatsBar seats={event.seats} /></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                className={`${inputBase} w-20`}
                type="number"
                placeholder="+"
                aria-label={`Seats to add to ${event.name}`}
                onChange={(e) => setExtraSeats({ ...extraSeats, [event._id]: e.target.value })}
              />
              <button onClick={() => addSeats(event._id)} className={btnSecondary}>Add seats</button>
              <button onClick={() => edit(event)} className={btnSecondary}>Edit</button>
              <button onClick={() => remove(event._id)} className={btnDanger}>Delete</button>
            </div>
            </div>
          </li>
        ))}
      </ul>

      <Pagination page={paging.page} totalPages={paging.totalPages} onChange={loadEvents} />
      </main>
    </>
  )
}
