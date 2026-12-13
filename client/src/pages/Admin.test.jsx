import { describe, it, expect, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Admin from './Admin.jsx'
import { calls, loginAs, mockApi, renderPage, sentBody } from '../test/helpers.jsx'

const event = (overrides) => ({
  _id: 'e1', eventCode: 'EVT001', name: 'Rock Night', venue: 'City Hall',
  category: 'concert', date: '2099-01-01T10:00:00.000Z', price: 500, seats: 10, ...overrides,
})

const rowOf = (name) => within(screen.getByText(new RegExp(name)).closest('li'))

async function fillForm(user, container, values) {
  await user.type(screen.getByPlaceholderText('Event code'), values.eventCode)
  await user.type(screen.getByPlaceholderText('Name'), values.name)
  await user.type(screen.getByPlaceholderText('Venue'), values.venue)
  await user.type(screen.getByPlaceholderText('Category'), values.category)
  fireEvent.change(container.querySelector('input[type="datetime-local"]'), { target: { value: values.date } })
  await user.type(screen.getByPlaceholderText('Price'), values.price)
  await user.type(screen.getByPlaceholderText('Seats'), values.seats)
}

describe('Admin page', () => {
  it('sends a user who is not an admin back to the events page', () => {
    loginAs('user')
    mockApi(() => ({ body: [] }))
    renderPage(<Admin />, { path: '/admin' })

    expect(screen.getByTestId('path')).toHaveTextContent('/events')
  })

  it('adds a new event with number price and seats, then refreshes the list', async () => {
    loginAs('admin')
    let events = []
    const fetchMock = mockApi((path, options) => {
      if (options.method === 'POST') {
        events = [event({ _id: 'e9', eventCode: 'EVT009', name: 'Comedy Show' })]
        return { status: 201, body: events[0] }
      }
      return { body: events }
    })
    const { container } = renderPage(<Admin />, { path: '/admin' })
    const user = userEvent.setup()

    await fillForm(user, container, {
      eventCode: 'EVT009', name: 'Comedy Show', venue: 'City Hall', category: 'comedy',
      date: '2099-02-02T19:30', price: '300', seats: '40',
    })
    await user.click(screen.getByRole('button', { name: 'Add event' }))

    expect(await screen.findByText('Event added')).toBeInTheDocument()
    expect(await screen.findByText(/Comedy Show \(EVT009\)/)).toBeInTheDocument()
    const post = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST')
    expect(post[0]).toMatch(/\/api\/events$/)
    expect(sentBody(post[1])).toEqual({
      eventCode: 'EVT009', name: 'Comedy Show', venue: 'City Hall', category: 'comedy',
      date: '2099-02-02T19:30', price: 300, seats: 40,
    })
    expect(screen.getByPlaceholderText('Name')).toHaveValue('')
  })

  it('deletes an event after confirming, and it disappears from the list', async () => {
    loginAs('admin')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    let events = [event(), event({ _id: 'e2', eventCode: 'EVT002', name: 'Jazz Evening' })]
    const fetchMock = mockApi((path, options) => {
      if (options.method === 'DELETE') {
        events = events.filter((e) => `/api/events/${e._id}` !== path)
        return { status: 204 }
      }
      return { body: events }
    })
    renderPage(<Admin />, { path: '/admin' })
    await screen.findByText(/Rock Night/)

    await userEvent.setup().click(rowOf('Rock Night').getByRole('button', { name: 'Delete' }))

    expect(await screen.findByText('Event deleted')).toBeInTheDocument()
    expect(calls(fetchMock)).toContain('DELETE /api/events/e1')
    expect(screen.queryByText(/Rock Night/)).not.toBeInTheDocument()
    expect(screen.getByText(/Jazz Evening/)).toBeInTheDocument()
  })

  it('does not delete when the admin says no in the confirm box', async () => {
    loginAs('admin')
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const fetchMock = mockApi(() => ({ body: [event()] }))
    renderPage(<Admin />, { path: '/admin' })
    await screen.findByText(/Rock Night/)

    await userEvent.setup().click(rowOf('Rock Night').getByRole('button', { name: 'Delete' }))

    expect(calls(fetchMock).some((c) => c.startsWith('DELETE'))).toBe(false)
    expect(screen.getByText(/Rock Night/)).toBeInTheDocument()
  })

  it('adds seats: posts the number to the right event', async () => {
    loginAs('admin')
    const fetchMock = mockApi((path, options) =>
      options.method === 'POST' ? { body: {} } : { body: [event(), event({ _id: 'e2', eventCode: 'EVT002', name: 'Jazz Evening' })] })
    renderPage(<Admin />, { path: '/admin' })
    await screen.findByText(/Jazz Evening/)
    const user = userEvent.setup()
    const row = rowOf('Jazz Evening')

    await user.type(row.getByRole('spinbutton'), '25')
    await user.click(row.getByRole('button', { name: 'Add seats' }))

    expect(await screen.findByText('Seats added')).toBeInTheDocument()
    const post = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST')
    expect(post[0]).toMatch(/\/api\/events\/e2\/add-seats$/)
    expect(sentBody(post[1])).toEqual({ seats: 25 })
  })

  it('shows the error message from the server', async () => {
    loginAs('admin')
    mockApi((path, options) =>
      options.method === 'POST' ? { status: 409, body: { message: 'Event code already exists' } } : { body: [] })
    const { container } = renderPage(<Admin />, { path: '/admin' })
    const user = userEvent.setup()

    await fillForm(user, container, {
      eventCode: 'EVT001', name: 'Dup', venue: 'Hall', category: 'x', date: '2099-02-02T19:30', price: '1', seats: '1',
    })
    await user.click(screen.getByRole('button', { name: 'Add event' }))

    expect(await screen.findByText('Event code already exists')).toBeInTheDocument()
  })
})
