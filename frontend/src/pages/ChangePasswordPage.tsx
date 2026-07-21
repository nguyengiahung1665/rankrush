import { useState } from 'react'
import type { Screen } from '../App'
import Header from '../components/Header'

interface Props { nav: (s: Screen) => void }

const rules = [
  { id: 'length', label: 'Ít nhất 8 ký tự', test: (p: string) => p.length >= 8 },
  { id: 'upper', label: 'Ít nhất 1 chữ hoa (A–Z)', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'number', label: 'Ít nhất 1 chữ số (0–9)', test: (p: string) => /[0-9]/.test(p) },
  { id: 'special', label: 'Ít nhất 1 ký tự đặc biệt (!@#$...)', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

const strengthMeta = [
  { label: '', color: '#334155' },
  { label: 'Yếu', color: '#EF4444' },
  { label: 'Trung bình', color: '#F59E0B' },
  { label: 'Khá tốt', color: '#6366F1' },
  { label: 'Mạnh', color: '#22C55E' },
]

export default function ChangePasswordPage({ nav }: Props) {
  const [current, setCurrent] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

  const passed = rules.filter(r => r.test(newPass)).length
  const strength = passed
  const sm = strengthMeta[strength]

  const validate = () => {
    const e: Record<string, string> = {}
    if (!current) e.current = 'Vui lòng nhập mật khẩu hiện tại'
    if (current === '123') e.current = 'Mật khẩu hiện tại không đúng'
    if (!newPass) e.new = 'Vui lòng nhập mật khẩu mới'
    if (strength < 3) e.new = 'Mật khẩu chưa đủ mạnh'
    if (newPass === current) e.new = 'Mật khẩu mới không được trùng mật khẩu cũ'
    if (!confirm) e.confirm = 'Vui lòng xác nhận mật khẩu mới'
    if (confirm && confirm !== newPass) e.confirm = 'Mật khẩu xác nhận không khớp'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSuccess(true)
    }, 1500)
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
        <Header nav={nav} current="change-password" />
        <div className="flex items-center justify-center min-h-[80vh] px-6">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(22,163,74,0.15))', border: '2px solid rgba(34,197,94,0.3)' }}>
              ✅
            </div>
            <h2 className="text-3xl font-black text-white mb-3">Đổi mật khẩu thành công!</h2>
            <p className="mb-8" style={{ color: '#64748B' }}>
              Mật khẩu của bạn đã được cập nhật. Hãy sử dụng mật khẩu mới trong lần đăng nhập tiếp theo.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => nav('profile')}
                className="px-6 py-3 rounded-xl font-semibold text-sm"
                style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}>
                ← Về hồ sơ
              </button>
              <button onClick={() => nav('home')}
                className="px-6 py-3 rounded-xl font-semibold text-white text-sm"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                Trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      <Header nav={nav} current="change-password" />

      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm mb-8" style={{ color: '#475569' }}>
          <button onClick={() => nav('profile')} className="transition-colors" style={{ color: '#64748B' }}
            onMouseEnter={e => e.currentTarget.style.color = '#818CF8'}
            onMouseLeave={e => e.currentTarget.style.color = '#64748B'}>
            Hồ sơ
          </button>
          <span>›</span>
          <span className="text-white">Đổi mật khẩu</span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">Đổi mật khẩu 🔑</h1>
          <p style={{ color: '#64748B' }} className="text-sm">Để bảo mật tài khoản, hãy sử dụng mật khẩu mạnh và không chia sẻ với ai.</p>
        </div>

        {/* Security notice */}
        <div className="flex items-start gap-3 p-4 rounded-2xl mb-8"
          style={{ backgroundColor: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <span className="text-xl mt-0.5">🛡️</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: '#818CF8' }}>Bảo mật tài khoản</p>
            <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#64748B' }}>
              Sau khi đổi mật khẩu, tất cả các phiên đăng nhập trên thiết bị khác sẽ bị đăng xuất. Bạn cần đăng nhập lại với mật khẩu mới.
            </p>
          </div>
        </div>

        <div className="rounded-2xl p-7 space-y-6" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          {/* Current password */}
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: '#64748B' }}>
              Mật khẩu hiện tại
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base" style={{ color: '#475569' }}>🔒</span>
              <input
                type={showCurrent ? 'text' : 'password'}
                value={current}
                onChange={e => { setCurrent(e.target.value); setErrors({ ...errors, current: '' }) }}
                placeholder="Nhập mật khẩu hiện tại"
                className="w-full pl-10 pr-12 py-3 rounded-xl text-sm outline-none transition-all text-white"
                style={{
                  backgroundColor: '#0F172A',
                  border: `1px solid ${errors.current ? '#EF4444' : '#334155'}`,
                }}
                onFocus={e => e.target.style.borderColor = errors.current ? '#EF4444' : '#6366F1'}
                onBlur={e => e.target.style.borderColor = errors.current ? '#EF4444' : '#334155'}
              />
              <button onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-sm"
                style={{ color: '#475569', backgroundColor: '#1E293B' }}>
                {showCurrent ? '🙈' : '👁'}
              </button>
            </div>
            {errors.current && <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: '#EF4444' }}>⚠ {errors.current}</p>}
            <div className="mt-2">
              <button className="text-xs" style={{ color: '#6366F1' }}>Quên mật khẩu hiện tại?</button>
            </div>
          </div>

          <div className="border-t" style={{ borderColor: '#334155' }} />

          {/* New password */}
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: '#64748B' }}>
              Mật khẩu mới
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base" style={{ color: '#475569' }}>✨</span>
              <input
                type={showNew ? 'text' : 'password'}
                value={newPass}
                onChange={e => { setNewPass(e.target.value); setErrors({ ...errors, new: '' }) }}
                placeholder="Nhập mật khẩu mới"
                className="w-full pl-10 pr-12 py-3 rounded-xl text-sm outline-none transition-all text-white"
                style={{
                  backgroundColor: '#0F172A',
                  border: `1px solid ${errors.new ? '#EF4444' : '#334155'}`,
                }}
                onFocus={e => e.target.style.borderColor = errors.new ? '#EF4444' : '#6366F1'}
                onBlur={e => e.target.style.borderColor = errors.new ? '#EF4444' : '#334155'}
              />
              <button onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-sm"
                style={{ color: '#475569', backgroundColor: '#1E293B' }}>
                {showNew ? '🙈' : '👁'}
              </button>
            </div>
            {errors.new && <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: '#EF4444' }}>⚠ {errors.new}</p>}

            {/* Strength meter */}
            {newPass && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs" style={{ color: '#64748B' }}>Độ mạnh mật khẩu</span>
                  <span className="text-xs font-bold" style={{ color: sm.color }}>{sm.label}</span>
                </div>
                <div className="flex gap-1.5 mb-3">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-300"
                      style={{ backgroundColor: i <= strength ? sm.color : '#334155' }} />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {rules.map(r => {
                    const ok = r.test(newPass)
                    return (
                      <div key={r.id} className="flex items-center gap-1.5 text-xs"
                        style={{ color: ok ? '#22C55E' : '#475569' }}>
                        <span>{ok ? '✓' : '○'}</span>
                        <span>{r.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: '#64748B' }}>
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base" style={{ color: '#475569' }}>🔐</span>
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={e => { setConfirm(e.target.value); setErrors({ ...errors, confirm: '' }) }}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full pl-10 pr-12 py-3 rounded-xl text-sm outline-none transition-all text-white"
                style={{
                  backgroundColor: '#0F172A',
                  border: `1px solid ${errors.confirm ? '#EF4444' : confirm && confirm === newPass ? '#22C55E' : '#334155'}`,
                }}
                onFocus={e => e.target.style.borderColor = '#6366F1'}
                onBlur={e => {
                  if (errors.confirm) e.target.style.borderColor = '#EF4444'
                  else if (confirm && confirm === newPass) e.target.style.borderColor = '#22C55E'
                  else e.target.style.borderColor = '#334155'
                }}
              />
              <button onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-sm"
                style={{ color: '#475569', backgroundColor: '#1E293B' }}>
                {showConfirm ? '🙈' : '👁'}
              </button>
            </div>
            {errors.confirm
              ? <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: '#EF4444' }}>⚠ {errors.confirm}</p>
              : confirm && confirm === newPass
                ? <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: '#22C55E' }}>✓ Mật khẩu khớp</p>
                : null
            }
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={() => nav('profile')}
              className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all"
              style={{ backgroundColor: '#0F172A', color: '#94A3B8', border: '1px solid #334155' }}>
              Hủy
            </button>
            <button onClick={handleSubmit} disabled={loading}
              className="flex-1 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 text-sm"
              style={{
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                boxShadow: loading ? 'none' : '0 8px 20px rgba(99,102,241,0.3)',
                opacity: loading ? 0.8 : 1,
              }}>
              {loading
                ? <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Đang cập nhật...</>
                : '🔑 Đổi mật khẩu'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
