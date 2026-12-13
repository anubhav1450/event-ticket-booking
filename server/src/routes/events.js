import { Router } from 'express'
import { requireAuth, requireAdmin, requireUser } from '../middleware/auth.js'
import * as events from '../controllers/eventController.js'
import { validate } from '../middleware/validate.js'
import { eventSchema, eventUpdateSchema, bookSchema, addSeatsSchema } from '../validation/eventSchemas.js'

const router = Router()
router.use(requireAuth)

router.get('/', events.list)
router.get('/search', events.search)
router.post('/', requireAdmin, validate(eventSchema), events.create)
router.put('/:id', requireAdmin, validate(eventUpdateSchema), events.update)
router.delete('/:id', requireAdmin, events.remove)
router.post('/:id/add-seats', requireAdmin, validate(addSeatsSchema), events.addSeats)
router.post('/:id/book', requireUser, validate(bookSchema), events.book)

export default router
