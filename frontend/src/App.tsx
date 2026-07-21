import { useEffect, useState } from 'react'
import IntegratedHistory from './pages/integrated/IntegratedHistory'
import IntegratedProfile from './pages/integrated/IntegratedProfile'
import IntegratedChangePassword from './pages/integrated/IntegratedChangePassword'
import SettingsPage from './pages/SettingsPage'
import IntegratedAdmin from './pages/integrated/IntegratedAdmin'
import IntegratedHome from './pages/integrated/IntegratedHome'
import IntegratedLeaderboard from './pages/integrated/IntegratedLeaderboard'
import IntegratedLogin from './pages/integrated/IntegratedLogin'
import IntegratedQuizGame from './pages/integrated/IntegratedQuizGame'
import IntegratedResult from './pages/integrated/IntegratedResult'
import IntegratedRooms from './pages/integrated/IntegratedRooms'
import IntegratedWaitingRoom from './pages/integrated/IntegratedWaitingRoom'
import { clearAuth, getStoredUser } from './services/api'
import { disconnectSocket } from './services/socket'
import type { AuthData, User } from './types/api'
import { applyStoredPreferences } from './services/preferences'

export type Screen =
  | 'login' | 'home' | 'rooms' | 'waiting' | 'quiz' | 'leaderboard' | 'result'
  | 'admin' | 'history' | 'profile' | 'change-password' | 'settings' | 'logout'

const screens: Screen[] = ['login','home','rooms','waiting','quiz','leaderboard','result','admin','history','profile','change-password','settings','logout']

function initialScreen(user: User | null): Screen {
  const query = new URLSearchParams(window.location.search).get('screen') as Screen | null
  if (query && screens.includes(query)) return user ? query : 'login'
  const saved = sessionStorage.getItem('quizrank-screen') as Screen | null
  return user && saved && screens.includes(saved) ? saved : user ? (user.role === 'ADMIN' ? 'admin' : 'home') : 'login'
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => getStoredUser())
  const [screen, setScreen] = useState<Screen>(() => initialScreen(getStoredUser()))
  const [sessionId, setSessionIdState] = useState(() => localStorage.getItem('quizrank-session') || 'S002')

  useEffect(() => { applyStoredPreferences() }, [])
  useEffect(() => { sessionStorage.setItem('quizrank-screen', screen) }, [screen])

  const setSessionId = (id: string) => {
    localStorage.setItem('quizrank-session', id)
    setSessionIdState(id)
  }

  const nav = (next: Screen) => {
    if (next === 'logout') {
      clearAuth(); disconnectSocket(); setUser(null); setScreen('login'); return
    }
    if (!user && next !== 'login') { setScreen('login'); return }
    if (next === 'admin' && user?.role !== 'ADMIN') { setScreen('home'); return }
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onAuth = (auth: AuthData) => {
    setUser(auth.user)
    setScreen(auth.user.role === 'ADMIN' ? 'admin' : 'home')
  }

  if (!user || screen === 'login') return <IntegratedLogin onAuth={onAuth} />

  return <div className="min-h-screen font-sans app-page">
    {screen === 'home' && <IntegratedHome nav={nav} user={user} onSelectSession={setSessionId} />}
    {screen === 'rooms' && <IntegratedRooms nav={nav} onSelectSession={setSessionId} />}
    {screen === 'waiting' && <IntegratedWaitingRoom nav={nav} sessionId={sessionId} user={user} />}
    {screen === 'quiz' && <IntegratedQuizGame nav={nav} sessionId={sessionId} user={user} />}
    {screen === 'leaderboard' && <IntegratedLeaderboard nav={nav} user={user} sessionId={sessionId} onSelectSession={setSessionId} />}
    {screen === 'result' && <IntegratedResult nav={nav} user={user} sessionId={sessionId} />}
    {screen === 'admin' && <IntegratedAdmin nav={nav} user={user} onSelectSession={setSessionId} />}
    {screen === 'history' && <IntegratedHistory nav={nav} />}
    {screen === 'profile' && <IntegratedProfile nav={nav} user={user} onUserChange={setUser} />}
    {screen === 'change-password' && <IntegratedChangePassword nav={nav} />}
    {screen === 'settings' && <SettingsPage nav={nav} />}
  </div>
}
