import { z } from 'zod'

// Text field. A missing value and a value of the wrong type get different messages
export const text = (label) =>
  z.string({ error: (issue) => (issue.input === undefined ? `${label} is required` : `${label} must be text`) })

// Number field. Numbers sent as text (like "2") are not accepted
export const number = (label) =>
  z.number({
    error: (issue) => (issue.input === undefined ? `${label} is required` : `${label} must be a number`),
  })
