import { useState } from 'react'
import type { Screen } from '../App'

interface Props { nav: (s: Screen) => void }

const features = [
  { icon: '⚡', title: 'Thời gian thực', desc: 'Điểm số cập nhật ngay lập tức qua WebSocket' },
  { icon: '🏆', title: 'Bảng xếp hạng', desc: 'Theo dõi thứ hạng từng giây trong lúc chơi' },
  { icon: '🎯', title: 'Điểm tốc độ', desc: 'Trả lời nhanh để giành thêm điểm thưởng' },
]

export default function LoginPage({ nav }: Props) {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [showPass, setShowPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')

  // Register fields
  const [regName, setRegName] = useState('')
  const [regUser, setRegUser] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPass, setRegPass] = useState('')
  const [regPassConfirm, setRegPassConfirm] = useState('')
  const [regAgree, setRegAgree] = useState(false)
  const [regErrors, setRegErrors] = useState<Record<string, string>>({})

  const passStrength = (p: string) => {
    if (!p) return 0
    let s = 0
    if (p.length >= 8) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  }
  const strength = passStrength(regPass)
  const strengthLabel = ['', 'Yếu', 'Trung bình', 'Khá', 'Mạnh']
  const strengthColor = ['', '#EF4444', '#F59E0B', '#6366F1', '#22C55E']

  const handleLogin = () => {
    if (!email || !password) { setError('Vui lòng điền đầy đủ thông tin.'); return }
    setLoading(true); setError('')
    setTimeout(() => { setLoading(false); nav('home') }, 1200)
  }

  const handleRegister = () => {
    const errs: Record<string, string> = {}
    if (!regName) errs.name = 'Vui lòng nhập họ tên'
    if (!regUser) errs.user = 'Vui lòng nhập tên tài khoản'
    if (regUser === 'admin') errs.user = 'Tên tài khoản đã tồn tại'
    if (!regEmail || !/\S+@\S+\.\S+/.test(regEmail)) errs.email = 'Email không hợp lệ'
    if (strength < 2) errs.pass = 'Mật khẩu quá yếu'
    if (regPass !== regPassConfirm) errs.confirm = 'Mật khẩu nhập lại không khớp'
    if (!regAgree) errs.agree = 'Vui lòng đồng ý điều khoản sử dụng'
    setRegErrors(errs)
    if (Object.keys(errs).length === 0) {
      setLoading(true)
      setTimeout(() => { setLoading(false); setTab('login') }, 1500)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#0F172A' }}>
      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col justify-between flex-1 relative overflow-hidden px-14 py-12"
        style={{ background: 'linear-gradient(145deg, #1E1B4B 0%, #312E81 35%, #0F172A 100%)' }}>

        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-15"
            style={{ background: 'radial-gradient(circle, #818CF8, transparent 70%)' }} />
          <div className="absolute bottom-0 -left-32 w-80 h-80 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #A78BFA, transparent 70%)' }} />
          {/* Grid dots */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'radial-gradient(circle, #818CF8 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          {/* Floating particles */}
          {[
            { top: '20%', left: '15%', size: 6, color: '#F59E0B', delay: '0s' },
            { top: '65%', left: '75%', size: 4, color: '#818CF8', delay: '0.8s' },
            { top: '40%', left: '85%', size: 8, color: '#22C55E', delay: '1.5s' },
            { top: '80%', left: '25%', size: 5, color: '#A78BFA', delay: '0.4s' },
            { top: '12%', left: '60%', size: 4, color: '#F59E0B', delay: '1.1s' },
          ].map((p, i) => (
            <div key={i} className="absolute rounded-full animate-float"
              style={{ top: p.top, left: p.left, width: p.size, height: p.size, backgroundColor: p.color, animationDelay: p.delay, opacity: 0.7 }} />
          ))}
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', boxShadow: '0 0 24px rgba(99,102,241,0.4)' }}>Q</div>
          <div>
            <div className="text-2xl font-black text-white tracking-tight">RankRush</div>
            <div className="text-xs" style={{ color: '#6366F1' }}>Real-time Quiz Platform</div>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ backgroundColor: 'rgba(99,102,241,0.15)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.25)' }}>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-live" />
            347 người đang chơi ngay bây giờ
          </div>
          <h1 className="text-5xl font-black text-white leading-[1.1] mb-5">
            Thử thách<br />
            <span style={{ color: '#818CF8' }}>kiến thức</span> —<br />
            Chinh phục<br />
            <span style={{ background: 'linear-gradient(90deg,#F59E0B,#EF4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              bảng xếp hạng
            </span>
          </h1>
          <p className="text-base leading-relaxed mb-10" style={{ color: '#94A3B8', maxWidth: 380 }}>
            Tham gia hàng nghìn người chơi trong các cuộc thi trắc nghiệm trực tuyến. Trả lời nhanh, ghi điểm cao, leo top bảng xếp hạng toàn hệ thống.
          </p>

          {/* Feature pills */}
          <div className="space-y-3">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-4 p-4 rounded-2xl transition-all"
                style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(4px)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ backgroundColor: 'rgba(99,102,241,0.15)' }}>{f.icon}</div>
                <div>
                  <div className="font-semibold text-white text-sm">{f.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#64748B' }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="relative flex gap-8 pt-8 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          {[['12K+', 'Người chơi'], ['89K', 'Lượt chơi'], ['4.8K', 'Câu hỏi'], ['98%', 'Hài lòng']].map(([v, l]) => (
            <div key={l}>
              <div className="text-2xl font-black" style={{ color: '#818CF8' }}>{v}</div>
              <div className="text-xs mt-0.5" style={{ color: '#475569' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex flex-1 lg:max-w-[480px] items-center justify-center px-6 py-10"
        style={{ backgroundColor: '#111827' }}>
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-xl"
              style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>Q</div>
            <span className="text-2xl font-black text-white">RankRush</span>
          </div>

          {/* Tab switcher */}
          <div className="flex p-1 rounded-2xl mb-8" style={{ backgroundColor: '#1E293B' }}>
            {(['login', 'register'] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); setError(''); setRegErrors({}) }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{
                  backgroundColor: tab === t ? '#6366F1' : 'transparent',
                  color: tab === t ? 'white' : '#64748B',
                  boxShadow: tab === t ? '0 4px 12px rgba(99,102,241,0.4)' : 'none',
                }}>
                {t === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            ))}
          </div>

          {/* ── LOGIN FORM ── */}
          {tab === 'login' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-black text-white">Chào mừng trở lại! 👋</h2>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>Đăng nhập để tiếp tục chinh phục thứ hạng</p>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm"
                  style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }}>
                  <span className="text-base">⚠️</span> {error}
                </div>
              )}

              <Field label="Email / Tên đăng nhập" icon="✉">
                <input type="text" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="nguyen@example.com"
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all text-white"
                  style={{ backgroundColor: '#0F172A', border: '1px solid #334155' }}
                  onFocus={e => e.target.style.borderColor = '#6366F1'}
                  onBlur={e => e.target.style.borderColor = '#334155'} />
              </Field>

              <Field label="Mật khẩu" icon="🔒">
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-sm outline-none transition-all text-white"
                  style={{ backgroundColor: '#0F172A', border: '1px solid #334155' }}
                  onFocus={e => e.target.style.borderColor = '#6366F1'}
                  onBlur={e => e.target.style.borderColor = '#334155'} />
                <button onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-sm"
                  style={{ color: '#475569', backgroundColor: '#1E293B' }}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </Field>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div className="relative">
                    <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="sr-only" />
                    <div className="w-4 h-4 rounded flex items-center justify-center transition-all"
                      style={{ backgroundColor: remember ? '#6366F1' : '#1E293B', border: `1px solid ${remember ? '#6366F1' : '#334155'}` }}>
                      {remember && <span className="text-white text-xs">✓</span>}
                    </div>
                  </div>
                  <span className="text-sm" style={{ color: '#94A3B8' }}>Ghi nhớ đăng nhập</span>
                </label>
                <button className="text-sm font-medium" style={{ color: '#6366F1' }}>Quên mật khẩu?</button>
              </div>

              <button onClick={handleLogin} disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 text-sm"
                style={{
                  background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                  boxShadow: loading ? 'none' : '0 8px 24px rgba(99,102,241,0.35)',
                  opacity: loading ? 0.8 : 1,
                }}>
                {loading
                  ? <><Spinner /> Đang xử lý...</>
                  : '🚀 Đăng nhập'}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px" style={{ backgroundColor: '#1E293B' }} />
                <span className="text-xs" style={{ color: '#475569' }}>hoặc tiếp tục với</span>
                <div className="flex-1 h-px" style={{ backgroundColor: '#1E293B' }} />
              </div>

              {/* OAuth buttons */}
              <div className="grid grid-cols-2 gap-3">
                {[['🌐', 'Google'], ['💙', 'Facebook']].map(([icon, name]) => (
                  <button key={name} className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                    style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.color = '#F8FAFC' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.color = '#94A3B8' }}>
                    <span>{icon}</span> {name}
                  </button>
                ))}
              </div>

              <p className="text-center text-sm" style={{ color: '#64748B' }}>
                Chưa có tài khoản?{' '}
                <button onClick={() => setTab('register')} className="font-bold" style={{ color: '#6366F1' }}>
                  Đăng ký ngay
                </button>
              </p>

              {/* Admin shortcut */}
              <div className="text-center pt-2 border-t" style={{ borderColor: '#1E293B' }}>
                <button onClick={() => nav('admin')} className="text-xs" style={{ color: '#334155' }}>
                  Vào trang quản trị →
                </button>
              </div>
            </div>
          )}

          {/* ── REGISTER FORM ── */}
          {tab === 'register' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-black text-white">Tạo tài khoản 🎮</h2>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>Tham gia cộng đồng RankRush ngay hôm nay</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FieldSm label="Họ và tên" error={regErrors.name}>
                  <input value={regName} onChange={e => setRegName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none text-white transition-all"
                    style={{ backgroundColor: '#0F172A', border: `1px solid ${regErrors.name ? '#EF4444' : '#334155'}` }}
                    onFocus={e => e.target.style.borderColor = regErrors.name ? '#EF4444' : '#6366F1'}
                    onBlur={e => e.target.style.borderColor = regErrors.name ? '#EF4444' : '#334155'} />
                </FieldSm>
                <FieldSm label="Tên tài khoản" error={regErrors.user}>
                  <input value={regUser} onChange={e => setRegUser(e.target.value)}
                    placeholder="nguyen_a"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none text-white transition-all"
                    style={{ backgroundColor: '#0F172A', border: `1px solid ${regErrors.user ? '#EF4444' : '#334155'}` }}
                    onFocus={e => e.target.style.borderColor = regErrors.user ? '#EF4444' : '#6366F1'}
                    onBlur={e => e.target.style.borderColor = regErrors.user ? '#EF4444' : '#334155'} />
                </FieldSm>
              </div>

              <FieldSm label="Email" error={regErrors.email}>
                <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)}
                  placeholder="nguyen@example.com"
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none text-white transition-all"
                  style={{ backgroundColor: '#0F172A', border: `1px solid ${regErrors.email ? '#EF4444' : '#334155'}` }}
                  onFocus={e => e.target.style.borderColor = '#6366F1'}
                  onBlur={e => e.target.style.borderColor = regErrors.email ? '#EF4444' : '#334155'} />
              </FieldSm>

              <FieldSm label="Mật khẩu" error={regErrors.pass}>
                <div className="relative">
                  <input type={showNewPass ? 'text' : 'password'} value={regPass} onChange={e => setRegPass(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    className="w-full px-3 pr-10 py-2.5 rounded-xl text-sm outline-none text-white transition-all"
                    style={{ backgroundColor: '#0F172A', border: `1px solid ${regErrors.pass ? '#EF4444' : '#334155'}` }}
                    onFocus={e => e.target.style.borderColor = '#6366F1'}
                    onBlur={e => e.target.style.borderColor = regErrors.pass ? '#EF4444' : '#334155'} />
                  <button onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#475569' }}>
                    {showNewPass ? '🙈' : '👁'}
                  </button>
                </div>
                {regPass && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="flex-1 h-1 rounded-full transition-all"
                          style={{ backgroundColor: i <= strength ? strengthColor[strength] : '#1E293B' }} />
                      ))}
                    </div>
                    <span className="text-xs" style={{ color: strengthColor[strength] }}>
                      {strengthLabel[strength]}
                    </span>
                  </div>
                )}
              </FieldSm>

              <FieldSm label="Nhập lại mật khẩu" error={regErrors.confirm}>
                <input type="password" value={regPassConfirm} onChange={e => setRegPassConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none text-white transition-all"
                  style={{ backgroundColor: '#0F172A', border: `1px solid ${regErrors.confirm ? '#EF4444' : regPassConfirm && regPassConfirm === regPass ? '#22C55E' : '#334155'}` }}
                  onFocus={e => e.target.style.borderColor = '#6366F1'}
                  onBlur={e => {
                    if (regErrors.confirm) e.target.style.borderColor = '#EF4444'
                    else if (regPassConfirm && regPassConfirm === regPass) e.target.style.borderColor = '#22C55E'
                    else e.target.style.borderColor = '#334155'
                  }} />
                {regPassConfirm && regPassConfirm === regPass && (
                  <p className="text-xs mt-1" style={{ color: '#22C55E' }}>✓ Mật khẩu khớp</p>
                )}
              </FieldSm>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <div className="relative mt-0.5 shrink-0">
                  <input type="checkbox" checked={regAgree} onChange={e => setRegAgree(e.target.checked)} className="sr-only" />
                  <div className="w-4 h-4 rounded flex items-center justify-center transition-all"
                    style={{
                      backgroundColor: regAgree ? '#6366F1' : '#1E293B',
                      border: `1px solid ${regErrors.agree ? '#EF4444' : regAgree ? '#6366F1' : '#334155'}`,
                    }}>
                    {regAgree && <span className="text-white text-xs">✓</span>}
                  </div>
                </div>
                <span className="text-xs leading-relaxed" style={{ color: '#64748B' }}>
                  Tôi đồng ý với{' '}
                  <span style={{ color: '#6366F1' }}>Điều khoản dịch vụ</span> và{' '}
                  <span style={{ color: '#6366F1' }}>Chính sách bảo mật</span> của RankRush
                </span>
              </label>
              {regErrors.agree && <p className="text-xs -mt-2" style={{ color: '#EF4444' }}>{regErrors.agree}</p>}

              <button onClick={handleRegister} disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 text-sm"
                style={{
                  background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                  boxShadow: '0 8px 24px rgba(99,102,241,0.35)',
                  opacity: loading ? 0.8 : 1,
                }}>
                {loading ? <><Spinner /> Đang tạo tài khoản...</> : '✨ Tạo tài khoản'}
              </button>

              <p className="text-center text-sm" style={{ color: '#64748B' }}>
                Đã có tài khoản?{' '}
                <button onClick={() => setTab('login')} className="font-bold" style={{ color: '#6366F1' }}>
                  Đăng nhập
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Field({ label, icon, children }: { label: string; icon: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#64748B' }}>{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={{ color: '#475569' }}>{icon}</span>
        {children}
      </div>
    </div>
  )
}

function FieldSm({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#64748B' }}>{label}</label>
      {children}
      {error && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{error}</p>}
    </div>
  )
}

function Spinner() {
  return <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
}
