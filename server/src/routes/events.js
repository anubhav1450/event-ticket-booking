import { Router } from 'express'
import { requireAuth, requireAdmin, requireUser } from '../middleware/auth.js'
import * as events from '../controllers/eventController.js'

const router = Router()
router.use(requireAuth)

router.get('/', events.list)
router.get('/search', events.search)
router.post('/', requireAdmin, events.create)
router.put('/:id', requireAdmin, events.update)
router.delete('/:id', requireAdmin, events.remove)
router.post('/:id/add-seats', requireAdmin, events.addSeats)
router.post('/:id/book', requireUser, events.book)

export default router
