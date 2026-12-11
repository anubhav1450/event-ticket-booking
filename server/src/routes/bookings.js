import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import * as bookings from '../controllers/bookingController.js'

const router = Router()
router.use(requireAuth)

router.get('/me', bookings.listMine)
router.post('/:id/cancel', bookings.cancel)

export default router
