import { z } from 'zod'
import { text } from './common.js'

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
