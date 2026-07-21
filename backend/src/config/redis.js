import 'dotenv/config'
import { createClient } from 'redis'

const url = process.env.REDIS_URL || 'redis://localhost:6379'

export const redis = createClient({ url })
export const publisher = redis.duplicate()
export const subscriber = redis.duplicate()

for (const [name, client] of [['redis', redis], ['publisher', publisher], ['subscriber', subscriber]]) {
  client.on('error', error => console.error(`[${name}]`, error.message))
}

export async function connectRedis() {
  if (!redis.isOpen) await redis.connect()
  if (!publisher.isOpen) await publisher.connect()
  if (!subscriber.isOpen) await subscriber.connect()
}

export async function closeRedis() {
  for (const client of [subscriber, publisher, redis]) {
    if (client.isOpen) await client.quit()
  }
}
