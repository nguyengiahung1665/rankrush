export type ThemeMode = 'light' | 'dark'

export interface UserPreferences {
  theme: ThemeMode
  language: 'vi' | 'en'
  timezone: string
  soundEffects: boolean
  rankChangeNotif: boolean
  gameStartNotif: boolean
  emailNotif: boolean
  pushNotif: boolean
  showOnlineStatus: boolean
  showRank: boolean
  publicProfile: boolean
  wsEnabled: boolean
  reconnectInterval: string
  leaderboardUpdate: string
  showRankChangeToast: boolean
  confirmBeforeLeave: boolean
  autoReady: boolean
  showSpeedBonus: boolean
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  language: 'vi',
  timezone: 'Asia/Ho_Chi_Minh',
  soundEffects: true,
  rankChangeNotif: true,
  gameStartNotif: true,
  emailNotif: false,
  pushNotif: true,
  showOnlineStatus: true,
  showRank: true,
  publicProfile: true,
  wsEnabled: true,
  reconnectInterval: '5',
  leaderboardUpdate: '1',
  showRankChangeToast: true,
  confirmBeforeLeave: true,
  autoReady: false,
  showSpeedBonus: true,
}

const KEY = 'quizrank-preferences-v1'
const EVENT = 'quizrank:preferences-changed'

export function loadPreferences(): UserPreferences {
  const raw = localStorage.getItem(KEY)
  if (!raw) return { ...DEFAULT_PREFERENCES }
  try {
    const parsed = JSON.parse(raw) as Partial<UserPreferences>
    return { ...DEFAULT_PREFERENCES, ...parsed }
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

export function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export function applyStoredPreferences() {
  const preferences = loadPreferences()
  applyTheme(preferences.theme)
  document.documentElement.lang = preferences.language
  return preferences
}

export function savePreferences(preferences: UserPreferences) {
  localStorage.setItem(KEY, JSON.stringify(preferences))
  applyTheme(preferences.theme)
  document.documentElement.lang = preferences.language
  window.dispatchEvent(new CustomEvent<UserPreferences>(EVENT, { detail: preferences }))
}

export function resetPreferences() {
  const next = { ...DEFAULT_PREFERENCES }
  savePreferences(next)
  return next
}

export function listenPreferences(listener: (preferences: UserPreferences) => void) {
  const handler = (event: Event) => listener((event as CustomEvent<UserPreferences>).detail)
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}
