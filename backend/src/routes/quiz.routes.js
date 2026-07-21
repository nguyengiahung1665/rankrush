import { Router } from 'express'
import { createQuizController, deleteQuizController, getQuizController, listQuizzesController, updateQuizController } from '../controllers/quiz.controller.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.route('/').get(asyncHandler(listQuizzesController)).post(asyncHandler(createQuizController))
router.route('/:quizId').get(asyncHandler(getQuizController)).put(asyncHandler(updateQuizController)).delete(asyncHandler(deleteQuizController))
export default router
