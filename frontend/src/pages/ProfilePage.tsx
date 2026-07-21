import { useState, useRef } from 'react'
import type { Screen } from '../App'
import Header from '../components/Header'

interface Props { nav: (s: Screen) => void }

const badges = [
  { icon: '🥇', label: 'Top 1', desc: 'Đứng đầu bảng xếp hạng', earned: true },
  { icon: '🥉', label: 'Top 3', desc: 'Trong top 3 người chơi', earned: true },
  { icon: '🏅', label: 'Top 10', desc: 'Trong top 10 người chơi', earned: true },
  { icon: '🔥', label: 'Chuỗi 10', desc: 'Trả lời đúng 10 câu liên tiếp', earned: true },
  { icon: '💎', label: 'Chăm chỉ', desc: 'Chơi 100 trận', earned: false },
  { icon: '⚡', label: 'Siêu tốc', desc: 'Trả lời dưới 3 giây 50 lần', earned: false },
]

export default function ProfilePage({ nav }: Props) {
  const [editing, setEditing] = useState(false)
  const [toast, setToast] = useState('')
  const [avatarHover, setAvatarHover] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    name: 'Anh Nguyen',
    username: 'anh.ng',
    email: 'anh@example.com',
    bio: 'Người chơi quiz đam mê lịch sử và khoa học.',
    school: 'Đại học Bách Khoa Hà Nội',
    location: 'Hà Nội, Việt Nam',
  })
  const [draft, setDraft] = useState(form)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const handleSave = () => {
    setForm(draft)
    setEditing(false)
    showToast('✅ Thông tin đã được cập nhật!')
  }

  const handleCancel = () => {
    setDraft(form)
    setEditing(false)
  }

  const stats = [
    { label: 'Tổng số trận', value: '142', icon: '🎮', color: '#6366F1' },
    { label: 'Tổng điểm', value: '48,350', icon: '⭐', color: '#F59E0B' },
    { label: 'Hạng hiện tại', value: '#12', icon: '🏆', color: '#22C55E' },
    { label: 'Tỷ lệ đúng', value: '78%', icon: '🎯', color: '#8B5CF6' },
    { label: 'Hạng cao nhất', value: '#3', icon: '🌟', color: '#F59E0B' },
    { label: 'Câu đúng', value: '1,842', icon: '✅', color: '#22C55E' },
  ]

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      <Header nav={nav} current="profile" />

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl text-sm font-medium animate-rank"
          style={{ backgroundColor: '#1E293B', border: '1px solid #22C55E', color: '#22C55E' }}>
          {toast}
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Page title */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">Hồ sơ cá nhân</h1>
            <p className="text-sm mt-1" style={{ color: '#64748B' }}>Quản lý thông tin và thành tích của bạn</p>
          </div>
          <div className="flex gap-3">
            {!editing ? (
              <button onClick={() => setEditing(true)}
                className="px-5 py-2.5 rounded-xl font-semibold text-white text-sm flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                ✏️ Chỉnh sửa
              </button>
            ) : (
              <>
                <button onClick={handleCancel}
                  className="px-5 py-2.5 rounded-xl font-semibold text-sm"
                  style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}>
                  Hủy
                </button>
                <button onClick={handleSave}
                  className="px-5 py-2.5 rounded-xl font-semibold text-white text-sm flex items-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}>
                  💾 Lưu thay đổi
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Avatar + quick info */}
          <div className="space-y-4">
            {/* Avatar card */}
            <div className="rounded-2xl p-6 text-center" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              <div className="relative inline-block mb-4">
                <div
                  className="w-28 h-28 rounded-full flex items-center justify-center text-white font-black text-4xl mx-auto cursor-pointer transition-all relative overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', boxShadow: '0 0 32px rgba(99,102,241,0.35)' }}
                  onMouseEnter={() => setAvatarHover(true)}
                  onMouseLeave={() => setAvatarHover(false)}
                  onClick={() => editing && fileRef.current?.click()}>
                  AN
                  {editing && avatarHover && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full"
                      style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
                      <div className="text-center">
                        <div className="text-xl mb-0.5">📷</div>
                        <div className="text-xs text-white font-medium">Đổi ảnh</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 bg-green-400"
                  style={{ borderColor: '#1E293B' }} />
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" />

              <h2 className="text-xl font-black text-white">{form.name}</h2>
              <p className="text-sm mt-0.5" style={{ color: '#6366F1' }}>@{form.username}</p>
              <p className="text-xs mt-2 leading-relaxed" style={{ color: '#64748B' }}>{form.bio}</p>

              <div className="mt-4 pt-4 border-t space-y-2" style={{ borderColor: '#334155' }}>
                {[
                  ['🏫', form.school],
                  ['📍', form.location],
                  ['📅', 'Tham gia: 01/01/2026'],
                ].map(([icon, val]) => (
                  <div key={val} className="flex items-center gap-2 text-xs justify-center" style={{ color: '#64748B' }}>
                    <span>{icon}</span><span>{val}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2 justify-center">
                <span className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'rgba(99,102,241,0.12)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.2)' }}>
                  ✅ Active
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}>
                  🎮 Player
                </span>
              </div>
            </div>

            {/* Account actions shortcuts */}
            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              {[
                { icon: '🔑', label: 'Đổi mật khẩu', screen: 'change-password' as Screen },
                { icon: '⚙️', label: 'Cài đặt tài khoản', screen: 'settings' as Screen },
                { icon: '🚪', label: 'Đăng xuất', screen: 'logout' as Screen, danger: true },
              ].map(({ icon, label, screen, danger }) => (
                <button key={screen} onClick={() => nav(screen)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-sm transition-all border-b last:border-0"
                  style={{ borderColor: '#334155', color: danger ? '#EF4444' : '#94A3B8' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = danger ? 'rgba(239,68,68,0.06)' : '#243044'
                    e.currentTarget.style.color = danger ? '#EF4444' : '#F8FAFC'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = danger ? '#EF4444' : '#94A3B8'
                  }}>
                  <span>{icon}</span>
                  <span>{label}</span>
                  <span className="ml-auto text-xs" style={{ color: '#475569' }}>›</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Edit form + stats + badges */}
          <div className="lg:col-span-2 space-y-5">
            {/* Info form */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              <h3 className="font-bold text-white mb-5 flex items-center gap-2">
                <span>👤</span> Thông tin cá nhân
                {editing && (
                  <span className="ml-auto text-xs px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: 'rgba(99,102,241,0.15)', color: '#818CF8' }}>Đang chỉnh sửa</span>
                )}
              </h3>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { key: 'name', label: 'Họ và tên', icon: '👤', type: 'text' },
                  { key: 'username', label: 'Tên tài khoản', icon: '@', type: 'text' },
                  { key: 'email', label: 'Email', icon: '✉', type: 'email' },
                  { key: 'school', label: 'Trường / Tổ chức', icon: '🏫', type: 'text' },
                  { key: 'location', label: 'Địa điểm', icon: '📍', type: 'text' },
                ].map(({ key, label, icon, type }) => (
                  <div key={key} className={key === 'email' || key === 'location' ? 'sm:col-span-2' : ''}>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#64748B' }}>{label}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={{ color: '#475569' }}>{icon}</span>
                      <input
                        type={type}
                        value={draft[key as keyof typeof draft]}
                        readOnly={!editing}
                        onChange={e => setDraft({ ...draft, [key]: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                        style={{
                          backgroundColor: editing ? '#0F172A' : 'rgba(15,23,42,0.5)',
                          border: `1px solid ${editing ? '#334155' : 'transparent'}`,
                          color: editing ? '#F8FAFC' : '#94A3B8',
                          cursor: editing ? 'text' : 'default',
                        }}
                        onFocus={e => { if (editing) e.target.style.borderColor = '#6366F1' }}
                        onBlur={e => { if (editing) e.target.style.borderColor = '#334155' }}
                      />
                    </div>
                  </div>
                ))}

                {/* Bio textarea */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#64748B' }}>Giới thiệu bản thân</label>
                  <textarea
                    value={draft.bio}
                    readOnly={!editing}
                    onChange={e => setDraft({ ...draft, bio: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all resize-none"
                    style={{
                      backgroundColor: editing ? '#0F172A' : 'rgba(15,23,42,0.5)',
                      border: `1px solid ${editing ? '#334155' : 'transparent'}`,
                      color: editing ? '#F8FAFC' : '#94A3B8',
                      cursor: editing ? 'text' : 'default',
                    }}
                    onFocus={e => { if (editing) e.target.style.borderColor = '#6366F1' }}
                    onBlur={e => { if (editing) e.target.style.borderColor = '#334155' }}
                  />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              <h3 className="font-bold text-white mb-4 flex items-center gap-2"><span>📊</span> Thống kê</h3>
              <div className="grid grid-cols-3 gap-3">
                {stats.map(s => (
                  <div key={s.label} className="rounded-xl p-4 text-center transition-all"
                    style={{ backgroundColor: '#0F172A', border: '1px solid #1E293B' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#334155'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#1E293B'}>
                    <div className="text-2xl mb-1">{s.icon}</div>
                    <div className="text-xl font-black" style={{ color: s.color }}>{s.value}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#475569' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Badges */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              <h3 className="font-bold text-white mb-4 flex items-center gap-2"><span>🎖️</span> Thành tích</h3>
              <div className="grid grid-cols-3 gap-3">
                {badges.map(b => (
                  <div key={b.label} className="rounded-xl p-4 text-center transition-all"
                    style={{
                      backgroundColor: b.earned ? 'rgba(99,102,241,0.06)' : '#0F172A',
                      border: `1px solid ${b.earned ? 'rgba(99,102,241,0.2)' : '#1E293B'}`,
                      opacity: b.earned ? 1 : 0.45,
                    }}>
                    <div className="text-3xl mb-1.5">{b.icon}</div>
                    <div className="text-sm font-bold text-white">{b.label}</div>
                    <div className="text-xs mt-0.5 leading-tight" style={{ color: '#64748B' }}>{b.desc}</div>
                    {b.earned && (
                      <div className="mt-2 inline-block px-2 py-0.5 rounded-full text-xs"
                        style={{ backgroundColor: 'rgba(34,197,94,0.12)', color: '#22C55E' }}>✓ Đạt được</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
