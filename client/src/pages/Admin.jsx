import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, getRole } from '../api.js'
import Pagination from '../components/Pagination.jsx'

const emptyEvent = { eventCode: '', name: '', venue: '', category: '', date: '', price: '', seats: '' }

export default function Admin() {
  const [events, setEvents] = useState([])
  const [form, setForm] = useState(emptyEvent)
  const [editingId, setEditingId] = useState(null) // null means we are adding a new event
  const [extraSeats, setExtraSeats] = useState({})
  const [message, setMessage] = useState('')
  const [paging, setPaging] = useState({ page: 1, totalPages: 1 })

  async function loadEvents(page = paging.page) {
    const data = await api(`/api/events?page=${page}`)
    // The last event of the last page was just deleted: show the page before it
    if (data.events.length === 0 && data.page > 1) return loadEvents(data.totalPages)
    setEvents(data.events)
    setPaging({ page: data.page, totalPages: data.totalPages })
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
        setMessage('Event updated')
      } else {
        await api('/api/events', { method: 'POST', body })
        setMessage('Event added')
      }
      setForm(emptyEvent)
      setEditingId(null)
      loadEvents()
    } catch (err) {
      setMessage(err.message)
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
  }

  async function remove(id) {
    if (!window.confirm('Delete this event?')) return
    try {
      await api(`/api/events/${id}`, { method: 'DELETE' })
      setMessage('Event deleted')
      loadEvents()
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function addSeats(id) {
    try {
      await api(`/api/events/${id}/add-seats`, {
        method: 'POST',
        body: { seats: Number(extraSeats[id]) },
      })
      setMessage('Seats added')
      loadEvents()
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (getRole() !== 'admin') return <Navigate to="/events" />

  return (
    <main className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Admin</h1>
      {message && <p className="mb-3 text-blue-700">{message}</p>}

      <form onSubmit={save} className="mb-6 grid grid-cols-2 gap-2 md:grid-cols-4">
        <input className="border p-2" placeholder="Event code" value={form.eventCode} onChange={change('eventCode')} />
        <input className="border p-2" placeholder="Name" value={form.name} onChange={change('name')} />
        <input className="border p-2" placeholder="Venue" value={form.venue} onChange={change('venue')} />
        <input className="border p-2" placeholder="Category" value={form.category} onChange={change('category')} />
        <input className="border p-2" type="datetime-local" value={form.date} onChange={change('date')} />
        <input className="border p-2" type="number" placeholder="Price" value={form.price} onChange={change('price')} />
        <input className="border p-2" type="number" placeholder="Seats" value={form.seats} onChange={change('seats')} />
        <button className="bg-slate-900 p-2 text-white">{editingId ? 'Update event' : 'Add event'}</button>
      </form>

      <ul className="flex flex-col gap-3">
        {events.map((event) => (
          <li key={event._id} className="flex items-center justify-between border p-3">
            <div>
              <p className="font-bold">{event.name} ({event.eventCode})</p>
              <p>{event.venue} · {event.category} · ₹{event.price}</p>
              <p>{new Date(event.date).toLocaleString()} · {event.seats} seats</p>
            </div>
            <div className="flex gap-2">
              <input
                className="w-16 border p-2"
                type="number"
                placeholder="+"
                onChange={(e) => setExtraSeats({ ...extraSeats, [event._id]: e.target.value })}
              />
              <button onClick={() => addSeats(event._id)} className="border px-2">Add seats</button>
              <button onClick={() => edit(event)} className="border px-2">Edit</button>
              <button onClick={() => remove(event._id)} className="border px-2 text-red-600">Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <Pagination page={paging.page} totalPages={paging.totalPages} onChange={loadEvents} />
    </main>
  )
}