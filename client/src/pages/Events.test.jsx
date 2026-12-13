import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Events from './Events.jsx'
import { calls, loginAs, mockApi, renderPage, sentBody } from '../test/helpers.jsx'

const future = '2099-01-01T10:00:00.000Z'
const past = '2000-01-01T10:00:00.000Z'

const event = (overrides) => ({
  _id: 'e1', eventCode: 'EVT001', name: 'Rock Night', venue: 'City Hall',
  category: 'concert', date: future, price: 500, seats: 10, ...overrides,
})

const rowOf = (name) => screen.getByText(name).closest('li')

describe('Events page', () => {
  it('lists the events from the server', async () => {
    loginAs('user')
    mockApi(() => ({ body: [event(), event({ _id: 'e2', eventCode: 'EVT002', name: 'Jazz Evening' })] }))
    renderPage(<Events />, { path: '/events' })

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText('Jazz Evening')).toBeInTheDocument()
    expect(within(rowOf('Rock Night')).getByText(/₹500 · 10 seats left/)).toBeInTheDocument()
  })

  it('says so when there are no events', async () => {
    loginAs('user')
    mockApi(() => ({ body: [] }))
    renderPage(<Events />, { path: '/events' })

    expect(await screen.findByText('No upcoming events found.')).toBeInTheDocument()
  })

  it('sends only the filled filters when searching, and clears them', async () => {
    loginAs('user')
    const fetchMock = mockApi(() => ({ body: [event()] }))
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Rock Night')
    const user = userEvent.setup()

    await user.type(screen.getByPlaceholderText('Name'), 'rock')
    await user.type(screen.getByPlaceholderText('Min price'), '100')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    await screen.findByText('Rock Night')
    expect(calls(fetchMock).at(-1)).toBe('GET /api/events/search?name=rock&minPrice=100')

    await user.click(screen.getByRole('button', { name: 'Clear' }))

    expect(calls(fetchMock).at(-1)).toBe('GET /api/events/search?')
    expect(screen.getByPlaceholderText('Name')).toHaveValue('')
  })

  describe('Book button', () => {
    it('is enabled for an upcoming event with seats left', async () => {
      loginAs('user')
      mockApi(() => ({ body: [event()] }))
      renderPage(<Events />, { path: '/events' })

      expect(await within(await screen.findByRole('listitem')).findByRole('button', { name: 'Book' })).toBeEnabled()
    })

    it('is disabled when the event is sold out', async () => {
      loginAs('user')
      mockApi(() => ({ body: [event({ seats: 0 })] }))
      renderPage(<Events />, { path: '/events' })

      const row = within(await screen.findByRole('listitem'))
      expect(row.getByText(/Sold out/)).toBeInTheDocument()
      expect(row.getByRole('button', { name: 'Book' })).toBeDisabled()
    })

    it('is disabled when the event has already started', async () => {
      loginAs('user')
      mockApi(() => ({ body: [event({ date: past })] }))
      renderPage(<Events />, { path: '/events' })

      expect(await within(await screen.findByRole('listitem')).findByRole('button', { name: 'Book' })).toBeDisabled()
    })

    it('is hidden for admins', async () => {
      loginAs('admin')
      mockApi(() => ({ body: [event()] }))
      renderPage(<Events />, { path: '/events' })

      await screen.findByText('Rock Night')
      expect(screen.queryByRole('button', { name: 'Book' })).not.toBeInTheDocument()
    })
  })

  it('books the chosen number of tickets, shows a message and reloads the list', async () => {
    loginAs('user')
    const fetchMock = mockApi((path) => (path.endsWith('/book') ? { status: 201, body: {} } : { body: [event()] }))
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Rock Night')
    const user = userEvent.setup()
    const row = within(rowOf('Rock Night'))

    await user.clear(row.getByRole('spinbutton'))
    await user.type(row.getByRole('spinbutton'), '3')
    await user.click(row.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText('Booked Rock Night')).toBeInTheDocument()
    const bookCall = fetchMock.mock.calls.find(([url]) => url.endsWith('/book'))
    expect(bookCall[0]).toMatch(/\/api\/events\/e1\/book$/)
    expect(bookCall[1].method).toBe('POST')
    expect(sentBody(bookCall[1])).toEqual({ tickets: 3 })
    expect(calls(fetchMock).filter((c) => c.startsWith('GET /api/events/search'))).toHaveLength(2)
  })

  it('shows the error when booking fails', async () => {
    loginAs('user')
    mockApi((path) =>
      path.endsWith('/book') ? { status: 400, body: { message: 'Not enough seats left' } } : { body: [event()] })
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Rock Night')

    await userEvent.setup().click(within(rowOf('Rock Night')).getByRole('button', { name: 'Book' }))

    expect(await screen.findByText('Not enough seats left')).toBeInTheDocument()
  })
})
