import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Message from './Message.jsx'

describe('Message', () => {
  it('announces an error as an alert', () => {
    render(<Message type="error">Something broke</Message>)

    expect(screen.getByRole('alert')).toHaveTextContent('Something broke')
  })

  it('shows a success as a polite status', () => {
    render(<Message type="success">Saved</Message>)

    expect(screen.getByRole('status')).toHaveTextContent('Saved')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('is a success by default', () => {
    render(<Message>Booked</Message>)

    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
