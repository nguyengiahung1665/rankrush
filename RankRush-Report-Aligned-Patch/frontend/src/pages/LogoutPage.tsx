import { useState, useEffect } from 'react'
import type { Screen } from '../App'

interface Props { nav: (s: Screen) => void }

export default function LogoutPage({ nav }: Props) {
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)

  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) { nav('login'); return }
    const t = setTimeout(() => setCountdown(c => c! - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown, nav])

  const handleLogout = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setCountdown(3)
    }, 1200)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6"
      style={{ backgroundColor: '#0F172A' }}>

      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #EF4444, transparent)' }} />
      </div>

      <div className="relative w-full max-w-md text-center">
        {countdown !== null ? (
          /* ── Success state ── */
          <div className="animate-rank">
            <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))', border: '2px solid rgba(99,102,241,0.3)' }}>
              👋
            </div>
            <h2 className="text-3xl font-black text-white mb-2">Hẹn gặp lại!</h2>
            <p className="mb-8" style={{ color: '#64748B' }}>
              Bạn đã đăng xuất thành công. Chuyển hướng về trang đăng nhập trong{' '}
              <span className="font-black" style={{ color: '#6366F1' }}>{countdown}</span> giây...
            </p>
            {/* Progress bar */}
            <div className="h-1.5 rounded-full mb-6 overflow-hidden mx-auto max-w-48" style={{ backgroundColor: '#1E293B' }}>
              <div className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${((3 - countdown) / 3) * 100}%`, background: 'linear-gradient(90deg, #6366F1, #8B5CF6)' }} />
            </div>
            <button onClick={() => nav('login')}
              className="px-8 py-3 rounded-xl font-semibold text-white text-sm"
              style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
              Đăng nhập ngay
            </button>
          </div>
        ) : (
          /* ── Confirm state ── */
          <div>
            {/* Logo */}
            <div className="flex items-center justify-center gap-2 mb-8">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-xl"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', boxShadow: '0 0 24px rgba(99,102,241,0.3)' }}>Q</div>
              <span className="font-black text-white text-xl">RankRush</span>
            </div>

            {/* Card */}
            <div className="rounded-2xl p-8" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              {/* Farewell icon */}
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-5"
                style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                🚪
              </div>

              <h2 className="text-2xl font-black text-white mb-2">Đăng xuất</h2>
              <p className="text-sm mb-6 leading-relaxed" style={{ color: '#64748B' }}>
                Bạn có chắc chắn muốn đăng xuất khỏi tài khoản?<br />
                Tiến trình trong phòng chơi hiện tại sẽ được lưu lại.
              </p>

              {/* User info */}
              <div className="flex items-center gap-3 p-4 rounded-xl mb-6"
                style={{ backgroundColor: '#0F172A', border: '1px solid #334155' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>AN</div>
                <div className="text-left">
                  <div className="font-bold text-sm text-white">Anh Nguyen</div>
                  <div className="text-xs" style={{ color: '#475569' }}>@anh.ng · Hạng #12</div>
                </div>
                <div className="ml-auto text-xs px-2 py-1 rounded-full"
                  style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22C55E' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block mr-1 animate-live" />
                  Online
                </div>
              </div>

              {/* Stats summary */}
              <div className="grid grid-cols-3 gap-2 mb-7">
                {[['🏆', '#12', 'Thứ hạng'], ['⭐', '48,350', 'Điểm'], ['🎮', '142', 'Trận']].map(([icon, v, l]) => (
                  <div key={l} className="rounded-xl p-3 text-center" style={{ backgroundColor: '#0F172A' }}>
                    <div className="text-sm mb-0.5">{icon}</div>
                    <div className="font-black text-sm text-white">{v}</div>
                    <div className="text-xs" style={{ color: '#475569' }}>{l}</div>
                  </div>
                ))}
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 text-sm"
                  style={{
                    background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                    boxShadow: loading ? 'none' : '0 8px 20px rgba(239,68,68,0.3)',
                    opacity: loading ? 0.8 : 1,
                  }}>
                  {loading
                    ? <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Đang đăng xuất...</>
                    : '🚪 Xác nhận đăng xuất'}
                </button>
                <button onClick={() => nav('home')}
                  className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
                  style={{ backgroundColor: '#0F172A', color: '#94A3B8', border: '1px solid #334155' }}>
                  ← Quay lại trang chủ
                </button>
              </div>
            </div>

            <p className="mt-5 text-xs" style={{ color: '#334155' }}>
              Đăng xuất an toàn. Dữ liệu của bạn được bảo mật.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
