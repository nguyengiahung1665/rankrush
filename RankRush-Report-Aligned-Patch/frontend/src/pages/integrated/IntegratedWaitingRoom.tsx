import { useEffect, useState } from 'react'
import type { Screen } from '../../App'
import { get, post } from '../../services/api'
import { getSocket } from '../../services/socket'
import type { GameSession, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; sessionId: string; user: User }

export default function IntegratedWaitingRoom({ nav, sessionId, user }: Props) {
  const [session, setSession] = useState<GameSession | null>(null)
  const [players, setPlayers] = useState<User[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [joinUrl, setJoinUrl] = useState('')

  const load = async () => {
    try {
      const [sessionData, playerData] = await Promise.all([get<GameSession>(`/sessions/${sessionId}`), get<User[]>(`/sessions/${sessionId}/players`)])
      setSession(sessionData); setPlayers(playerData); if (sessionData.status === 'PLAYING') nav('quiz')
      setJoinUrl(`${window.location.origin}/?screen=rooms&code=${encodeURIComponent(sessionData.roomCode)}`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Không tải được phòng') }
  }
  useEffect(() => {
    void load()
    let disposed = false
    let activeSocket: Awaited<ReturnType<typeof getSocket>> = null
    const refresh = () => void load()
    const started = () => nav('quiz')
    void getSocket().then(socket => {
      if (disposed || !socket) return
      activeSocket = socket
      socket.emit('session:join', { sessionId })
      socket.on('player:joined', refresh)
      socket.on('session:started', started)
    })
    return () => {
      disposed = true
      activeSocket?.off('player:joined', refresh)
      activeSocket?.off('session:started', started)
      activeSocket?.emit('session:leave', { sessionId })
    }
  }, [sessionId])
  const start = async () => { try { await post(`/sessions/${sessionId}/start`); nav('quiz') } catch (err) { setError(err instanceof Error ? err.message : 'Không thể bắt đầu') } }

  if (!session) return <div className="app-page grid place-items-center"><div className="rr-card p-8 text-center"><div className="w-11 h-11 mx-auto rounded-full border-4 border-[#5B4CF5] border-t-transparent animate-spin"/><p className="rr-subtitle mt-4">Đang tải phòng từ Redis...</p></div></div>

  return <div className="app-page">
    <header className="rr-header"><div className="rr-header-inner justify-between"><button onClick={() => nav('rooms')} className="text-sm font-semibold rr-subtitle hover:text-[#5B4CF5]">← Danh sách phòng</button><div className="flex items-center gap-2"><div className="rr-brand-mark w-9 h-9">⚡</div><b className="rr-title">RankRush</b></div><span className="rr-pill bg-emerald-50 text-emerald-700">● Socket.IO</span></div></header>
    <main className="page-wrap">
      {error && <div className="rr-alert-error mb-5">{error}</div>}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 mb-6"><div><div className="flex flex-wrap items-center gap-2"><span className="rr-pill bg-slate-900 text-white rr-room-code">{session.roomCode}</span><span className="rr-pill bg-emerald-50 text-emerald-700">● Đã kết nối máy chủ</span></div><h1 className="rr-title text-3xl sm:text-4xl mt-4">{session.name}</h1><p className="rr-subtitle mt-2">{session.quiz.title}</p></div><button onClick={() => { navigator.clipboard?.writeText(session.roomCode); setCopied(true); setTimeout(() => setCopied(false),1500) }} className="px-5 py-2.5 rr-btn-secondary">{copied ? '✓ Đã sao chép' : 'Sao chép mã phòng'}</button></div>

      <section className="rr-card p-7 sm:p-11 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F0EEFF] text-[#5B4CF5] grid place-items-center text-2xl font-black">•••</div>
        <h2 className="rr-title text-2xl sm:text-3xl mt-5">Chuẩn bị bắt đầu</h2><p className="rr-subtitle mt-2">Chờ quản trị viên mở lượt thi. Mỗi người sẽ làm bài theo tiến độ riêng.</p>
        <div className="h-2 max-w-md mx-auto rounded-full bg-slate-100 mt-6 overflow-hidden"><div className="h-full w-1/2 rounded-full bg-[#5B4CF5] animate-pulse" /></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto mt-8"><Metric value={session.quiz.questionCount} label="Số câu"/><Metric value={`${Math.ceil(Number(session.quiz.duration || 0)/60)} phút`} label="Thời lượng gợi ý"/><Metric value={`${session.playerCount}/${session.maxPlayers}`} label="Người chơi"/><Metric value="Cá nhân" label="Tiến độ làm bài"/></div>
        <div className="grid md:grid-cols-[1fr_auto] gap-5 items-center max-w-3xl mx-auto mt-6"><div className="rr-alert-info text-sm text-left">Sau khi bắt đầu, người chơi tự chuyển câu. Hệ thống ghi riêng thời điểm bắt đầu, thời điểm kết thúc và tổng thời gian hoàn thành. Chia sẻ mã hoặc quét QR để vào phòng.</div>{joinUrl&&<div className="rr-card-flat p-3 text-center"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(joinUrl)}`} alt={`QR tham gia phòng ${session.roomCode}`} className="w-28 h-28 mx-auto"/><div className="text-[11px] rr-subtitle mt-1">Quét để tham gia</div></div>}</div>
        {user.role === 'ADMIN' ? <button onClick={start} className="mt-6 px-8 py-3 rr-btn-success">Bắt đầu trò chơi</button> : <button onClick={() => setReady(value => !value)} className={`mt-6 px-8 py-3 ${ready ? 'rr-btn-success' : 'rr-btn-primary'}`}>{ready ? '✓ Đã sẵn sàng' : 'Tôi đã sẵn sàng'}</button>}
      </section>

      <section className="mt-8"><div className="rr-section-head"><div><h2 className="rr-title text-2xl">Người chơi đã tham gia</h2><p className="rr-subtitle text-sm mt-1">Danh sách cập nhật theo thời gian thực.</p></div><b className="rr-subtitle text-sm">{players.length}/{session.maxPlayers}</b></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{players.map((player,index) => <div key={player.id} className="rr-card-flat p-4 flex items-center gap-3" style={{ borderColor: player.id === user.id ? '#5B4CF5' : undefined }}><div className="rr-avatar w-11 h-11 text-xs" style={{ background: ['#3B82F6','#10B981','#8B5CF6','#F59E0B','#EC4899'][index%5] }}>{player.displayName.slice(0,2).toUpperCase()}</div><div className="min-w-0"><div className="font-bold truncate">{player.displayName}{player.id === user.id ? ' (Bạn)' : ''}</div><div className="text-xs rr-subtitle mt-1">@{player.username}</div></div><span className="ml-auto rr-pill bg-emerald-50 text-emerald-700">Online</span></div>)}</div>
      </section>
    </main>
  </div>
}
function Metric({ value, label }: { value: string | number; label: string }) { return <div className="rr-muted-card p-4"><b className="text-[#5B4CF5] text-lg">{value}</b><div className="text-xs rr-subtitle mt-1">{label}</div></div> }
