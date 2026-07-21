import { useEffect, useState } from 'react'
import { ApiError, get, post, saveAuth } from '../../services/api'
import type { AuthData, User } from '../../types/api'

interface Props { onAuth: (auth: AuthData) => void }
type Mode = 'login' | 'register' | 'verify' | 'forgot' | 'reset' | 'guest'
type RegisterResult = { user: User; verificationRequired: boolean; delivered: boolean; existingPendingAccount?: boolean; developmentCode?: string; warning?: string }
type MessageResult = { message: string; delivered?: boolean; developmentCode?: string; warning?: string }
type MailStatus = { configured: boolean; sender: string | null; mode: 'smtp' | 'development'; message: string }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u

export default function IntegratedLogin({ onAuth }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [form, setForm] = useState({ displayName: '', username: '', email: '', confirmEmail: '', password: '', confirmPassword: '', code: '', newPassword: '', avatar: '⚡' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [developmentCode, setDevelopmentCode] = useState('')
  const [mailStatus, setMailStatus] = useState<MailStatus | null>(null)
  const [resendSeconds, setResendSeconds] = useState(0)

  useEffect(() => { void get<MailStatus>('/auth/mail-status').then(setMailStatus).catch(() => setMailStatus(null)) }, [])
  useEffect(() => {
    if (resendSeconds <= 0) return
    const timer = window.setInterval(() => setResendSeconds(value => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [resendSeconds])

  const validateRegistration = () => {
    if (!form.displayName.trim() || !form.username.trim()) throw new Error('Vui lòng nhập họ tên và tên đăng nhập')
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(form.username.trim())) throw new Error('Tên đăng nhập từ 3–30 ký tự, chỉ gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang')
    if (!emailPattern.test(form.email.trim())) throw new Error('Email không đúng định dạng')
    if (form.email.trim().toLowerCase() !== form.confirmEmail.trim().toLowerCase()) throw new Error('Email xác nhận không khớp')
    if (form.password.length < 6) throw new Error('Mật khẩu phải có ít nhất 6 ký tự')
    if (form.password !== form.confirmPassword) throw new Error('Mật khẩu xác nhận không khớp')
  }
  const run = async (action: () => Promise<void>) => {
    setLoading(true); setError(''); setNotice('')
    try { await action() } catch (err) { setError(err instanceof Error ? err.message : 'Thao tác thất bại') } finally { setLoading(false) }
  }
  const submitLogin = () => run(async () => {
    const identity = form.username.trim() || form.email.trim()
    if (!identity || !form.password) throw new Error('Vui lòng nhập tài khoản và mật khẩu')
    try {
      const auth = await post<AuthData>('/auth/login', { emailOrUsername: identity, password: form.password })
      saveAuth(auth); onAuth(auth)
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && err.details && typeof err.details === 'object' && 'verificationRequired' in err.details) {
        const details = err.details as { verificationRequired?: boolean; email?: string }
        if (details.verificationRequired) {
          setForm(value => ({ ...value, email: details.email || value.email, code: '' }))
          setMode('verify'); setNotice('Tài khoản chưa xác nhận email. Hãy nhập mã OTP hoặc gửi lại mã.'); return
        }
      }
      throw err
    }
  })
  const submitGuest = () => run(async () => {
    const displayName = form.displayName.trim()
    if (displayName.length < 2 || displayName.length > 30) throw new Error('Biệt danh phải từ 2 đến 30 ký tự')
    const auth = await post<AuthData>('/auth/guest', { displayName, avatar: form.avatar })
    saveAuth(auth); onAuth(auth)
  })
  const submitRegister = () => run(async () => {
    validateRegistration()
    const result = await post<RegisterResult>('/auth/register', {
      displayName: form.displayName.trim(), username: form.username.trim(), email: form.email.trim(), confirmEmail: form.confirmEmail.trim(), password: form.password,
    })
    setForm(value => ({ ...value, email: result.user.email, code: '' }))
    setDevelopmentCode(result.developmentCode || '')
    setNotice(result.warning || (result.existingPendingAccount ? 'Tài khoản đang chờ xác nhận. Hệ thống đã tạo mã mới.' : 'Mã xác nhận đã được gửi đến email của bạn.'))
    setResendSeconds(60); setMode('verify')
  })
  const submitVerification = () => run(async () => {
    const email = form.email.trim().toLowerCase()
    const code = form.code.trim()
    if (!emailPattern.test(email)) throw new Error('Email không đúng định dạng')
    if (!/^\d{6}$/.test(code)) throw new Error('Mã xác nhận phải gồm đúng 6 chữ số')
    const auth = await post<AuthData>('/auth/verify-email', { email, code })
    saveAuth(auth); onAuth(auth)
  })
  const resendVerification = () => {
    if (resendSeconds > 0) return
    void run(async () => {
      if (!emailPattern.test(form.email.trim())) throw new Error('Email không đúng định dạng')
      const result = await post<MessageResult>('/auth/resend-verification', { email: form.email.trim() })
      setDevelopmentCode(result.developmentCode || '')
      setNotice(result.warning || 'Đã gửi lại mã xác nhận.')
      setResendSeconds(60)
    })
  }
  const submitForgot = () => run(async () => {
    if (!emailPattern.test(form.email.trim())) throw new Error('Email không đúng định dạng')
    const result = await post<MessageResult>('/auth/forgot-password', { email: form.email.trim() })
    setDevelopmentCode(result.developmentCode || '')
    setNotice(result.warning || result.message)
    setResendSeconds(60); setMode('reset')
  })
  const submitReset = () => run(async () => {
    if (!/^\d{6}$/.test(form.code.trim())) throw new Error('Mã xác nhận phải gồm đúng 6 chữ số')
    if (form.newPassword.length < 6) throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự')
    if (form.newPassword !== form.confirmPassword) throw new Error('Mật khẩu xác nhận không khớp')
    const result = await post<MessageResult>('/auth/reset-password', { email: form.email.trim(), code: form.code.trim(), newPassword: form.newPassword })
    setForm(value => ({ ...value, username: value.email, password: '', newPassword: '', confirmPassword: '', code: '' }))
    setDevelopmentCode(''); setMode('login'); setNotice(result.message)
  })
  const switchMode = (next: Mode) => { setMode(next); setError(''); setNotice(''); setDevelopmentCode('') }

  return <div className="rr-auth">
    <section className="rr-auth-side">
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 25% 30%,#fff 0 1px,transparent 1.5px)', backgroundSize: '30px 30px' }} />
      <div className="relative flex items-center gap-3"><div className="rr-brand-mark">⚡</div><div><div className="text-xl font-black">RankRush</div><div className="text-[11px] text-indigo-100">Redis Real-time Quiz</div></div></div>
      <div className="relative max-w-2xl">
        <div className="rr-pill bg-white/15 text-white mb-6">● Redis + Socket.IO sẵn sàng</div>
        <h1 className="text-5xl xl:text-6xl font-black leading-[1.1] tracking-tight">Trả lời chủ động.<br/><span className="text-indigo-200">Hoàn thành theo tốc độ riêng.</span></h1>
        <p className="mt-6 text-indigo-100 max-w-xl leading-relaxed">Mỗi người tự chuyển câu, hệ thống ghi nhận tổng thời gian hoàn thành và cập nhật thứ hạng trực tiếp bằng Redis ZSET.</p>
        <div className="grid grid-cols-3 gap-3 mt-9">{[['ZSET','Xếp hạng'],['Email OTP','Xác thực'],['Lua','Chống cộng trùng']].map(([title,desc]) => <div key={title} className="rounded-2xl p-4 border border-white/15 bg-white/10"><b>{title}</b><div className="text-xs text-indigo-100 mt-1">{desc}</div></div>)}</div>
      </div>
      <div className="relative text-xs text-indigo-100">Tài khoản mẫu: <b className="text-white">player01 / Player@123</b> · Admin: <b className="text-white">admin / Admin@123</b></div>
    </section>

    <section className="rr-auth-panel">
      <div className="rr-auth-card">
        <div className="lg:hidden flex justify-center items-center gap-2 mb-7"><div className="rr-brand-mark">⚡</div><b className="text-xl rr-title">RankRush</b></div>
        <div className="rr-card p-6 sm:p-8">
          {(mode === 'login' || mode === 'register') && <div className="grid grid-cols-2 rr-muted-card p-1 mb-7">
            {(['login','register'] as const).map(item => <button key={item} onClick={() => switchMode(item)} className="py-2.5 rounded-xl text-sm font-bold transition" style={{ background: mode === item ? '#5B4CF5' : 'transparent', color: mode === item ? '#fff' : 'var(--rr-muted)' }}>{item === 'login' ? 'Đăng nhập' : 'Đăng ký'}</button>)}
          </div>}

          <div className="mb-6">
            <span className="rr-pill bg-[#F0EEFF] text-[#5B4CF5]">{modeIcon(mode)}</span>
            <h2 className="text-3xl rr-title mt-4">{titleFor(mode)}</h2>
            <p className="text-sm rr-subtitle mt-2 leading-relaxed">{descriptionFor(mode)}</p>
          </div>

          {mode === 'verify' && mailStatus && <div className={mailStatus.configured ? 'rr-alert-success mb-4 text-sm' : 'rr-alert-warning mb-4 text-sm'}>
            <b>{mailStatus.configured ? 'Email thật đã sẵn sàng' : 'Chế độ thử nghiệm'}</b><div className="mt-1">{mailStatus.message}</div>
          </div>}
          {error && <div className="rr-alert-error mb-4 text-sm">{error}</div>}
          {notice && <div className="rr-alert-success mb-4 text-sm">{notice}</div>}
          {developmentCode && <div className="mb-4 p-4 rounded-xl text-sm rr-alert-warning">
            <div className="flex items-center justify-between gap-3"><div><div className="text-xs opacity-80">Mã OTP thử nghiệm</div><b className="text-2xl tracking-[.28em]">{developmentCode}</b></div><button onClick={() => setForm(value => ({ ...value, code: developmentCode }))} className="px-3 py-2 rr-btn-secondary text-xs">Dùng mã này</button></div>
          </div>}

          {mode === 'login' && <div className="space-y-4">
            <Input autoComplete="username" label="Email hoặc tên đăng nhập" value={form.username} onChange={value => setForm({ ...form, username: value })} />
            <Input autoComplete="current-password" label="Mật khẩu" type="password" value={form.password} onChange={value => setForm({ ...form, password: value })} onEnter={submitLogin} />
            <div className="flex justify-between gap-4 text-xs"><label className="rr-subtitle"><input type="checkbox" className="mr-2" />Ghi nhớ đăng nhập</label><button onClick={() => switchMode('forgot')} className="font-semibold text-[#5B4CF5]">Quên mật khẩu?</button></div>
            <Primary loading={loading} label="Đăng nhập" onClick={submitLogin} /><div className="flex items-center gap-3 py-1"><span className="h-px bg-[var(--rr-border)] flex-1"/><span className="text-[11px] rr-subtitle">HOẶC</span><span className="h-px bg-[var(--rr-border)] flex-1"/></div><button onClick={() => switchMode('guest')} className="w-full py-3 rr-btn-secondary">Tham gia nhanh với tư cách khách</button>
          </div>}
          {mode === 'register' && <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2"><Input autoComplete="name" label="Họ và tên" value={form.displayName} onChange={value => setForm({ ...form, displayName: value })} /></div>
            <div className="sm:col-span-2"><Input autoComplete="username" label="Tên đăng nhập" value={form.username} onChange={value => setForm({ ...form, username: value })} /></div>
            <Input autoComplete="email" label="Email" type="email" value={form.email} onChange={value => setForm({ ...form, email: value })} />
            <Input autoComplete="email" label="Xác nhận email" type="email" value={form.confirmEmail} onChange={value => setForm({ ...form, confirmEmail: value })} />
            <Input autoComplete="new-password" label="Mật khẩu" type="password" value={form.password} onChange={value => setForm({ ...form, password: value })} />
            <Input autoComplete="new-password" label="Xác nhận mật khẩu" type="password" value={form.confirmPassword} onChange={value => setForm({ ...form, confirmPassword: value })} onEnter={submitRegister} />
            <div className="sm:col-span-2"><Primary loading={loading} label="Tạo tài khoản và gửi mã" onClick={submitRegister} /></div>
          </div>}
          {mode === 'verify' && <div className="space-y-4">
            <Input autoComplete="email" label="Email đăng ký" type="email" value={form.email} onChange={value => setForm({ ...form, email: value })} />
            <Input autoComplete="one-time-code" label="Mã xác nhận 6 số" inputMode="numeric" maxLength={6} value={form.code} onChange={value => setForm({ ...form, code: value.replace(/\D/g, '').slice(0, 6) })} onEnter={submitVerification} />
            <Primary loading={loading} label="Xác nhận email" onClick={submitVerification} />
            <div className="flex justify-between gap-3 text-sm"><button disabled={resendSeconds > 0 || loading} onClick={resendVerification} className="text-[#5B4CF5] font-semibold disabled:opacity-50">{resendSeconds > 0 ? `Gửi lại sau ${resendSeconds}s` : 'Gửi lại mã'}</button><button onClick={() => switchMode('login')} className="rr-subtitle">Về đăng nhập</button></div>
          </div>}
          {mode === 'guest' && <div className="space-y-4">
            <Input autoComplete="nickname" label="Biệt danh trong phòng" value={form.displayName} onChange={value => setForm({ ...form, displayName: value })} onEnter={submitGuest} />
            <div><div className="text-xs font-semibold mb-2">Chọn avatar</div><div className="grid grid-cols-6 gap-2">{['⚡','🚀','🦊','🐼','🐯','🎮'].map(avatar=><button key={avatar} onClick={()=>setForm({...form,avatar})} className="h-12 rounded-xl border text-xl" style={{borderColor:form.avatar===avatar?'#5B4CF5':'var(--rr-border)',background:form.avatar===avatar?'#F0EEFF':'var(--rr-card-soft)'}}>{avatar}</button>)}</div></div>
            <Primary loading={loading} label="Vào RankRush" onClick={submitGuest} />
            <p className="text-xs rr-subtitle leading-5">Tài khoản khách dùng cho phiên demo, không yêu cầu email. Kết quả vẫn được ghi vào Redis và bảng xếp hạng.</p>
            <button onClick={() => switchMode('login')} className="text-sm rr-subtitle">← Về đăng nhập</button>
          </div>}
          {mode === 'forgot' && <div className="space-y-4">
            <Input autoComplete="email" label="Email đã đăng ký" type="email" value={form.email} onChange={value => setForm({ ...form, email: value })} onEnter={submitForgot} />
            <Primary loading={loading} label="Gửi mã đặt lại mật khẩu" onClick={submitForgot} />
            <button onClick={() => switchMode('login')} className="text-sm rr-subtitle">← Về đăng nhập</button>
          </div>}
          {mode === 'reset' && <div className="space-y-4">
            <Input autoComplete="email" label="Email" type="email" value={form.email} onChange={value => setForm({ ...form, email: value })} />
            <Input autoComplete="one-time-code" label="Mã 6 số" inputMode="numeric" maxLength={6} value={form.code} onChange={value => setForm({ ...form, code: value.replace(/\D/g, '').slice(0, 6) })} />
            <Input autoComplete="new-password" label="Mật khẩu mới" type="password" value={form.newPassword} onChange={value => setForm({ ...form, newPassword: value })} />
            <Input autoComplete="new-password" label="Xác nhận mật khẩu mới" type="password" value={form.confirmPassword} onChange={value => setForm({ ...form, confirmPassword: value })} onEnter={submitReset} />
            <Primary loading={loading} label="Đặt lại mật khẩu" onClick={submitReset} />
            <button disabled={resendSeconds > 0} onClick={() => { setMode('forgot'); setResendSeconds(0) }} className="text-sm text-[#5B4CF5] font-semibold disabled:opacity-50">Gửi mã khác</button>
          </div>}
        </div>
      </div>
    </section>
  </div>
}

function modeIcon(mode: Mode) { return { login: 'ĐĂNG NHẬP', register: 'ĐĂNG KÝ', verify: 'XÁC NHẬN EMAIL', forgot: 'KHÔI PHỤC', reset: 'MẬT KHẨU MỚI', guest: 'THAM GIA NHANH' }[mode] }
function titleFor(mode: Mode) { return { login: 'Chào mừng trở lại', register: 'Tạo tài khoản mới', verify: 'Kiểm tra email của bạn', forgot: 'Quên mật khẩu', reset: 'Đặt lại mật khẩu', guest: 'Chọn biệt danh' }[mode] }
function descriptionFor(mode: Mode) { return { login: 'Đăng nhập để tham gia phòng thi và theo dõi thứ hạng.', register: 'Email được kiểm tra định dạng và phải xác nhận bằng OTP.', verify: 'Nhập mã 6 chữ số. Trong chế độ thử nghiệm, bạn có thể dùng mã hiển thị bên dưới.', forgot: 'Nhập email đã đăng ký để nhận mã khôi phục.', reset: 'Nhập mã xác nhận và tạo mật khẩu mới.', guest: 'Nhập biệt danh và chọn avatar để vào phòng mà không cần đăng ký.' }[mode] }
function Primary({ loading, label, onClick }: { loading: boolean; label: string; onClick: () => void }) { return <button disabled={loading} onClick={onClick} className="w-full py-3.5 rr-btn-primary disabled:opacity-60">{loading ? 'Đang xử lý...' : label}</button> }
function Input({ label, value, onChange, type = 'text', inputMode, onEnter, autoComplete, maxLength }: { label: string; value: string; onChange: (value: string) => void; type?: string; inputMode?: 'numeric' | 'email'; onEnter?: () => void; autoComplete?: string; maxLength?: number }) {
  return <label className="block"><span className="block text-xs font-semibold mb-1.5">{label}</span><input type={type} inputMode={inputMode} autoComplete={autoComplete} maxLength={maxLength} value={value} onChange={event => onChange(event.target.value)} onKeyDown={event => event.key === 'Enter' && onEnter?.()} className="rr-input" /></label>
}
