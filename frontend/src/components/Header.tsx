import { useEffect, useRef, useState } from 'react'
import type { Screen } from '../App'
import { get, getStoredUser, post } from '../services/api'
import { applyTheme, listenPreferences, loadPreferences, savePreferences } from '../services/preferences'
import { getSocket } from '../services/socket'
import type { NotificationItem, NotificationPayload } from '../types/api'

interface Props { nav: (s: Screen) => void; current?: Screen }

const menuItems: { label: string; screen: Screen }[] = [
  { label: 'Phòng thi', screen: 'rooms' },
  { label: 'Bảng xếp hạng', screen: 'leaderboard' },
  { label: 'Lịch sử', screen: 'history' },
]

const accountMenu: { label: string; screen: Screen; danger?: boolean }[] = [
  { label: 'Hồ sơ cá nhân', screen: 'profile' },
  { label: 'Đổi mật khẩu', screen: 'change-password' },
  { label: 'Cài đặt', screen: 'settings' },
  { label: 'Đăng xuất', screen: 'logout', danger: true },
]

const notificationIcons: Record<string, string> = {
  rank: '↗', result: '🏆', session_opened: '＋', session_started: '▶', quiz_published: '▤', info: '●',
}

export default function Header({ nav, current }: Props) {
  const user = getStoredUser()
  const [accountOpen, setAccountOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState(loadPreferences().theme)
  const [notifications, setNotifications] = useState<NotificationPayload>({ unreadCount: 0, items: [] })
  const accountRef = useRef<HTMLDivElement>(null)
  const notificationRef = useRef<HTMLDivElement>(null)

  useEffect(() => listenPreferences(preferences => setTheme(preferences.theme)), [])
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false)
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) setNotificationOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  useEffect(() => {
    let disposed = false
    let activeSocket: Awaited<ReturnType<typeof getSocket>> = null
    const load = () => get<NotificationPayload>('/notifications?limit=20').then(data => !disposed && setNotifications(data)).catch(() => undefined)
    const onNew = (item: NotificationItem) => setNotifications(currentValue => ({
      unreadCount: currentValue.unreadCount + 1,
      items: [item, ...currentValue.items.filter(existing => existing.id !== item.id)].slice(0, 20),
    }))
    void load()
    void getSocket().then(socket => {
      if (disposed || !socket) return
      activeSocket = socket
      socket.on('notification:new', onNew)
    })
    return () => {
      disposed = true
      activeSocket?.off('notification:new', onNew)
    }
  }, [])

  const go = (screen: Screen) => {
    setAccountOpen(false)
    setNotificationOpen(false)
    nav(screen)
  }
  const search = () => {
    localStorage.setItem('quizrank-room-query', query.trim())
    go('rooms')
  }
  const toggleTheme = () => {
    const preferences = loadPreferences()
    const next = preferences.theme === 'dark' ? 'light' : 'dark'
    preferences.theme = next
    savePreferences(preferences)
    applyTheme(next)
    setTheme(next)
  }
  const openNotifications = async () => {
    const next = !notificationOpen
    setNotificationOpen(next)
    setAccountOpen(false)
    if (next && notifications.unreadCount > 0) {
      setNotifications(value => ({ ...value, unreadCount: 0, items: value.items.map(item => ({ ...item, read: true })) }))
      await post('/notifications/read').catch(() => undefined)
    }
  }
  const openNotification = async (item: NotificationItem) => {
    if (item.sessionId) localStorage.setItem('quizrank-session', item.sessionId)
    if (item.type === 'session_opened' || item.type === 'session_started') {
      try {
        await post(`/sessions/${item.sessionId}/join`)
        window.location.href = `${window.location.origin}/?screen=${item.type === 'session_started' ? 'quiz' : 'waiting'}`
      } catch {
        go('rooms')
      }
      return
    }
    if (item.type === 'rank' || item.type === 'result') {
      window.location.href = `${window.location.origin}/?screen=leaderboard`
      return
    }
    if (item.type === 'quiz_published') {
      const quizTitle = String(item.metadata?.quizTitle || '')
      if (quizTitle) localStorage.setItem('quizrank-room-query', quizTitle)
    }
    go('rooms')
  }


  return <header className="rr-header">
    <div className="rr-header-inner">
      <button onClick={() => go('home')} className="flex items-center gap-2.5 shrink-0" aria-label="Về trang chủ RankRush">
        <div className="rr-brand-mark" aria-hidden="true">⚡</div>
        <div className="hidden sm:block text-left">
          <div className="font-black text-[17px] leading-none rr-title">RankRush</div>
          <div className="text-[10px] rr-subtitle mt-1">Trắc nghiệm và xếp hạng</div>
        </div>
      </button>

      <div className="hidden lg:flex flex-1 justify-center px-4">
        <form onSubmit={event => { event.preventDefault(); search() }} className="w-full max-w-md relative rr-search-form">
          <svg className="rr-search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <input
            name="room-search"
            autoComplete="off"
            value={query}
            onChange={event => setQuery(event.target.value)}
            className="rr-input rr-search-input h-11 min-h-0 text-sm"
            placeholder="Tìm phòng thi, chủ đề hoặc mã phòng..."
            aria-label="Tìm kiếm phòng thi"
          />
        </form>
      </div>

      <nav className="hidden md:flex items-center gap-1 ml-auto lg:ml-0">
        {menuItems.map(item => <button key={item.screen} onClick={() => go(item.screen)} className={`rr-nav-link ${current === item.screen ? 'active' : ''}`}>{item.label}</button>)}
      </nav>

      <button onClick={() => go(user?.role === 'ADMIN' ? 'admin' : 'rooms')} className="hidden xl:inline-flex px-4 py-2.5 rr-btn-success text-sm whitespace-nowrap">
        {user?.role === 'ADMIN' ? 'Trang quản trị' : 'Khám phá phòng thi'}
      </button>

      <button type="button" onClick={toggleTheme} className="w-10 h-10 rr-btn-secondary rounded-full" title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} aria-label="Đổi giao diện sáng tối">
        {theme === 'dark' ? '☀' : '☾'}
      </button>

      <div className="relative" ref={notificationRef}>
        <button onClick={openNotifications} className="w-10 h-10 rounded-full grid place-items-center rr-icon-button relative" aria-label={`Thông báo${notifications.unreadCount ? `, ${notifications.unreadCount} chưa đọc` : ''}`}>
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {notifications.unreadCount > 0 && <span className="rr-notification-dot">{notifications.unreadCount > 9 ? '9+' : notifications.unreadCount}</span>}
        </button>
        {notificationOpen && <div className="absolute right-0 top-12 w-[min(390px,calc(100vw-20px))] rr-card overflow-hidden animate-rank rr-notification-panel">
          <div className="px-4 py-3 border-b rr-divider flex items-center justify-between"><div><b className="text-sm">Thông báo thời gian thực</b><p className="text-[11px] rr-subtitle mt-0.5">Cập nhật mới về thứ hạng và phòng thi</p></div>{notifications.unreadCount > 0 && <span className="rr-pill bg-red-50 text-red-600">{notifications.unreadCount} mới</span>}</div>
          <div className="max-h-[430px] overflow-auto">
            {notifications.items.map(item => <button key={item.id} onClick={() => openNotification(item)} className="w-full px-4 py-3 flex gap-3 border-b rr-divider text-left hover:bg-[var(--rr-card-soft)] transition-colors">
              <div className="w-10 h-10 rounded-xl rr-muted-card grid place-items-center text-[#5B4CF5] font-black shrink-0">{notificationIcons[item.type] || '●'}</div>
              <div className="min-w-0 flex-1"><p className="text-sm font-bold leading-5">{item.title}</p>{item.message && <p className="text-xs rr-subtitle mt-1 line-clamp-2">{item.message}</p>}<p className="text-[11px] rr-subtitle mt-1.5">{relativeTime(item.createdAt)}</p></div>
              {!item.read && <span className="w-2 h-2 rounded-full bg-[#5B4CF5] mt-2 shrink-0" />}
            </button>)}
            {!notifications.items.length && <div className="p-8 text-center rr-subtitle text-sm">Chưa có thông báo. Kết quả xếp hạng và phòng mới sẽ xuất hiện tại đây.</div>}
          </div>
        </div>}
      </div>

      <div className="relative" ref={accountRef}>
        <button onClick={() => { setAccountOpen(value => !value); setNotificationOpen(false) }} className="rr-avatar w-10 h-10 text-xs" aria-label="Tài khoản">
          {(user?.displayName || 'RR').slice(0,2).toUpperCase()}
        </button>
        {accountOpen && <div className="absolute right-0 top-12 w-64 rr-card overflow-hidden animate-rank">
          <div className="p-4 border-b rr-divider"><div className="font-bold text-sm">{user?.displayName}</div><div className="text-xs rr-subtitle mt-1">@{user?.username} · {user?.role}</div></div>
          <div className="py-1.5">{accountMenu.map(item => <button key={item.screen} onClick={() => go(item.screen)} className="w-full px-4 py-2.5 text-sm text-left hover:bg-[var(--rr-card-soft)]" style={{ color: item.danger ? '#EF4444' : undefined }}>{item.label}</button>)}</div>
        </div>}
      </div>
    </div>
  </header>
}

function relativeTime(value: string) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime())
  const minutes = Math.floor(elapsed / 60_000)
  if (minutes < 1) return 'Vừa xong'
  if (minutes < 60) return `${minutes} phút trước`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} giờ trước`
  return new Date(value).toLocaleDateString('vi-VN')
}
