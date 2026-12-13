import { z } from 'zod'
import { HttpError } from '../utils/httpError.js'

export const DEFAULT_LIMIT = 10
export const MAX_LIMIT = 50

const wholeNumber = (label) => {
  const message = `${label} must be a whole number of at least 1`
  return z.coerce.number({ error: message }).int(message).min(1, message)
}

const paginationSchema = z.object({
  page: wholeNumber('Page').default(1),
  // A limit that is too big is not an error: we just never send more than MAX_LIMIT
  limit: wholeNumber('Limit').default(DEFAULT_LIMIT).transform((limit) => Math.min(limit, MAX_LIMIT)),
})

// Reads ?page= and ?limit= from the query. Bad values get a 400.
export function parsePagination(query) {
  const result = paginationSchema.safeParse({ page: query.page, limit: query.limit })
  if (!result.success) throw new HttpError(400, result.error.issues[0].message)
  return result.data
}
