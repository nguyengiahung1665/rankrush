import { useState, useEffect } from 'react'
import type { Screen } from '../App'

interface Props { nav: (s: Screen) => void }

const players = [
  { name: 'Anh Nguyen', username: '@anh.ng', ready: true, isYou: true },
  { name: 'Nam Kim', username: '@namkim', ready: true, isYou: false },
  { name: 'Thu Hang', username: '@thuhang', ready: false, isYou: false },
  { name: 'Duc Minh', username: '@duc.m', ready: true, isYou: false },
  { name: 'Lan Phuong', username: '@lanp', ready: false, isYou: false },
  { name: 'Van Anh', username: '@vananh', ready: true, isYou: false },
  { name: 'Hoang Long', username: '@hoanglong', ready: false, isYou: false },
  { name: 'Bich Ngoc', username: '@bichngoc', ready: true, isYou: false },
]

export default function WaitingRoom({ nav }: Props) {
  const [ready, setReady] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [events, setEvents] = useState([
    { text: 'Nam Kim đã tham gia phòng', time: '14:25:10', type: 'join' },
    { text: 'Thu Hang đã tham gia phòng', time: '14:25:23', type: 'join' },
    { text: 'Duc Minh đã sẵn sàng', time: '14:25:45', type: 'ready' },
  ])

  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c! - 1), 1000)
      return () => clearTimeout(t)
    } else if (countdown === 0) {
      nav('quiz')
    }
  }, [countdown, nav])

  const handleReady = () => {
    setReady(true)
    setEvents(e => [...e, { text: 'Bạn đã sẵn sàng!', time: new Date().toLocaleTimeString('vi-VN'), type: 'ready' }])
    setTimeout(() => {
      setEvents(e => [...e, { text: 'Trò chơi sắp bắt đầu...', time: new Date().toLocaleTimeString('vi-VN'), type: 'start' }])
      setCountdown(3)
    }, 2000)
  }

  const handleCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b"
        style={{ backgroundColor: '#111827', borderColor: '#1E293B' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>Q</div>
          <span className="font-bold text-white">RankRush</span>
        </div>
        <div className="text-sm font-medium" style={{ color: '#94A3B8' }}>Phòng chờ</div>
        <button onClick={() => nav('rooms')} className="text-sm px-3 py-1.5 rounded-lg"
          style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}>
          ← Rời phòng
        </button>
      </div>

      {/* Countdown overlay */}
      {countdown !== null && countdown > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(8px)' }}>
          <div className="text-center animate-rank">
            <div className="text-xs font-semibold mb-4 tracking-widest" style={{ color: '#94A3B8' }}>TRÒ CHƠI BẮT ĐẦU TRONG</div>
            <div className="text-9xl font-black" style={{ color: '#6366F1', textShadow: '0 0 60px rgba(99,102,241,0.6)' }}>{countdown}</div>
            <div className="mt-4 text-sm" style={{ color: '#64748B' }}>Chuẩn bị sẵn sàng!</div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-5 gap-6">
        {/* Left: Room info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl p-6" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <h2 className="text-xl font-black text-white mb-4">Lịch sử Việt Nam</h2>

            {/* Room code */}
            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl" style={{ backgroundColor: '#0F172A' }}>
              <div>
                <div className="text-xs mb-0.5" style={{ color: '#64748B' }}>Mã phòng</div>
                <div className="text-2xl font-black tracking-widest" style={{ color: '#6366F1' }}>VH001</div>
              </div>
              <button onClick={handleCopy} className="ml-auto text-xs px-3 py-1.5 rounded-lg transition-all"
                style={{ backgroundColor: copied ? 'rgba(34,197,94,0.2)' : '#1E293B', color: copied ? '#22C55E' : '#94A3B8', border: '1px solid #334155' }}>
                {copied ? '✓ Đã sao chép' : '📋 Sao chép'}
              </button>
            </div>

            {/* Info */}
            {[
              ['📋 Bộ câu hỏi', 'Lịch sử VN tập 1'],
              ['❓ Số câu', '20 câu hỏi'],
              ['⏱ Thời gian', '15 phút làm bài'],
              ['⭐ Điểm cơ bản', '100 điểm/câu'],
              ['🚀 Điểm tốc độ', 'Tối đa +50 điểm'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm py-2 border-b" style={{ borderColor: '#334155' }}>
                <span style={{ color: '#64748B' }}>{k}</span>
                <span className="font-medium text-white">{v}</span>
              </div>
            ))}

            {/* Status */}
            <div className="mt-5 flex items-center gap-2 p-3 rounded-xl"
              style={{ backgroundColor: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <div className="w-2 h-2 rounded-full animate-live" style={{ backgroundColor: '#6366F1' }} />
              <span className="text-sm" style={{ color: '#818CF8' }}>Đang chờ quản trị viên bắt đầu</span>
            </div>

            {/* Actions */}
            <div className="mt-5 space-y-3">
              {!ready ? (
                <button onClick={handleReady}
                  className="w-full py-3 rounded-xl font-semibold text-white transition-all animate-glow"
                  style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}>
                  ✓ Sẵn sàng
                </button>
              ) : (
                <div className="w-full py-3 rounded-xl font-semibold text-center"
                  style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)' }}>
                  ✓ Đã sẵn sàng!
                </div>
              )}
              <button onClick={() => nav('rooms')} className="w-full py-2.5 rounded-xl font-medium text-sm"
                style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                ✕ Rời phòng
              </button>
            </div>
          </div>

          {/* Live Events */}
          <div className="rounded-2xl p-4" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <h3 className="text-sm font-semibold text-white mb-3">Hoạt động phòng</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {events.map((e, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <span className="shrink-0 mt-0.5"
                    style={{ color: e.type === 'join' ? '#22C55E' : e.type === 'ready' ? '#6366F1' : '#F59E0B' }}>
                    {e.type === 'join' ? '→' : e.type === 'ready' ? '✓' : '▶'}
                  </span>
                  <span style={{ color: '#94A3B8' }}>{e.text}</span>
                  <span className="ml-auto shrink-0" style={{ color: '#475569' }}>{e.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Players */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">Người chơi</h2>
            <span className="text-sm px-3 py-1 rounded-full"
              style={{ backgroundColor: 'rgba(99,102,241,0.1)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.2)' }}>
              {players.length}/15 người
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {players.map((p, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-xl transition-all"
                style={{
                  backgroundColor: p.isYou ? 'rgba(99,102,241,0.12)' : '#1E293B',
                  border: `1px solid ${p.isYou ? 'rgba(99,102,241,0.4)' : '#334155'}`,
                }}>
                <div className="relative">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: p.isYou ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : '#334155' }}>
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
                    style={{ backgroundColor: '#22C55E', borderColor: '#1E293B' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">{p.name}</span>
                    {i === 0 && <span className="text-sm">👑</span>}
                    {p.isYou && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#6366F1', color: 'white' }}>Bạn</span>}
                  </div>
                  <div className="text-xs" style={{ color: '#64748B' }}>{p.username}</div>
                </div>
                <div className="text-xs font-medium px-2 py-1 rounded-full"
                  style={{
                    backgroundColor: p.ready ? 'rgba(34,197,94,0.1)' : 'rgba(100,116,139,0.1)',
                    color: p.ready ? '#22C55E' : '#64748B',
                  }}>
                  {p.ready ? '✓ Sẵn sàng' : '⋯ Chờ'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
