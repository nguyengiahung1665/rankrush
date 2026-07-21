import { useState } from 'react'
import type { Screen } from '../App'
import Header from '../components/Header'

interface Props { nav: (s: Screen) => void }

const allRooms = [
  { name: 'Lịch sử Việt Nam', code: 'VH001', quiz: 'Lịch sử VN tập 1', creator: 'Admin', players: 8, max: 15, questions: 20, time: '15 phút', start: '14:30', status: 'WAITING', topic: 'Lịch sử' },
  { name: 'Toán học nâng cao', code: 'MT002', quiz: 'Toán nâng cao', creator: 'GV Minh', players: 12, max: 12, questions: 15, time: '10 phút', start: '14:00', status: 'PLAYING', topic: 'Toán học' },
  { name: 'Văn học Việt Nam', code: 'VL003', quiz: 'Văn học 12', creator: 'GV Lan', players: 5, max: 10, questions: 25, time: '20 phút', start: '15:00', status: 'WAITING', topic: 'Văn học' },
  { name: 'Địa lý Đông Nam Á', code: 'DL004', quiz: 'Địa lý khu vực', creator: 'Admin', players: 10, max: 10, questions: 30, time: '25 phút', start: '13:30', status: 'FINISHED', topic: 'Địa lý' },
  { name: 'Sinh học tế bào', code: 'SH005', quiz: 'Sinh học 11', creator: 'GV Hoa', players: 3, max: 20, questions: 20, time: '15 phút', start: '16:00', status: 'WAITING', topic: 'Sinh học' },
  { name: 'Vật lý cơ bản', code: 'VL006', quiz: 'Vật lý 10', creator: 'GV Nam', players: 7, max: 15, questions: 20, time: '15 phút', start: '15:30', status: 'PLAYING', topic: 'Vật lý' },
]

const statusMap: Record<string, { bg: string; text: string; label: string }> = {
  WAITING: { bg: 'rgba(34,197,94,0.1)', text: '#22C55E', label: '● Đang chờ' },
  PLAYING: { bg: 'rgba(99,102,241,0.15)', text: '#818CF8', label: '▶ Đang chơi' },
  FINISHED: { bg: 'rgba(100,116,139,0.1)', text: '#64748B', label: '■ Kết thúc' },
}

export default function RoomsPage({ nav }: Props) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [topicFilter, setTopicFilter] = useState('ALL')
  const [roomCode, setRoomCode] = useState('')

  const filtered = allRooms.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.code.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter
    const matchTopic = topicFilter === 'ALL' || r.topic === topicFilter
    return matchSearch && matchStatus && matchTopic
  })

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      <Header nav={nav} current="rooms" />
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-1">Phòng chơi</h1>
          <p style={{ color: '#94A3B8' }} className="text-sm">Chọn một phòng hoặc nhập mã để tham gia</p>
        </div>

        {/* Join by code */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6 p-4 rounded-xl" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          <input
            type="text"
            value={roomCode}
            onChange={e => setRoomCode(e.target.value)}
            placeholder="Nhập mã phòng (VD: VH001)"
            className="flex-1 px-4 py-2.5 rounded-lg text-sm outline-none text-white"
            style={{ backgroundColor: '#0F172A', border: '1px solid #334155', color: '#F8FAFC' }}
            onFocus={e => e.target.style.borderColor = '#6366F1'}
            onBlur={e => e.target.style.borderColor = '#334155'}
          />
          <button onClick={() => nav('waiting')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg font-semibold text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
            Tham gia bằng mã
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Tìm kiếm phòng..."
            className="px-4 py-2 rounded-lg text-sm outline-none flex-1 min-w-48"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#F8FAFC' }}
            onFocus={e => e.target.style.borderColor = '#6366F1'}
            onBlur={e => e.target.style.borderColor = '#334155'}
          />
          <select value={topicFilter} onChange={e => setTopicFilter(e.target.value)}
            className="px-4 py-2 rounded-lg text-sm outline-none"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#94A3B8' }}>
            <option value="ALL">Tất cả chủ đề</option>
            {['Lịch sử', 'Toán học', 'Văn học', 'Địa lý', 'Sinh học', 'Vật lý'].map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-lg text-sm outline-none"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#94A3B8' }}>
            <option value="ALL">Tất cả trạng thái</option>
            <option value="WAITING">Đang chờ</option>
            <option value="PLAYING">Đang chơi</option>
            <option value="FINISHED">Đã kết thúc</option>
          </select>
          <button className="px-4 py-2 rounded-lg text-sm font-medium"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#94A3B8' }}>
            ↻ Làm mới
          </button>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20" style={{ color: '#64748B' }}>
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-semibold">Không tìm thấy phòng chơi nào</p>
            <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc tìm kiếm khác</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(r => {
              const st = statusMap[r.status]
              const pct = (r.players / r.max) * 100
              const full = r.players >= r.max
              return (
                <div key={r.code} className="rounded-2xl p-5 flex flex-col gap-4 transition-all"
                  style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#4F46E5')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#334155')}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-white">{r.name}</h3>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: st.bg, color: st.text }}>{st.label}</span>
                    </div>
                    <span className="font-mono text-xs px-2 py-1 rounded font-semibold"
                      style={{ backgroundColor: '#0F172A', color: '#6366F1' }}>{r.code}</span>
                  </div>

                  <div className="space-y-1.5 text-xs" style={{ color: '#94A3B8' }}>
                    <div className="flex justify-between">
                      <span>📋 {r.quiz}</span>
                      <span>👤 {r.creator}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>❓ {r.questions} câu</span>
                      <span>⏱ {r.time}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>🕐 Bắt đầu: {r.start}</span>
                      <span>📂 {r.topic}</span>
                    </div>
                  </div>

                  {/* Players bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5" style={{ color: '#64748B' }}>
                      <span>Người chơi</span>
                      <span style={{ color: full ? '#EF4444' : '#22C55E' }}>{r.players}/{r.max}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#334155' }}>
                      <div className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: full ? '#EF4444' : pct > 75 ? '#F59E0B' : '#22C55E' }} />
                    </div>
                  </div>

                  <button
                    onClick={() => r.status === 'WAITING' && !full && nav('waiting')}
                    disabled={r.status !== 'WAITING' || full}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                    style={{
                      background: r.status !== 'WAITING' || full ? '#334155' : 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                      opacity: r.status !== 'WAITING' || full ? 0.6 : 1,
                      cursor: r.status !== 'WAITING' || full ? 'not-allowed' : 'pointer',
                    }}>
                    {full ? '🔒 Phòng đã đầy' : r.status === 'PLAYING' ? '▶ Đang chơi' : r.status === 'FINISHED' ? '■ Đã kết thúc' : '🎮 Tham gia'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
