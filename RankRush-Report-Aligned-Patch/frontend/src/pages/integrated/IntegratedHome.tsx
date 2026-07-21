import { useEffect, useState } from 'react'
import type { Screen } from '../../App'
import Header from '../../components/Header'
import { get, post } from '../../services/api'
import type { GameSession, LeaderboardPayload, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; user: User; onSelectSession: (id: string) => void }

const gradients = [
  'linear-gradient(135deg,#FFD978,#F59E0B)',
  'linear-gradient(135deg,#93C5FD,#2563EB)',
  'linear-gradient(135deg,#D8B4FE,#9333EA)',
  'linear-gradient(135deg,#86EFAC,#10B981)',
]

export default function IntegratedHome({ nav, user, onSelectSession }: Props) {
  const [sessions, setSessions] = useState<GameSession[]>([])
  const [board, setBoard] = useState<LeaderboardPayload | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    get<GameSession[]>('/sessions').then(data => {
      setSessions(data)
      const first = data.find(item => item.status !== 'FINISHED') || data[0]
      if (first) get<LeaderboardPayload>(`/leaderboards/${first.id}/top10`).then(setBoard).catch(() => undefined)
    }).catch(err => setError(err instanceof Error ? err.message : 'Không tải được dữ liệu'))
  }, [])

  const join = async (session: GameSession) => {
    try {
      await post(`/sessions/${session.id}/join`)
      onSelectSession(session.id)
      nav(session.status === 'PLAYING' ? 'quiz' : 'waiting')
    } catch (err) { setError(err instanceof Error ? err.message : 'Không thể tham gia') }
  }

  const activeSessions = sessions.filter(item => item.status !== 'FINISHED')
  return <div className="app-page">
    <Header nav={nav} current="home" />
    <main className="page-wrap">
      {error && <div className="rr-alert-error mb-5">{error}</div>}

      <section className="rr-card rr-hero">
        <div className="rr-hero-copy">
          <div className="rr-pill bg-emerald-50 text-emerald-700 w-fit">● Redis + Socket.IO đang sẵn sàng</div>
          <h1 className="rr-title rr-hero-title mt-6">Xin chào, {user.displayName}!<br/><span className="text-[#5B4CF5]">Chinh phục thử thách hôm nay.</span></h1>
          <p className="rr-subtitle mt-5 max-w-2xl text-[15px] sm:text-base leading-7">Khám phá phòng thi, làm bài theo tốc độ riêng và theo dõi thứ hạng cập nhật trực tiếp mà không cần tải lại trang.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <button onClick={() => nav('rooms')} className="px-6 py-3 rr-btn-primary">Khám phá phòng thi</button>
            <button onClick={() => nav('leaderboard')} className="px-6 py-3 rr-btn-secondary">Xem bảng xếp hạng</button>
            {user.role === 'ADMIN' && <button onClick={() => nav('admin')} className="px-6 py-3 rr-btn-success">Trang quản trị</button>}
          </div>
        </div>

        <div className="rr-hero-visual">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle,#fff 1px,transparent 1.5px)', backgroundSize: '25px 25px' }} />
          <div className="rr-card rr-hero-board p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><div className="rr-title text-lg">Bảng xếp hạng trực tiếp</div><div className="text-xs text-emerald-600 font-semibold mt-1">● LIVE · ZREVRANGE</div></div><span className="rr-pill bg-emerald-50 text-emerald-700">LIVE</span></div>
            <div className="space-y-2.5 mt-5">{(board?.top10 || []).slice(0,5).map((row,index) => <div key={row.userId} className="flex items-center gap-3 rr-muted-card px-3 py-2.5">
              <span className="font-black w-7 text-[#5B4CF5]">#{row.rank}</span>
              <div className="rr-avatar w-9 h-9 text-[10px]" style={{ background: ['#5B4CF5','#10B981','#F59E0B','#3B82F6','#EC4899'][index % 5] }}>{row.displayName.slice(0,2).toUpperCase()}</div>
              <div className="min-w-0 flex-1"><div className="font-bold text-sm truncate">{row.displayName}</div><div className="text-[11px] rr-subtitle truncate">@{row.username}</div></div>
              <b className="text-emerald-600">{row.score}</b>
            </div>)}
            {!board?.top10.length && <div className="rr-muted-card p-6 text-center rr-subtitle text-sm">Đang lấy dữ liệu bảng xếp hạng...</div>}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="rr-section-head">
          <div><h2 className="rr-title text-2xl sm:text-3xl">Phòng thi nổi bật</h2><p className="rr-subtitle mt-2">Chọn một chủ đề và bắt đầu thử thách.</p></div>
          <button onClick={() => nav('rooms')} className="text-[#5B4CF5] font-semibold text-sm">Xem tất cả →</button>
        </div>

        <div className="rr-room-grid">
          {activeSessions.slice(0,6).map((session,index) => <article key={session.id} className="rr-card rr-room-card">
            <div className="rr-room-cover" style={{ background: gradients[index % gradients.length] }}><span className="absolute right-4 top-4 rr-pill bg-slate-900/80 text-white">{session.roomCode}</span></div>
            <div className="rr-room-body">
              <div className="flex items-center gap-2"><span className="rr-pill bg-amber-50 text-amber-700">{session.quiz.category}</span><span className="text-xs rr-subtitle">{session.quiz.questionCount} câu</span></div>
              <h3 className="rr-title text-xl mt-4 leading-snug">{session.name}</h3>
              <p className="rr-subtitle text-sm mt-2 line-clamp-2">{session.quiz.title}</p>
              <div className="grid grid-cols-3 gap-2 mt-5"><Metric value={`${session.playerCount}/${session.maxPlayers}`} label="Người chơi"/><Metric value={`${session.quiz.questionTimeSeconds}s`} label="Mỗi câu"/><Metric value={session.quiz.questionCount} label="Câu hỏi"/></div>
              <div className="flex items-center justify-between gap-3 mt-auto pt-5 border-t rr-divider">
                <Status value={session.status}/>
                <button disabled={session.status === 'FINISHED'} onClick={() => join(session)} className="px-4 py-2.5 rr-btn-primary text-sm disabled:opacity-40">{session.status === 'PLAYING' ? 'Vào thi' : 'Tham gia ngay'}</button>
              </div>
            </div>
          </article>)}
        </div>
        {!activeSessions.length && <div className="rr-card p-12 text-center"><h3 className="rr-title">Chưa có phòng đang mở</h3><p className="rr-subtitle text-sm mt-2">Hãy quay lại sau hoặc liên hệ quản trị viên.</p></div>}
      </section>
    </main>
  </div>
}

function Metric({ value, label }: { value: string | number; label: string }) { return <div className="rr-muted-card p-3 text-center"><div className="font-black text-[#5B4CF5]">{value}</div><div className="text-[10px] rr-subtitle mt-1">{label}</div></div> }
function Status({ value }: { value: GameSession['status'] }) {
  const config = value === 'WAITING' ? ['Đang chờ','#10B981','#ECFDF5'] : value === 'PLAYING' ? ['Đang thi','#EF4444','#FFF1F2'] : ['Đã kết thúc','#64748B','#F1F5F9']
  return <span className="rr-pill" style={{ color: config[1], background: config[2] }}>● {config[0]}</span>
}
