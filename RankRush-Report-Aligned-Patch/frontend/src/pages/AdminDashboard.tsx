import { useState } from 'react'
import type { Screen } from '../App'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts'

interface Props { nav: (s: Screen) => void }

const users = [
  { id: 'U001', name: 'Anh Nguyen', username: '@anh.ng', email: 'anh@example.com', role: 'Player', status: 'Active', score: 98420, created: '01/01/2026' },
  { id: 'U002', name: 'Nam Kim', username: '@namkim', email: 'nam@example.com', role: 'Player', status: 'Active', score: 87650, created: '02/01/2026' },
  { id: 'U003', name: 'Admin User', username: '@admin', email: 'admin@example.com', role: 'Admin', status: 'Active', score: 0, created: '01/01/2026' },
]

const redisLogs = [
  { cmd: 'ZADD', key: 'leaderboard:session:S001', result: '1', time: '0.12ms', ts: '14:27:03' },
  { cmd: 'ZINCRBY', key: 'leaderboard:session:S001', result: '1850', time: '0.08ms', ts: '14:27:02' },
  { cmd: 'ZREVRANGE', key: 'leaderboard:session:S001', result: '[anh.ng, namkim, ...]', time: '0.15ms', ts: '14:27:01' },
  { cmd: 'ZRANK', key: 'leaderboard:session:S001', result: '2', time: '0.06ms', ts: '14:26:58' },
  { cmd: 'ZSCORE', key: 'leaderboard:session:S001', result: '1850', time: '0.07ms', ts: '14:26:55' },
]

const menuItems = [
  { id: 'dashboard', label: 'Tổng quan', icon: '📊' },
  { id: 'users', label: 'Người dùng', icon: '👥' },
  { id: 'questions', label: 'Câu hỏi', icon: '❓' },
  { id: 'quizsets', label: 'Bộ đề', icon: '📋' },
  { id: 'rooms', label: 'Phòng chơi', icon: '🎮' },
  { id: 'leaderboard', label: 'Bảng xếp hạng', icon: '🏆' },
  { id: 'redis', label: 'Redis Explorer', icon: '🔴' },
  { id: 'performance', label: 'Kiểm thử', icon: '⚡' },
  { id: 'logs', label: 'Nhật ký', icon: '📝' },
  { id: 'settings', label: 'Cài đặt', icon: '⚙' },
]

