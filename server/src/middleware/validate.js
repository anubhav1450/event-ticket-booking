import { HttpError } from '../utils/httpError.js'

// Use before a controller: checks req.body against a zod schema.
// A bad body gets a 400 with the first problem. A good one is replaced by the cleaned data,
// so unknown fields (like a "role" sent at registration) never reach the code below.
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {})
  if (!result.success) throw new HttpError(400, result.error.issues[0].message)

  req.body = result.data
  next()
}
