import type { Screen } from '../App'
import Header from '../components/Header'

interface Props { nav: (s: Screen) => void }

const stats = [
  { label: 'Tổng số trận', value: '142', icon: '🎮', color: '#6366F1' },
  { label: 'Tổng điểm', value: '48,350', icon: '⭐', color: '#F59E0B' },
  { label: 'Thứ hạng', value: '#12', icon: '🏆', color: '#22C55E' },
  { label: 'Tỷ lệ đúng', value: '78%', icon: '🎯', color: '#8B5CF6' },
]

const rooms = [
  { name: 'Lịch sử Việt Nam', code: 'VH001', topic: 'Lịch sử', players: 8, max: 15, questions: 20, time: '15 phút', status: 'WAITING' },
  { name: 'Toán học nâng cao', code: 'MT002', topic: 'Toán học', players: 12, max: 12, questions: 15, time: '10 phút', status: 'PLAYING' },
  { name: 'Văn học Việt Nam', code: 'VL003', topic: 'Văn học', players: 5, max: 10, questions: 25, time: '20 phút', status: 'WAITING' },
]

const topPlayers = [
  { rank: 1, name: 'Nam Kim', username: '@namkim', score: 98420, badge: '🥇' },
  { rank: 2, name: 'Thu Hang', username: '@thuhang', score: 87650, badge: '🥈' },
  { rank: 3, name: 'Duc Minh', username: '@duc.m', score: 75320, badge: '🥉' },
  { rank: 4, name: 'Lan Phuong', username: '@lanp', score: 68900, badge: '🏅' },
  { rank: 5, name: 'Bich Ngoc', username: '@bichngoc', score: 61200, badge: '🏅' },
]

const statusStyle: Record<string, { bg: string; text: string; label: string }> = {
  WAITING: { bg: 'rgba(34,197,94,0.1)', text: '#22C55E', label: '● Đang chờ' },
  PLAYING: { bg: 'rgba(99,102,241,0.1)', text: '#818CF8', label: '▶ Đang chơi' },
  FINISHED: { bg: 'rgba(100,116,139,0.1)', text: '#64748B', label: '■ Kết thúc' },
}

export default function PlayerHome({ nav }: Props) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      <Header nav={nav} current="home" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Hero */}
        <div className="rounded-2xl p-5 sm:p-8 mb-6 sm:mb-8 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #312E81 0%, #1E1B4B 60%, #0F172A 100%)', border: '1px solid #334155' }}>
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-8xl opacity-10 select-none">🏆</div>
          <div className="absolute top-4 right-40 w-32 h-32 rounded-full opacity-5"
            style={{ background: 'radial-gradient(circle, #818CF8, transparent)' }} />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4"
              style={{ backgroundColor: 'rgba(99,102,241,0.2)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)' }}>
              <span className="w-2 h-2 rounded-full bg-green-400 animate-live" />
              Real-time Leaderboard
            </div>
            <h1 className="text-3xl font-black text-white mb-3">
              Kiểm tra kiến thức,<br />
              <span style={{ color: '#818CF8' }}>cạnh tranh thứ hạng</span>
            </h1>
            <p className="mb-6 text-sm" style={{ color: '#94A3B8' }}>
              Tham gia các phòng chơi, trả lời nhanh để giành điểm tốc độ và leo top bảng xếp hạng toàn hệ thống.
            </p>
            <div className="flex gap-3 flex-wrap">
              <button onClick={() => nav('rooms')}
                className="px-6 py-2.5 rounded-xl font-semibold text-white text-sm transition-all"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                🎮 Tham gia phòng ngay
              </button>
              <button onClick={() => nav('leaderboard')}
                className="px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#F8FAFC', border: '1px solid #334155' }}>
                🏆 Xem bảng xếp hạng
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(s => (
            <div key={s.label} className="rounded-2xl p-5 transition-all"
              style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{s.icon}</span>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
              </div>
              <div className="text-2xl font-black text-white mb-1">{s.value}</div>
              <div className="text-xs" style={{ color: '#64748B' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Featured Rooms */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white">Phòng chơi nổi bật</h2>
              <button onClick={() => nav('rooms')} className="text-sm font-medium"
                style={{ color: '#6366F1' }}>Xem tất cả →</button>
            </div>
            <div className="space-y-3">
              {rooms.map(r => {
                const st = statusStyle[r.status]
                return (
                  <div key={r.code} className="rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all"
                    style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#4F46E5')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = '#334155')}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-white text-sm">{r.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: st.bg, color: st.text }}>{st.label}</span>
                      </div>
                      <div className="flex gap-3 text-xs flex-wrap" style={{ color: '#64748B' }}>
                        <span>📂 {r.topic}</span>
                        <span>👥 {r.players}/{r.max}</span>
                        <span>❓ {r.questions} câu</span>
                        <span>⏱ {r.time}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0">
                      <span className="font-mono text-xs px-2 py-1 rounded"
                        style={{ backgroundColor: '#0F172A', color: '#6366F1' }}>{r.code}</span>
                      <button onClick={() => nav('waiting')}
                        disabled={r.status === 'PLAYING' || r.players >= r.max}
                        className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white transition-all"
                        style={{
                          background: r.status !== 'WAITING' || r.players >= r.max
                            ? '#374151' : 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                          opacity: r.status !== 'WAITING' ? 0.5 : 1,
                        }}>
                        {r.players >= r.max ? 'Đầy' : r.status === 'PLAYING' ? 'Đang chơi' : 'Tham gia'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Top Players */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white">Top người chơi</h2>
              <button onClick={() => nav('leaderboard')} className="text-sm font-medium" style={{ color: '#6366F1' }}>Xem thêm →</button>
            </div>
            <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              {topPlayers.map((p, i) => (
                <div key={p.rank} className="flex items-center gap-3 px-4 py-3 transition-all"
                  style={{ borderBottom: i < topPlayers.length - 1 ? '1px solid #1E293B' : 'none' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#243044')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                  <span className="text-lg w-7 text-center">{p.badge}</span>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ background: i === 0 ? 'linear-gradient(135deg, #F59E0B, #D97706)' : i === 1 ? 'linear-gradient(135deg, #94A3B8, #64748B)' : i === 2 ? 'linear-gradient(135deg, #CD7C3A, #92400E)' : '#334155' }}>
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{p.name}</div>
                    <div className="text-xs" style={{ color: '#64748B' }}>{p.username}</div>
                  </div>
                  <div className="text-sm font-bold" style={{ color: '#22C55E' }}>{p.score.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
