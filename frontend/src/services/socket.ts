import { getToken } from './api'

export interface SocketLike {
  emit(event: string, payload?: unknown): void
  on(event: string, handler: (...args: any[]) => void): void
  off(event: string, handler?: (...args: any[]) => void): void
  disconnect(): void
}

declare global {
  interface Window {
    io?: (url: string, options?: Record<string, unknown>) => SocketLike
  }
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || `${window.location.protocol}//${window.location.hostname}:5000`
let socket: SocketLike | null = null
let clientPromise: Promise<boolean> | null = null

function loadClient() {
  if (window.io) return Promise.resolve(true)
  if (clientPromise) return clientPromise
  clientPromise = new Promise(resolve => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-quizrank-socket]')
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.io)), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = `${SOCKET_URL}/socket.io/socket.io.js`
    script.async = true
    script.dataset.quizrankSocket = 'true'
    script.onload = () => resolve(Boolean(window.io))
    script.onerror = () => resolve(false)
    document.head.appendChild(script)
  })
  return clientPromise
}

export async function getSocket(): Promise<SocketLike | null> {
  const token = getToken()
  if (!token) return null
  const loaded = await loadClient()
  if (!loaded || !window.io) return null
  if (!socket) {
    socket = window.io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    })
  }
  return socket
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}
