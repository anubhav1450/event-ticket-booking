import { describe, it, expect } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Events from './Events.jsx'
import { calls, loginAs, mockApi, pageOf, renderPage, sentBody } from '../test/helpers.jsx'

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
    mockApi(() => ({ body: pageOf([event(), event({ _id: 'e2', eventCode: 'EVT002', name: 'Jazz Evening' })]) }))
    renderPage(<Events />, { path: '/events' })

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText('Jazz Evening')).toBeInTheDocument()
    expect(within(rowOf('Rock Night')).getByText(/₹500 · 10 seats left/)).toBeInTheDocument()
  })

  it('says so when there are no events', async () => {
    loginAs('user')
    mockApi(() => ({ body: pageOf([]) }))
    renderPage(<Events />, { path: '/events' })

    expect(await screen.findByText('No upcoming events found.')).toBeInTheDocument()
  })

  it('shows only the error and a Try again button when the first load fails, and loads on retry', async () => {
    loginAs('user')
    let attempts = 0
    mockApi(() => {
      attempts += 1
      return attempts === 1 ? { status: 500, body: { message: 'Something went wrong' } } : { body: pageOf([event()]) }
    })
    renderPage(<Events />, { path: '/events' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.queryByText('No upcoming events found.')).not.toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('a search that fails does not become the applied filters', async () => {
    loginAs('user')
    const fetchMock = mockApi((path) => {
      if (path.includes('name=rock')) return { status: 500, body: { message: 'Something went wrong' } }
      const page = Number(new URLSearchParams(path.split('?')[1]).get('page') || 1)
      return { body: pageOf([event({ _id: `p${page}`, name: `Event on page ${page}` })], { page, total: 3, totalPages: 3 }) }
    })
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Event on page 1')
    const user = userEvent.setup()
    await user.type(screen.getByPlaceholderText('Name'), 'rock')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    await screen.findByRole('alert')

    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByText('Event on page 2')).toBeInTheDocument()
    expect(calls(fetchMock).at(-1)).toBe('GET /api/events/search?page=2')
  })

  it('keeps the Booked message when the reload after booking fails', async () => {
    loginAs('user')
    let reloads = 0
    mockApi((path) => {
      if (path.endsWith('/book')) return { status: 201, body: {} }
      reloads += 1
      return reloads === 1 ? { body: pageOf([event()]) } : { status: 500, body: { message: 'Something went wrong' } }
    })
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Rock Night')

    await userEvent.setup().click(within(rowOf('Rock Night')).getByRole('button', { name: 'Book' }))

    expect(await screen.findByText('Booked Rock Night')).toBeInTheDocument()
    await waitFor(() => expect(reloads).toBe(2))
    expect(screen.getByText('Booked Rock Night')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('sends only the filled filters when searching, and clears them', async () => {
    loginAs('user')
    const fetchMock = mockApi(() => ({ body: pageOf([event()]) }))
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Rock Night')
    const user = userEvent.setup()

    await user.type(screen.getByPlaceholderText('Name'), 'rock')
    await user.type(screen.getByPlaceholderText('Min price'), '100')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    await screen.findByText('Rock Night')
    expect(calls(fetchMock).at(-1)).toBe('GET /api/events/search?name=rock&minPrice=100&page=1')

    await user.click(screen.getByRole('button', { name: 'Clear' }))

    expect(calls(fetchMock).at(-1)).toBe('GET /api/events/search?page=1')
    expect(screen.getByPlaceholderText('Name')).toHaveValue('')
  })

  describe('Book button', () => {
    it('is enabled for an upcoming event with seats left', async () => {
      loginAs('user')
      mockApi(() => ({ body: pageOf([event()]) }))
      renderPage(<Events />, { path: '/events' })

      expect(await within(await screen.findByRole('listitem')).findByRole('button', { name: 'Book' })).toBeEnabled()
    })

    it('is disabled when the event is sold out', async () => {
      loginAs('user')
      mockApi(() => ({ body: pageOf([event({ seats: 0 })]) }))
      renderPage(<Events />, { path: '/events' })

      const row = within(await screen.findByRole('listitem'))
      expect(row.getByText(/Sold out/)).toBeInTheDocument()
      expect(row.getByRole('button', { name: 'Book' })).toBeDisabled()
    })

    it('is disabled when the event has already started', async () => {
      loginAs('user')
      mockApi(() => ({ body: pageOf([event({ date: past })]) }))
      renderPage(<Events />, { path: '/events' })

      expect(await within(await screen.findByRole('listitem')).findByRole('button', { name: 'Book' })).toBeDisabled()
    })

    it('is hidden for admins', async () => {
      loginAs('admin')
      mockApi(() => ({ body: pageOf([event()]) }))
      renderPage(<Events />, { path: '/events' })

      await screen.findByText('Rock Night')
      expect(screen.queryByRole('button', { name: 'Book' })).not.toBeInTheDocument()
    })
  })

  it('books the chosen number of tickets, shows a message and reloads the list', async () => {
    loginAs('user')
    const fetchMock = mockApi((path) => (path.endsWith('/book') ? { status: 201, body: {} } : { body: pageOf([event()]) }))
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
      path.endsWith('/book') ? { status: 400, body: { message: 'Not enough seats left' } } : { body: pageOf([event()]) })
    renderPage(<Events />, { path: '/events' })
    await screen.findByText('Rock Night')

    await userEvent.setup().click(within(rowOf('Rock Night')).getByRole('button', { name: 'Book' }))

    expect(await screen.findByText('Not enough seats left')).toBeInTheDocument()
  })

  describe('paging', () => {
    // Answers like the server: 3 pages, one event on each
    const threePages = (path) => {
      const page = Number(new URLSearchParams(path.split('?')[1]).get('page') || 1)
      return { body: pageOf([event({ _id: `p${page}`, name: `Event on page ${page}` })], { page, total: 3, totalPages: 3 }) }
    }
    const lastCall = (fetchMock) => calls(fetchMock).at(-1)

    it('shows which page it is on, and Previous is off on the first page', async () => {
      loginAs('user')
      mockApi(threePages)
      renderPage(<Events />, { path: '/events' })

      expect(await screen.findByText('Event on page 1')).toBeInTheDocument()
      expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
    })

    it('Next shows the next page and keeps the search filters', async () => {
      loginAs('user')
      const fetchMock = mockApi(threePages)
      renderPage(<Events />, { path: '/events' })
      await screen.findByText('Event on page 1')
      const user = userEvent.setup()
      await user.type(screen.getByPlaceholderText('Name'), 'rock')
      await user.click(screen.getByRole('button', { name: 'Search' }))
      await screen.findByText('Event on page 1')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(await screen.findByText('Event on page 2')).toBeInTheDocument()
      expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()
      expect(lastCall(fetchMock)).toBe('GET /api/events/search?name=rock&page=2')
    })

    it('Next uses the search that was applied, not what is typed in the boxes now', async () => {
      loginAs('user')
      const fetchMock = mockApi(threePages)
      renderPage(<Events />, { path: '/events' })
      await screen.findByText('Event on page 1')
      const user = userEvent.setup()
      await user.type(screen.getByPlaceholderText('Name'), 'rock')
      await user.click(screen.getByRole('button', { name: 'Search' }))
      await screen.findByText('Event on page 1')
      await user.clear(screen.getByPlaceholderText('Name'))
      await user.type(screen.getByPlaceholderText('Venue'), 'jazz')

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(await screen.findByText('Event on page 2')).toBeInTheDocument()
      expect(lastCall(fetchMock)).toBe('GET /api/events/search?name=rock&page=2')
    })

    it('Next is off on the last page, and Previous goes back', async () => {
      loginAs('user')
      const fetchMock = mockApi(threePages)
      renderPage(<Events />, { path: '/events' })
      await screen.findByText('Event on page 1')
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Next' }))
      await screen.findByText('Event on page 2')
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await screen.findByText('Event on page 3')
      expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

      await user.click(screen.getByRole('button', { name: 'Previous' }))
      expect(await screen.findByText('Event on page 2')).toBeInTheDocument()
      expect(lastCall(fetchMock)).toBe('GET /api/events/search?page=2')
    })

    it('a new search starts again from page 1', async () => {
      loginAs('user')
      const fetchMock = mockApi(threePages)
      renderPage(<Events />, { path: '/events' })
      await screen.findByText('Event on page 1')
      const user = userEvent.setup()
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await screen.findByText('Event on page 2')

      await user.click(screen.getByRole('button', { name: 'Search' }))

      expect(await screen.findByText('Event on page 1')).toBeInTheDocument()
      expect(lastCall(fetchMock)).toBe('GET /api/events/search?page=1')
    })

    it('booking reloads the page the user is on', async () => {
      loginAs('user')
      const fetchMock = mockApi((path, options) => (options.method === 'POST' ? { status: 201, body: {} } : threePages(path)))
      renderPage(<Events />, { path: '/events' })
      await screen.findByText('Event on page 1')
      const user = userEvent.setup()
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await screen.findByText('Event on page 2')

      await user.click(within(rowOf('Event on page 2')).getByRole('button', { name: 'Book' }))

      expect(await screen.findByText('Booked Event on page 2')).toBeInTheDocument()
      expect(lastCall(fetchMock)).toBe('GET /api/events/search?page=2')
    })

    it('shows no paging buttons when everything fits on one page', async () => {
      loginAs('user')
      mockApi(() => ({ body: pageOf([event()]) }))
      renderPage(<Events />, { path: '/events' })

      await screen.findByText('Rock Night')
      expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
      expect(screen.queryByText(/Page 1 of/)).not.toBeInTheDocument()
    })
  })
})
