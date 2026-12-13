import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar.jsx'
import { loginAs, renderPage } from '../test/helpers.jsx'

describe('Navbar', () => {
  it('shows nothing when nobody is logged in', () => {
    renderPage(<Navbar />, { path: '/login' })

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('shows Events and My bookings, but not Admin, to a user', () => {
    loginAs('user')
    renderPage(<Navbar />, { path: '/events' })

    expect(screen.getByRole('link', { name: 'Events' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My bookings' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('shows Events and Admin, but not My bookings, to an admin', () => {
    loginAs('admin')
    renderPage(<Navbar />, { path: '/events' })

    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My bookings' })).not.toBeInTheDocument()
  })

  it('logs out: removes the token and goes to the login page', async () => {
    loginAs('user')
    renderPage(<Navbar />, { path: '/events' })

    await userEvent.setup().click(screen.getByRole('button', { name: 'Logout' }))

    expect(localStorage.getItem('token')).toBeNull()
    expect(screen.getByTestId('path')).toHaveTextContent('/login')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })
})
