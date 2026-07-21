import { HttpError } from './errors.js'

export function requireFields(body, fields) {
  const missing = fields.filter(field => body[field] === undefined || body[field] === null || String(body[field]).trim() === '')
  if (missing.length) throw new HttpError(400, `Thiếu dữ liệu bắt buộc: ${missing.join(', ')}`)
}

export function normalizeEmail(value = '') {
  return String(value).trim().toLowerCase()
}

export function validateEmail(value = '') {
  const email = normalizeEmail(value)
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u
  if (!email || email.length > 254 || !emailPattern.test(email)) {
    throw new HttpError(400, 'Email không đúng định dạng')
  }
  return email
}

export function normalizeUsername(value = '') {
  return String(value).trim().toLowerCase()
}

export function toBoolean(value) {
  return value === true || value === 'true' || value === '1' || value === 1
}
