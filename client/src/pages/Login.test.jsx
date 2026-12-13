import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Login from './Login.jsx'
import { mockApi, renderPage, sentBody } from '../test/helpers.jsx'

async function fillAndSubmit(email, password) {
  const user = userEvent.setup()
  await user.type(screen.getByPlaceholderText('Email'), email)
  await user.type(screen.getByPlaceholderText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Login' }))
}

describe('Login page', () => {
  it('stores the token and goes to the events page after a good login', async () => {
    const fetchMock = mockApi(() => ({ body: { token: 'abc.def.ghi' } }))
    renderPage(<Login />, { path: '/login' })

    await fillAndSubmit('sam@example.com', 'secret123')

    expect(await screen.findByTestId('path')).toHaveTextContent('/events')
    expect(localStorage.getItem('token')).toBe('abc.def.ghi')
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toMatch(/\/api\/auth\/login$/)
    expect(options.method).toBe('POST')
    expect(sentBody(options)).toEqual({ email: 'sam@example.com', password: 'secret123' })
  })

  it('shows the error from the server and stays on the page after a bad login', async () => {
    mockApi(() => ({ status: 401, body: { message: 'Invalid email or password' } }))
    renderPage(<Login />, { path: '/login' })

    await fillAndSubmit('sam@example.com', 'wrong')

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(screen.getByTestId('path')).toHaveTextContent('/login')
    expect(localStorage.getItem('token')).toBeNull()
  })
})