export default function AdminDashboard({ nav }: Props) {
  const [activeMenu, setActiveMenu] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [deleteModal, setDeleteModal] = useState(false)

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A', display: 'flex' }}>
      {/* Sidebar */}
      <div className="hidden md:flex shrink-0 flex-col transition-all duration-200"
        style={{
          width: sidebarOpen ? '250px' : '60px',
          backgroundColor: '#111827',
          borderRight: '1px solid #1E293B',
        }}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b" style={{ borderColor: '#1E293B' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm shrink-0"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>Q</div>
          {sidebarOpen && <span className="font-bold text-white">RankRush Admin</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="ml-auto text-sm" style={{ color: '#64748B' }}>
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          {menuItems.map(item => (
            <button key={item.id} onClick={() => setActiveMenu(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
              style={{
                backgroundColor: activeMenu === item.id ? 'rgba(99,102,241,0.2)' : 'transparent',
                color: activeMenu === item.id ? '#818CF8' : '#64748B',
              }}>
              <span className="text-base shrink-0">{item.icon}</span>
              {sidebarOpen && item.label}
            </button>
          ))}
        </nav>

        {/* Back to player */}
        <div className="p-3 border-t" style={{ borderColor: '#1E293B' }}>
          <button onClick={() => nav('home')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all"
            style={{ color: '#64748B', backgroundColor: '#1E293B' }}>
            <span>←</span>
            {sidebarOpen && 'Về trang người chơi'}
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <div className="flex items-center gap-3 px-4 sm:px-6 py-3 border-b shrink-0"
          style={{ backgroundColor: '#111827', borderColor: '#1E293B' }}>
          <select value={activeMenu} onChange={e => setActiveMenu(e.target.value)} className="md:hidden max-w-40 px-3 py-2 rounded-lg text-sm outline-none" style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#CBD5E1' }}>
            {menuItems.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <nav className="hidden md:flex items-center gap-2 text-xs" style={{ color: '#64748B' }}>
            <span>Admin</span>
            <span>›</span>
            <span className="text-white">{menuItems.find(m => m.id === activeMenu)?.label}</span>
          </nav>
          <div className="flex-1" />
          <input type="text" placeholder="🔍 Tìm kiếm..."
            className="hidden lg:block px-3 py-1.5 rounded-lg text-sm outline-none w-48"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#94A3B8' }} />
          <button className="relative w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: '#94A3B8', backgroundColor: '#1E293B' }}>
            🔔
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500" />
          </button>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>AD</div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-6">
          {activeMenu === 'dashboard' && <DashboardContent />}
          {activeMenu === 'users' && <UsersContent users={users} onDelete={() => setDeleteModal(true)} />}
          {activeMenu === 'redis' && <RedisContent logs={redisLogs} />}
          {activeMenu === 'leaderboard' && <LeaderboardAdmin />}
          {(activeMenu === 'questions' || activeMenu === 'quizsets' || activeMenu === 'rooms' || activeMenu === 'performance' || activeMenu === 'logs' || activeMenu === 'settings') && (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="text-4xl mb-3">{menuItems.find(m => m.id === activeMenu)?.icon}</div>
                <p className="font-semibold text-white">{menuItems.find(m => m.id === activeMenu)?.label}</p>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>Module này đang được xây dựng</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirm modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-sm rounded-2xl p-6" style={{ backgroundColor: '#1E293B', border: '1px solid #EF4444' }}>
            <div className="text-3xl mb-3 text-center">⚠️</div>
            <h3 className="font-bold text-white text-center mb-2">Xác nhận xóa người dùng</h3>
            <p className="text-sm text-center mb-5" style={{ color: '#94A3B8' }}>
              Người dùng sẽ bị xóa khỏi các bảng xếp hạng và phòng chơi liên quan.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{ backgroundColor: '#334155', color: '#94A3B8' }}>Hủy</button>
              <button onClick={() => setDeleteModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ backgroundColor: '#EF4444' }}>Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DashboardContent() {
  const lineData = [
    { day: 'T2', plays: 145 }, { day: 'T3', plays: 230 }, { day: 'T4', plays: 180 },
    { day: 'T5', plays: 320 }, { day: 'T6', plays: 410 }, { day: 'T7', plays: 380 }, { day: 'CN', plays: 290 },
  ]
  const pieData = [{ name: 'Đúng', value: 68 }, { name: 'Sai', value: 32 }]
  const statCards = [
    { label: 'Tổng người dùng', value: '12,450', icon: '👥', delta: '+128', color: '#6366F1' },
    { label: 'Đang online', value: '347', icon: '🟢', delta: 'Trực tiếp', color: '#22C55E' },
    { label: 'Tổng câu hỏi', value: '4,820', icon: '❓', delta: '+24 tuần này', color: '#F59E0B' },
    { label: 'Phòng đang hoạt động', value: '18', icon: '🎮', delta: '3 PLAYING', color: '#8B5CF6' },
    { label: 'Tổng bộ đề', value: '256', icon: '📋', delta: '+5 tháng này', color: '#EF4444' },
    { label: 'Tổng lượt chơi', value: '89,320', icon: '🏆', delta: '+1,204 hôm nay', color: '#22C55E' },
  ]
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black text-white">Tổng quan hệ thống</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(s => (
          <div key={s.label} className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{s.icon}</span>
              <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(99,102,241,0.1)', color: '#818CF8' }}>{s.delta}</span>
            </div>
            <div className="text-2xl font-black text-white">{s.value}</div>
            <div className="text-xs mt-1" style={{ color: '#64748B' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          <h3 className="font-bold text-white mb-4">Lượt chơi 7 ngày qua</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={lineData}>
              <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8, color: '#F8FAFC' }} />
              <Line type="monotone" dataKey="plays" stroke="#6366F1" strokeWidth={2.5} dot={{ fill: '#6366F1', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          <h3 className="font-bold text-white mb-4">Tỷ lệ đúng/sai</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                <Cell fill="#22C55E" />
                <Cell fill="#EF4444" />
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 text-sm">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500" /><span style={{ color: '#94A3B8' }}>Đúng 68%</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500" /><span style={{ color: '#94A3B8' }}>Sai 32%</span></div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
        <h3 className="font-bold text-white mb-4">Hoạt động gần đây</h3>
        <div className="space-y-3">
          {[
            { icon: '🎮', text: 'Anh Nguyen đã tham gia phòng Lịch sử VN (VH001)', time: '14:27:03', type: 'join' },
            { icon: '✅', text: 'Nam Kim đã trả lời đúng câu hỏi #5 (+130 điểm)', time: '14:26:55', type: 'answer' },
            { icon: '🏆', text: 'Phòng Toán học nâng cao (MT002) đã bắt đầu', time: '14:25:00', type: 'start' },
            { icon: '📊', text: 'Điểm cập nhật: ZINCRBY leaderboard:session:S001 100 anh.ng', time: '14:24:50', type: 'redis' },
            { icon: '🏁', text: 'Phòng Địa lý ĐNA (DL004) đã kết thúc', time: '14:20:00', type: 'end' },
          ].map((e, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ backgroundColor: '#0F172A' }}>
              <span>{e.icon}</span>
              <span className="flex-1 text-sm" style={{ color: '#94A3B8' }}>{e.text}</span>
              <span className="text-xs font-mono" style={{ color: '#475569' }}>{e.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function UsersContent({ users, onDelete }: { users: typeof import('./AdminDashboard').default extends any ? any[] : any[]; onDelete: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-white">Quản lý người dùng</h2>
        <button className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
          + Thêm người dùng
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        <input placeholder="🔍 Tìm kiếm..." className="px-4 py-2 rounded-lg text-sm flex-1 outline-none"
          style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#F8FAFC' }} />
        <select className="px-3 py-2 rounded-lg text-sm outline-none" style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#64748B' }}>
          <option>Tất cả vai trò</option><option>Player</option><option>Admin</option>
        </select>
        <select className="px-3 py-2 rounded-lg text-sm outline-none" style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#64748B' }}>
          <option>Tất cả trạng thái</option><option>Active</option><option>Locked</option>
        </select>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}>📤 Xuất</button>
      </div>

      <div className="rounded-2xl overflow-x-auto" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
        <div style={{ minWidth: '980px' }}>
        <div className="grid text-xs font-semibold uppercase tracking-wider px-5 py-3"
          style={{ color: '#64748B', borderBottom: '1px solid #334155', gridTemplateColumns: '40px 50px 160px 140px 200px 80px 80px 100px 120px' }}>
          {['', 'ID', 'Họ tên', 'Username', 'Email', 'Vai trò', 'Trạng thái', 'Điểm', 'Thao tác'].map(h => <span key={h}>{h}</span>)}
        </div>
        {users.map((u, i) => (
          <div key={i} className="grid items-center px-5 py-3.5 border-b hover:bg-slate-800/30 transition-all"
            style={{ borderColor: '#334155', gridTemplateColumns: '40px 50px 160px 140px 200px 80px 80px 100px 120px' }}>
            <input type="checkbox" className="w-4 h-4 accent-indigo-500" />
            <span className="text-xs font-mono" style={{ color: '#64748B' }}>{u.id}</span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                {u.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-white truncate">{u.name}</span>
            </div>
            <span className="text-sm" style={{ color: '#94A3B8' }}>{u.username}</span>
            <span className="text-sm truncate" style={{ color: '#64748B' }}>{u.email}</span>
            <span className="text-xs px-2 py-1 rounded-full text-center"
              style={{ backgroundColor: u.role === 'Admin' ? 'rgba(239,68,68,0.1)' : 'rgba(99,102,241,0.1)', color: u.role === 'Admin' ? '#EF4444' : '#818CF8' }}>
              {u.role}
            </span>
            <span className="text-xs px-2 py-1 rounded-full text-center"
              style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22C55E' }}>{u.status}</span>
            <span className="text-sm font-bold" style={{ color: '#22C55E' }}>{u.score.toLocaleString()}</span>
            <div className="flex gap-1">
              {['👁', '✏', '🔒', '🗑'].map((icon, j) => (
                <button key={j} onClick={j === 3 ? onDelete : undefined}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all"
                  style={{ backgroundColor: '#334155', color: '#94A3B8' }}>
                  {icon}
                </button>
              ))}
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  )
}

function RedisContent({ logs }: { logs: typeof redisLogs }) {
  const [selectedKey, setSelectedKey] = useState('leaderboard:session:S001')
  const keys = ['leaderboard:session:S001', 'leaderboard:session:S002', 'session:S001:players', 'user:U001', 'stats:global']
  const zsetData = [
    { rank: 1, member: 'namkim', score: 2400 },
    { rank: 2, member: 'thuhang', score: 2100 },
    { rank: 3, member: 'anh.ng', score: 1850 },
    { rank: 4, member: 'duc.m', score: 1600 },
    { rank: 5, member: 'lanphuong', score: 1400 },
  ]
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-white">Redis Data Explorer</h2>
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Keys list */}
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          <div className="px-4 py-3 border-b" style={{ borderColor: '#334155' }}>
            <input placeholder="🔍 Tìm key..." className="w-full px-3 py-1.5 rounded-lg text-sm outline-none"
              style={{ backgroundColor: '#0F172A', border: '1px solid #334155', color: '#F8FAFC' }} />
          </div>
          <div className="divide-y" style={{ borderColor: '#334155' }}>
            {keys.map(k => (
              <button key={k} onClick={() => setSelectedKey(k)}
                className="w-full text-left px-4 py-3 text-sm transition-all"
                style={{ backgroundColor: selectedKey === k ? 'rgba(99,102,241,0.1)' : 'transparent', color: selectedKey === k ? '#818CF8' : '#94A3B8' }}>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-1.5 py-0.5 rounded font-mono" style={{ backgroundColor: '#334155', color: '#F59E0B' }}>
                    {k.includes('leaderboard') ? 'ZSET' : k.includes('players') ? 'SET' : 'HASH'}
                  </span>
                  <span className="truncate text-xs">{k}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Key details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs mb-1" style={{ color: '#64748B' }}>KEY</div>
                <div className="font-mono font-bold text-white">{selectedKey}</div>
              </div>
              <div className="flex gap-2">
                <span className="px-2 py-1 rounded text-xs font-mono font-bold" style={{ backgroundColor: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>ZSET</span>
                <button className="px-3 py-1 rounded-lg text-xs" style={{ backgroundColor: '#334155', color: '#94A3B8' }}>🗑 Xóa key</button>
                <button className="px-3 py-1 rounded-lg text-xs" style={{ backgroundColor: '#334155', color: '#94A3B8' }}>↻ Refresh</button>
              </div>
            </div>
            <div className="flex gap-6 text-xs mb-4" style={{ color: '#64748B' }}>
              <span>TTL: <b className="text-white">-1 (persistent)</b></span>
              <span>Memory: <b className="text-white">2.4 KB</b></span>
              <span>Members: <b className="text-white">5</b></span>
            </div>

            {/* ZSET data */}
            <div className="rounded-xl overflow-x-auto" style={{ border: '1px solid #334155' }}>
              <div style={{ minWidth: '520px' }}>
              <div className="grid text-xs font-semibold uppercase px-4 py-2"
                style={{ color: '#64748B', backgroundColor: '#0F172A', borderBottom: '1px solid #334155', gridTemplateColumns: '60px 1fr 100px 80px' }}>
                <span>Rank</span><span>Member</span><span className="text-right">Score</span><span className="text-center">Thao tác</span>
              </div>
              {zsetData.map(z => (
                <div key={z.rank} className="grid items-center px-4 py-2.5 border-b hover:bg-slate-800/30"
                  style={{ borderColor: '#334155', gridTemplateColumns: '60px 1fr 100px 80px' }}>
                  <span className="text-sm font-bold" style={{ color: '#64748B' }}>#{z.rank}</span>
                  <span className="text-sm font-mono" style={{ color: '#94A3B8' }}>{z.member}</span>
                  <span className="text-right text-sm font-black" style={{ color: '#22C55E' }}>{z.score}</span>
                  <div className="flex justify-center gap-1">
                    <button className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#334155', color: '#94A3B8' }}>✏</button>
                    <button className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444' }}>✕</button>
                  </div>
                </div>
              ))}
              </div>
            </div>
          </div>

          {/* Redis Commands log */}
          <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <h3 className="font-bold text-white mb-3">Lệnh Redis gần đây</h3>
            <div className="space-y-2">
              {logs.map((l, i) => (
                <div key={i} className="grid sm:grid-cols-[auto_1fr_auto_auto_auto] gap-2 sm:gap-3 items-center px-3 py-2.5 rounded-xl font-mono text-xs"
                  style={{ backgroundColor: '#0F172A' }}>
                  <span className="font-black px-2 py-0.5 rounded" style={{ backgroundColor: 'rgba(99,102,241,0.2)', color: '#818CF8' }}>{l.cmd}</span>
                  <span className="flex-1 truncate" style={{ color: '#64748B' }}>{l.key}</span>
                  <span style={{ color: '#22C55E' }}>{l.result.length > 16 ? l.result.slice(0, 16) + '…' : l.result}</span>
                  <span style={{ color: '#F59E0B' }}>{l.time}</span>
                  <span style={{ color: '#475569' }}>{l.ts}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LeaderboardAdmin() {
  const data = [
    { rank: 1, name: 'Nam Kim', score: 2400, correct: 20, avgTime: '6.2s', delta: 0, online: true },
    { rank: 2, name: 'Thu Hang', score: 2100, correct: 17, avgTime: '8.1s', delta: 1, online: true },
    { rank: 3, name: 'Anh Nguyen', score: 1850, correct: 15, avgTime: '9.3s', delta: -1, online: true },
  ]
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-white">Quản lý bảng xếp hạng</h2>
        <div className="flex flex-wrap gap-2">
          <button className="px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}>↻ Làm mới</button>
          <button className="px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>🗑 Reset</button>
          <button className="px-4 py-2 rounded-lg text-sm text-white" style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>📤 Xuất kết quả</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[['Tổng người chơi', '8', '#6366F1'], ['Điểm cao nhất', '2,400', '#F59E0B'], ['Điểm trung bình', '1,480', '#94A3B8'], ['Lần cập nhật', '47', '#22C55E']].map(([l, v, c]) => (
          <div key={l} className="rounded-xl p-4" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <div className="text-2xl font-black mb-1" style={{ color: c as string }}>{v}</div>
            <div className="text-xs" style={{ color: '#64748B' }}>{l}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl overflow-x-auto" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
        <div style={{ minWidth: '760px' }}>
        <div className="grid text-xs font-semibold uppercase px-5 py-3"
          style={{ color: '#64748B', borderBottom: '1px solid #334155', gridTemplateColumns: '60px 1fr 100px 100px 80px 60px 80px' }}>
          {['Hạng', 'Người chơi', 'Điểm', 'Câu đúng', 'TG TB', 'Delta', 'Online'].map(h => <span key={h}>{h}</span>)}
        </div>
        {data.map(r => (
          <div key={r.rank} className="grid items-center px-5 py-4 border-b hover:bg-slate-800/30 transition-all"
            style={{ borderColor: '#334155', gridTemplateColumns: '60px 1fr 100px 100px 80px 60px 80px' }}>
            <span className="font-bold" style={{ color: r.rank === 1 ? '#F59E0B' : r.rank === 2 ? '#94A3B8' : '#CD7C3A' }}>
              {r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : '🥉'}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                {r.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-sm font-semibold text-white">{r.name}</span>
            </div>
            <span className="font-black text-sm" style={{ color: '#22C55E' }}>{r.score.toLocaleString()}</span>
            <span className="text-sm" style={{ color: '#94A3B8' }}>{r.correct}</span>
            <span className="text-sm" style={{ color: '#64748B' }}>{r.avgTime}</span>
            <span className="text-sm font-bold" style={{ color: r.delta > 0 ? '#22C55E' : r.delta < 0 ? '#EF4444' : '#64748B' }}>
              {r.delta > 0 ? `↑${r.delta}` : r.delta < 0 ? `↓${Math.abs(r.delta)}` : '–'}
            </span>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${r.online ? 'bg-green-400 animate-live' : 'bg-gray-600'}`} />
              <span className="text-xs" style={{ color: r.online ? '#22C55E' : '#64748B' }}>{r.online ? 'Online' : 'Offline'}</span>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  )
}
