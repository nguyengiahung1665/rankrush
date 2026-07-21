import { Router } from 'express'
import {
  changePasswordController, forgotPasswordController, guestController, loginController, meController, registerController,
  resendVerificationController, resetPasswordController, updateMeController, verifyEmailController, mailStatusController,
} from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'
import { redisRateLimit } from '../middleware/rate-limit.js'

const router = Router()
const authLimiter = redisRateLimit({ prefix: 'auth', limit: 20, windowSeconds: 60 })
router.get('/mail-status', asyncHandler(mailStatusController))
router.post('/register', authLimiter, asyncHandler(registerController))
router.post('/guest', authLimiter, asyncHandler(guestController))
router.post('/verify-email', asyncHandler(verifyEmailController))
router.post('/resend-verification', authLimiter, asyncHandler(resendVerificationController))
router.post('/login', authLimiter, asyncHandler(loginController))
router.post('/forgot-password', authLimiter, asyncHandler(forgotPasswordController))
router.post('/reset-password', authLimiter, asyncHandler(resetPasswordController))
router.get('/me', authenticate, asyncHandler(meController))
router.put('/me', authenticate, asyncHandler(updateMeController))
router.put('/password', authenticate, asyncHandler(changePasswordController))
export default router
