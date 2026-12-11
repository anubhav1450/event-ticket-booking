import { Router } from 'express'
import Event from '../models/event.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/', (req, res) => {
  res.json([])
})

router.post('/', requireAdmin, async (req, res) => {
  const event = await Event.create(req.body)
  res.status(201).json(event)
})

export default router