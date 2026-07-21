import bcrypt from 'bcryptjs'
import { redis } from '../config/redis.js'
import { nextId } from '../utils/ids.js'
import { HttpError } from '../utils/errors.js'
import { normalizeUsername, requireFields, validateEmail } from '../utils/validation.js'

const safeUser = user => {
  const { passwordHash, ...safe } = user
  return safe
}

export async function findUserByIdentity(identity) {
  const normalized = String(identity || '').trim().toLowerCase()
  if (!normalized) return null
  const indexKey = normalized.includes('@') ? `index:email:${normalized}` : `index:username:${normalized}`
  const userId = await redis.get(indexKey)
  if (!userId) return null
  const user = await redis.hGetAll(`user:${userId}`)
  return user.id ? user : null
}

export async function getUser(userId, includePassword = false) {
  const user = await redis.hGetAll(`user:${userId}`)
  if (!user.id) throw new HttpError(404, 'Không tìm thấy người dùng')
  return includePassword ? user : safeUser(user)
}

export async function listUsers() {
  const ids = await redis.sMembers('users')
  const users = await Promise.all(ids.map(id => redis.hGetAll(`user:${id}`)))
  return users.filter(user => user.id).map(safeUser)
}

export async function createUser(input, options = {}) {
  requireFields(input, ['displayName', 'username', 'email', 'password'])
  const username = normalizeUsername(input.username)
  const email = validateEmail(input.email)

  if (await redis.exists(`index:username:${username}`)) throw new HttpError(409, 'Tên đăng nhập đã tồn tại')
  if (await redis.exists(`index:email:${email}`)) throw new HttpError(409, 'Email đã tồn tại')
  if (String(input.password).length < 6) throw new HttpError(400, 'Mật khẩu phải có ít nhất 6 ký tự')

  const id = options.id || await nextId('user')
  const passwordHash = await bcrypt.hash(String(input.password), 10)
  const user = {
    id,
    username,
    displayName: String(input.displayName).trim(),
    email,
    passwordHash,
    role: options.role || input.role || 'PLAYER',
    status: input.status || options.status || 'ACTIVE',
    emailVerified: String(options.emailVerified ?? input.emailVerified ?? ((input.status || options.status || 'ACTIVE') === 'ACTIVE' ? '1' : '0')),
    avatar: input.avatar || '',
    createdAt: input.createdAt || new Date().toISOString(),
  }

  await redis.multi()
    .hSet(`user:${id}`, user)
    .sAdd('users', id)
    .set(`index:username:${username}`, id)
    .set(`index:email:${email}`, id)
    .exec()

  return safeUser(user)
}

export async function updateUser(userId, input) {
  const current = await getUser(userId, true)
  const updates = {}

  if (input.displayName !== undefined) updates.displayName = String(input.displayName).trim()
  if (input.status !== undefined) updates.status = String(input.status)
  if (input.role !== undefined) updates.role = String(input.role)
  if (input.avatar !== undefined) updates.avatar = String(input.avatar)

  if (input.username !== undefined) {
    const username = normalizeUsername(input.username)
    const existing = await redis.get(`index:username:${username}`)
    if (existing && existing !== userId) throw new HttpError(409, 'Tên đăng nhập đã tồn tại')
    await redis.multi()
      .del(`index:username:${current.username}`)
      .set(`index:username:${username}`, userId)
      .exec()
    updates.username = username
  }

  if (input.email !== undefined) {
    const email = validateEmail(input.email)
    const existing = await redis.get(`index:email:${email}`)
    if (existing && existing !== userId) throw new HttpError(409, 'Email đã tồn tại')
    await redis.multi()
      .del(`index:email:${current.email}`)
      .set(`index:email:${email}`, userId)
      .exec()
    updates.email = email
  }

  if (input.password) updates.passwordHash = await bcrypt.hash(String(input.password), 10)
  if (Object.keys(updates).length) await redis.hSet(`user:${userId}`, updates)
  return getUser(userId)
}

export async function deleteUser(userId) {
  const user = await getUser(userId, true)
  const transaction = redis.multi()
    .del(`user:${userId}`)
    .sRem('users', userId)
    .del(`index:username:${user.username}`)
    .del(`index:email:${user.email}`)

  for await (const key of redis.scanIterator({ MATCH: 'leaderboard:*', COUNT: 100 })) {
    transaction.zRem(key, userId)
  }
  for await (const key of redis.scanIterator({ MATCH: 'session:*:players', COUNT: 100 })) {
    transaction.sRem(key, userId)
  }
  await transaction.exec()
  return { id: userId }
}
