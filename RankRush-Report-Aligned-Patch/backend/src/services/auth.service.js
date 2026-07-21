import bcrypt from 'bcryptjs'
import { redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'
import { validateEmail } from '../utils/validation.js'
import { sendOtp, verifyOtp } from './mail.service.js'
import { createUser, findUserByIdentity, getUser, updateUser } from './user.service.js'


export async function createGuestSession(input) {
  const displayName = String(input.displayName || '').trim()
  if (displayName.length < 2 || displayName.length > 30) throw new HttpError(400, 'Biệt danh khách phải từ 2 đến 30 ký tự')
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
  const user = await createUser({
    displayName,
    username: `guest_${suffix}`,
    email: `guest.${suffix}@rankrush.local`,
    password: `${suffix}Guest@123`,
    avatar: String(input.avatar || '⚡'),
    status: 'ACTIVE',
    emailVerified: '1',
  }, { role: 'PLAYER', status: 'ACTIVE', emailVerified: '1' })
  await redis.hSet(`user:${user.id}`, { guest: '1' })
  return getUser(user.id)
}

export async function register(input) {
  const email = validateEmail(input.email)
  const username = String(input.username || '').trim().toLowerCase()
  if (input.confirmEmail !== undefined && validateEmail(input.confirmEmail) !== email) {
    throw new HttpError(400, 'Email xác nhận không khớp')
  }

  const existingByEmail = await findUserByIdentity(email)
  const existingByUsername = await findUserByIdentity(username)
  const pending = existingByEmail || existingByUsername
  if (pending) {
    const sameAccount = pending.email === email && pending.username === username
    if (sameAccount && (pending.emailVerified === '0' || pending.status === 'PENDING')) {
      const delivery = await sendOtp({ purpose: 'verify-email', userId: pending.id, email: pending.email, displayName: pending.displayName })
      return { user: pending, verificationRequired: true, existingPendingAccount: true, ...delivery }
    }
    if (existingByEmail) throw new HttpError(409, 'Email đã được sử dụng')
    throw new HttpError(409, 'Tên đăng nhập đã tồn tại')
  }

  const user = await createUser({ ...input, email, status: 'PENDING', emailVerified: '0' }, {
    role: 'PLAYER',
    status: 'PENDING',
    emailVerified: '0',
  })
  const delivery = await sendOtp({ purpose: 'verify-email', userId: user.id, email: user.email, displayName: user.displayName })
  return { user, verificationRequired: true, ...delivery }
}

export async function verifyEmail(emailInput, code) {
  const email = validateEmail(emailInput)
  const user = await findUserByIdentity(email)
  if (!user) throw new HttpError(404, 'Không tìm thấy tài khoản với email này')
  if (user.emailVerified !== '0' && user.status === 'ACTIVE') return getUser(user.id)
  await verifyOtp('verify-email', user.id, code)
  await updateUser(user.id, { status: 'ACTIVE' })
  await redis.hSet(`user:${user.id}`, { emailVerified: '1' })
  return getUser(user.id)
}

export async function resendVerification(emailInput) {
  const email = validateEmail(emailInput)
  const user = await findUserByIdentity(email)
  if (!user) throw new HttpError(404, 'Không tìm thấy tài khoản với email này')
  if (user.emailVerified !== '0' && user.status === 'ACTIVE') throw new HttpError(409, 'Email đã được xác nhận')
  return sendOtp({ purpose: 'verify-email', userId: user.id, email: user.email, displayName: user.displayName })
}

export async function login(identity, password) {
  const user = await findUserByIdentity(identity)
  if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) {
    throw new HttpError(401, 'Tên đăng nhập hoặc mật khẩu không đúng')
  }
  if (user.emailVerified === '0' || user.status === 'PENDING') throw new HttpError(403, 'Bạn cần xác nhận email trước khi đăng nhập', { verificationRequired: true, email: user.email })
  if (user.status !== 'ACTIVE') throw new HttpError(403, 'Tài khoản đã bị khóa')
  return getUser(user.id)
}

export async function forgotPassword(emailInput) {
  const email = validateEmail(emailInput)
  const user = await findUserByIdentity(email)
  if (!user) return { message: 'Nếu email tồn tại, mã đặt lại mật khẩu sẽ được gửi.' }
  const delivery = await sendOtp({ purpose: 'reset-password', userId: user.id, email: user.email, displayName: user.displayName })
  return { message: 'Mã đặt lại mật khẩu đã được gửi.', ...delivery }
}

export async function resetPassword(emailInput, code, newPassword) {
  const email = validateEmail(emailInput)
  if (String(newPassword || '').length < 6) throw new HttpError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự')
  const user = await findUserByIdentity(email)
  if (!user) throw new HttpError(400, 'Mã xác nhận không đúng hoặc đã hết hạn')
  await verifyOtp('reset-password', user.id, code)
  await updateUser(user.id, { password: newPassword })
  return { message: 'Đặt lại mật khẩu thành công' }
}

export async function changePassword(userId, oldPassword, newPassword) {
  const user = await getUser(userId, true)
  if (!(await bcrypt.compare(String(oldPassword || ''), user.passwordHash))) throw new HttpError(400, 'Mật khẩu hiện tại không đúng')
  if (String(newPassword || '').length < 6) throw new HttpError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự')
  return updateUser(userId, { password: newPassword })
}

export async function updateMyProfile(userId, input) {
  return updateUser(userId, { displayName: input.displayName, email: input.email, avatar: input.avatar })
}
