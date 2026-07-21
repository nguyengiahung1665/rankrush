import { Router } from 'express'
import { createUserController, deleteUserController, getUserController, listUsersController, updateUserController } from '../controllers/user.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.route('/').get(asyncHandler(listUsersController)).post(asyncHandler(createUserController))
router.route('/:userId').get(asyncHandler(getUserController)).put(asyncHandler(updateUserController)).delete(asyncHandler(deleteUserController))
export default router
