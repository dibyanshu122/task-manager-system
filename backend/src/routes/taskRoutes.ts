import { Router } from 'express'
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask
} from '../controllers/taskController.js'
import { toggleTaskStatus } from '../controllers/taskController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/', protect, createTask)
router.get('/', protect, getTasks)
router.put('/:id', protect, updateTask)
router.delete('/:id', protect, deleteTask)
router.patch('/:id/toggle', protect, toggleTaskStatus)

export default router