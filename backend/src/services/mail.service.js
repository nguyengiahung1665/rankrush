import crypto from 'node:crypto'
import nodemailer from 'nodemailer'
import { redis } from '../config/redis.js'
import { HttpError } from '../utils/errors.js'

const otpTtlSeconds = Number(process.env.OTP_TTL_SECONDS || 600)
const otpCooldownSeconds = Number(process.env.OTP_COOLDOWN_SECONDS || 60)
let transporter

function configured() {
  const host = String(process.env.SMTP_HOST || '').trim()
  const user = String(process.env.SMTP_USER || '').trim()
  const pass = String(process.env.SMTP_PASS || '').trim()
  const placeholder = /your-|example|change-this|smtp-password|google-app-password/i
  return Boolean(host && user && pass && !placeholder.test(host) && !placeholder.test(user) && !placeholder.test(pass))
}

export function getMailStatus() {
  return {
    configured: configured(),
    sender: configured() ? (process.env.SMTP_FROM || process.env.SMTP_USER) : null,
    mode: configured() ? 'smtp' : 'development',
    message: configured()
      ? 'SMTP đã được cấu hình. Mã OTP sẽ được gửi qua email.'
      : 'SMTP chưa được cấu hình. Mã OTP thử nghiệm sẽ hiển thị trên giao diện và terminal backend.',
  }
}

function getTransporter() {
  if (!configured()) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }
  return transporter
}

function createCode() {
  return crypto.randomInt(100000, 1000000).toString()
}

function hashCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex')
}

function otpKey(purpose, userId) {
  return `otp:${purpose}:${userId}`
}

async function saveCode(purpose, userId, code) {
  const cooldownKey = `otp:cooldown:${purpose}:${userId}`
  const allowed = await redis.set(cooldownKey, '1', { NX: true, EX: otpCooldownSeconds })
  if (!allowed) throw new HttpError(429, `Vui lòng chờ ${otpCooldownSeconds} giây trước khi yêu cầu mã mới`)
  await redis.set(otpKey(purpose, userId), hashCode(code), { EX: otpTtlSeconds })
}

export async function verifyOtp(purpose, userId, code) {
  const normalizedCode = String(code || '').trim()
  if (!/^\d{6}$/.test(normalizedCode)) throw new HttpError(400, 'Mã xác nhận phải gồm đúng 6 chữ số')
  const key = otpKey(purpose, userId)
  const expected = await redis.get(key)
  if (!expected || expected !== hashCode(normalizedCode)) throw new HttpError(400, 'Mã xác nhận không đúng hoặc đã hết hạn')
  await redis.del(key)
  return true
}

export async function sendOtp({ purpose, userId, email, displayName }) {
  const code = createCode()
  await saveCode(purpose, userId, code)

  const isVerify = purpose === 'verify-email'
  const subject = isVerify ? 'Mã xác nhận email RankRush' : 'Mã đặt lại mật khẩu RankRush'
  const action = isVerify ? 'xác nhận email đăng ký' : 'đặt lại mật khẩu'
  const text = `Xin chào ${displayName || 'bạn'}, mã ${action} của bạn là ${code}. Mã có hiệu lực trong ${Math.ceil(otpTtlSeconds / 60)} phút.`
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:16px">
      <h2 style="margin-top:0;color:#a5b4fc">RankRush</h2>
      <p>Xin chào <b>${displayName || 'bạn'}</b>,</p>
      <p>Mã dùng để ${action}:</p>
      <div style="font-size:34px;letter-spacing:8px;font-weight:800;text-align:center;padding:20px;background:#1e293b;border-radius:12px;color:#86efac">${code}</div>
      <p style="color:#94a3b8">Mã có hiệu lực trong ${Math.ceil(otpTtlSeconds / 60)} phút. Không chia sẻ mã này cho người khác.</p>
    </div>`

  const mailer = getTransporter()
  if (mailer) {
    try {
      await mailer.sendMail({
        from: process.env.SMTP_FROM || `RankRush <${process.env.SMTP_USER}>`,
        to: email,
        subject,
        text,
        html,
      })
      return { delivered: true }
    } catch (error) {
      console.error('[RankRush SMTP ERROR]', error.message)
      return {
        delivered: false,
        developmentCode: process.env.NODE_ENV === 'production' ? undefined : code,
        warning: 'Không gửi được email. Hãy kiểm tra cấu hình SMTP trong backend/.env.',
      }
    }
  }

  console.warn(`[RankRush DEV OTP] ${purpose} | ${email} | ${code}`)
  return {
    delivered: false,
    developmentCode: process.env.NODE_ENV === 'production' ? undefined : code,
    warning: 'SMTP chưa được cấu hình; mã chỉ được in trong terminal backend.',
  }
}
