import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MyBookings from './MyBookings.jsx'
import { calls, loginAs, mockApi, renderPage } from '../test/helpers.jsx'

const future = '2099-01-01T10:00:00.000Z'
const past = '2000-01-01T10:00:00.000Z'

const booking = (overrides) => ({
  _id: 'b1', tickets: 2, totalPrice: 1000, status: 'confirmed',
  createdAt: '2026-01-01T10:00:00.000Z',
  event: { _id: 'e1', name: 'Rock Night', date: future },
  ...overrides,
})

const rowOf = (text) => within(screen.getByText(text).closest('li'))

describe('My bookings page', () => {
  it('lists the bookings with tickets and total price', async () => {
    loginAs('user')
    mockApi(() => ({ body: [booking(), booking({ _id: 'b2', tickets: 1, totalPrice: 500, event: { _id: 'e2', name: 'Jazz Evening', date: future } })] }))
    renderPage(<MyBookings />, { path: '/bookings' })

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    expect(rowOf('Rock Night').getByText('2 tickets · ₹1000')).toBeInTheDocument()
    expect(rowOf('Jazz Evening').getByText('1 ticket · ₹500')).toBeInTheDocument()
  })

  it('says so when there are no bookings', async () => {
    loginAs('user')
    mockApi(() => ({ body: [] }))
    renderPage(<MyBookings />, { path: '/bookings' })

    expect(await screen.findByText('You have no bookings yet.')).toBeInTheDocument()
  })

  it('shows only the error and a Try again button when loading fails, and loads on retry', async () => {
    loginAs('user')
    let attempts = 0
    mockApi(() => {
      attempts += 1
      return attempts === 1 ? { status: 500, body: { message: 'Something went wrong' } } : { body: [booking()] }
    })
    renderPage(<MyBookings />, { path: '/bookings' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.queryByText('You have no bookings yet.')).not.toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  describe('Cancel button', () => {
    it('shows for a confirmed booking of an upcoming event', async () => {
      loginAs('user')
      mockApi(() => ({ body: [booking()] }))
      renderPage(<MyBookings />, { path: '/bookings' })

      expect(await screen.findByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    })

    it('is hidden for a cancelled booking, an event that started, and a removed event', async () => {
      loginAs('user')
      mockApi(() => ({
        body: [
          booking({ _id: 'b1', status: 'cancelled', event: { _id: 'e1', name: 'Cancelled One', date: future } }),
          booking({ _id: 'b2', event: { _id: 'e2', name: 'Started One', date: past } }),
          booking({ _id: 'b3', event: null }),
        ],
      }))
      renderPage(<MyBookings />, { path: '/bookings' })

      expect(await screen.findByText('Event removed')).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(3)
      expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
    })
  })

  it('cancels a booking, reloads the list and shows a message', async () => {
    loginAs('user')
    let cancelled = false
    const fetchMock = mockApi((path) => {
      if (path === '/api/bookings/b1/cancel') {
        cancelled = true
        return { body: {} }
      }
      return { body: [booking({ status: cancelled ? 'cancelled' : 'confirmed' })] }
    })
    renderPage(<MyBookings />, { path: '/bookings' })

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Cancel' }))

    expect(await screen.findByText('Booking cancelled')).toBeInTheDocument()
    expect(calls(fetchMock)).toContain('POST /api/bookings/b1/cancel')
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
    expect(rowOf('Rock Night').getByText('cancelled')).toBeInTheDocument()
  })

  it('shows the error when cancelling fails', async () => {
    loginAs('user')
    mockApi((path) =>
      path.endsWith('/cancel') ? { status: 400, body: { message: 'Too late to cancel' } } : { body: [booking()] })
    renderPage(<MyBookings />, { path: '/bookings' })

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Cancel' }))

    expect(await screen.findByText('Too late to cancel')).toBeInTheDocument()
  })
})
