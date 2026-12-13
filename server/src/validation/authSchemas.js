import { z } from 'zod'

// A missing field and a wrong type get different messages
const text = (label) =>
  z.string({ error: (issue) => (issue.input === undefined ? `${label} is required` : `${label} must be text`) })

const email = text('Email').trim().pipe(z.email('Email is not valid'))

export const registerSchema = z.object({
  name: text('Name').trim().min(1, 'Name is required'),
  email,
  password: text('Password').min(6, 'Password must be at least 6 characters'),
})

export const loginSchema = z.object({
  email: text('Email').trim().min(1, 'Email is required'),
  password: text('Password').min(1, 'Password is required'),
})
