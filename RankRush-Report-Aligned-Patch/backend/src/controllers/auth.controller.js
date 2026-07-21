import { signToken } from '../middleware/auth.js'
import {
  changePassword, createGuestSession, forgotPassword, login, register, resendVerification, resetPassword, updateMyProfile, verifyEmail,
} from '../services/auth.service.js'
import { requireFields } from '../utils/validation.js'
import { getMailStatus } from '../services/mail.service.js'

export async function guestController(req, res) {
  requireFields(req.body, ['displayName'])
  const user = await createGuestSession(req.body)
  res.status(201).json({ success: true, data: { user, token: signToken(user) } })
}

export async function registerController(req, res) {
  requireFields(req.body, ['displayName', 'username', 'email', 'confirmEmail', 'password'])
  res.status(201).json({ success: true, data: await register(req.body) })
}

export async function verifyEmailController(req, res) {
  requireFields(req.body, ['email', 'code'])
  const user = await verifyEmail(req.body.email, req.body.code)
  res.json({ success: true, data: { user, token: signToken(user) } })
}

export async function resendVerificationController(req, res) {
  requireFields(req.body, ['email'])
  res.json({ success: true, data: await resendVerification(req.body.email) })
}

export async function loginController(req, res) {
  requireFields(req.body, ['emailOrUsername', 'password'])
  const user = await login(req.body.emailOrUsername, req.body.password)
  res.json({ success: true, data: { user, token: signToken(user) } })
}

export async function forgotPasswordController(req, res) {
  requireFields(req.body, ['email'])
  res.json({ success: true, data: await forgotPassword(req.body.email) })
}

export async function resetPasswordController(req, res) {
  requireFields(req.body, ['email', 'code', 'newPassword'])
  res.json({ success: true, data: await resetPassword(req.body.email, req.body.code, req.body.newPassword) })
}

export async function meController(req, res) {
  res.json({ success: true, data: req.user })
}

export async function updateMeController(req, res) {
  res.json({ success: true, data: await updateMyProfile(req.user.id, req.body) })
}

export async function changePasswordController(req, res) {
  requireFields(req.body, ['oldPassword', 'newPassword'])
  res.json({ success: true, data: await changePassword(req.user.id, req.body.oldPassword, req.body.newPassword) })
}

export async function mailStatusController(_req, res) {
  res.json({ success: true, data: getMailStatus() })
}
