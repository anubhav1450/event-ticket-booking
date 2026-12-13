import { z } from 'zod'
import { text, number } from './common.js'

const required = (label) => text(label).trim().min(1, `${label} is required`)

export const eventSchema = z.object({
  eventCode: required('Event code'),
  name: required('Name'),
  venue: required('Venue'),
  category: required('Category'),
  // The admin form sends a date-time like 2030-01-01T18:00
  date: text('Date').pipe(z.coerce.date({ error: 'Date is not valid' })),
  price: number('Price').min(0, 'Price must be 0 or more'),
  seats: number('Seats').int('Seats must be a whole number').min(0, 'Seats must be 0 or more'),
})

// Update: any of the same fields, but at least one
export const eventUpdateSchema = eventSchema
  .partial()
  .refine((details) => Object.keys(details).length > 0, 'Send at least one event detail to change')

// One message for every wrong value, so the frontend shows something clear
const wholeNumberOfAtLeast1 = (label) => {
  const message = `${label} must be a whole number of at least 1`
  return z.number({ error: message }).int(message).min(1, message)
}

export const bookSchema = z.object({ tickets: wholeNumberOfAtLeast1('Tickets') })

export const addSeatsSchema = z.object({ seats: wholeNumberOfAtLeast1('Seats') })
