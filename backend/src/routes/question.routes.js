import { Router } from 'express'
import {
  createQuestionController, deleteQuestionController, getQuestionController, importQuestionsController,
  listQuestionsController, updateQuestionController,
} from '../controllers/question.controller.js'
import { questionFileUpload } from '../middleware/upload.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = Router()
router.use(authenticate, requireAdmin)
router.route('/').get(asyncHandler(listQuestionsController)).post(asyncHandler(createQuestionController))
router.post('/import', questionFileUpload.single('file'), asyncHandler(importQuestionsController))
router.route('/:questionId').get(asyncHandler(getQuestionController)).put(asyncHandler(updateQuestionController)).delete(asyncHandler(deleteQuestionController))
export default router
