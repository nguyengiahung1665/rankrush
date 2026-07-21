import { useState } from 'react'
import type { Screen } from '../App'
import Header from '../components/Header'

interface Props { nav: (s: Screen) => void }

const history = [
  { date: '13/07/2026 14:30', room: 'Lịch sử VN', topic: 'Lịch sử', score: 1850, rank: 3, correct: '15/20', accuracy: '75%', status: 'Hoàn thành' },
  { date: '12/07/2026 10:15', room: 'Toán nâng cao', topic: 'Toán học', score: 2100, rank: 1, correct: '20/20', accuracy: '100%', status: 'Hoàn thành' },
  { date: '11/07/2026 16:00', room: 'Văn học 12', topic: 'Văn học', score: 980, rank: 7, correct: '10/20', accuracy: '50%', status: 'Hoàn thành' },
  { date: '10/07/2026 09:30', room: 'Địa lý ĐNA', topic: 'Địa lý', score: 1420, rank: 5, correct: '13/20', accuracy: '65%', status: 'Hoàn thành' },
  { date: '09/07/2026 20:00', room: 'Sinh học 11', topic: 'Sinh học', score: 1760, rank: 2, correct: '17/20', accuracy: '85%', status: 'Hoàn thành' },
]

export default function HistoryPage({ nav }: Props) {
  const [search, setSearch] = useState('')
  const [detail, setDetail] = useState<number | null>(null)

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      <Header nav={nav} current="history" />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-black text-white mb-6">Lịch sử chơi</h1>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Tìm kiếm tên phòng..."
            className="px-4 py-2 rounded-lg text-sm outline-none flex-1 min-w-48"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#F8FAFC' }}
            onFocus={e => e.target.style.borderColor = '#6366F1'}
            onBlur={e => e.target.style.borderColor = '#334155'}
          />
          {['Chủ đề', 'Thứ hạng', 'Kết quả'].map(f => (
            <select key={f} className="px-4 py-2 rounded-lg text-sm outline-none"
              style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#64748B' }}>
              <option>Lọc {f}</option>
            </select>
          ))}
          <button className="px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: '#1E293B', color: '#94A3B8', border: '1px solid #334155' }}>
            ↺ Đặt lại
          </button>
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-x-auto" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          <div style={{ minWidth: '900px' }}>
          <div className="grid text-xs font-semibold uppercase tracking-wider px-6 py-3"
            style={{ color: '#64748B', borderBottom: '1px solid #334155', gridTemplateColumns: '140px 1fr 100px 80px 80px 80px 80px 80px 100px' }}>
            {['Ngày chơi', 'Tên phòng', 'Chủ đề', 'Điểm', 'Hạng', 'Đúng', 'Chính xác', 'Trạng thái', ''].map(h => <span key={h}>{h}</span>)}
          </div>

          {history.filter(h => h.room.toLowerCase().includes(search.toLowerCase())).map((h, i) => (
            <div key={i} className="grid items-center px-6 py-4 border-b hover:bg-slate-800/30 transition-all"
              style={{ borderColor: '#334155', gridTemplateColumns: '140px 1fr 100px 80px 80px 80px 80px 80px 100px' }}>
              <span className="text-xs" style={{ color: '#64748B' }}>{h.date}</span>
              <span className="font-semibold text-sm text-white">{h.room}</span>
              <span className="text-xs px-2 py-1 rounded-full text-center"
                style={{ backgroundColor: 'rgba(99,102,241,0.1)', color: '#818CF8' }}>{h.topic}</span>
              <span className="font-bold text-sm" style={{ color: '#22C55E' }}>{h.score.toLocaleString()}</span>
              <span className="font-bold text-sm" style={{ color: h.rank <= 3 ? '#F59E0B' : '#94A3B8' }}>#{h.rank}</span>
              <span className="text-sm" style={{ color: '#94A3B8' }}>{h.correct}</span>
              <span className="text-sm font-medium" style={{ color: parseFloat(h.accuracy) >= 80 ? '#22C55E' : parseFloat(h.accuracy) >= 60 ? '#F59E0B' : '#EF4444' }}>
                {h.accuracy}
              </span>
              <span className="text-xs px-2 py-1 rounded-full text-center"
                style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22C55E' }}>{h.status}</span>
              <button onClick={() => setDetail(detail === i ? null : i)}
                className="text-xs px-3 py-1.5 rounded-lg transition-all text-center"
                style={{ backgroundColor: '#334155', color: '#94A3B8' }}>
                Chi tiết
              </button>
            </div>
          ))}
          </div>
        </div>

        {/* Detail modal */}
        {detail !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ backgroundColor: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(4px)' }}>
            <div className="w-full max-w-xl rounded-2xl overflow-hidden"
              style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
              <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: '#334155' }}>
                <h3 className="font-bold text-white">Chi tiết lượt chơi · {history[detail].room}</h3>
                <button onClick={() => setDetail(null)} className="text-xl" style={{ color: '#64748B' }}>✕</button>
              </div>
              <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
                {Array.from({ length: 5 }, (_, i) => ({
                  q: `Câu hỏi số ${i + 1}`,
                  chosen: i % 3 === 0 ? 'B' : 'A',
                  correct: 'A',
                  points: i % 3 === 0 ? 0 : 100 + Math.floor(Math.random() * 50),
                  time: `${5 + Math.floor(Math.random() * 10)}s`,
                })).map((row, j) => (
                  <div key={j} className="flex items-center gap-4 p-3 rounded-xl"
                    style={{ backgroundColor: '#0F172A' }}>
                    <span className="text-sm text-white font-medium">{row.q}</span>
                    <div className="flex gap-2 ml-auto text-xs shrink-0">
                      <span style={{ color: row.chosen === row.correct ? '#22C55E' : '#EF4444' }}>
                        {row.chosen === row.correct ? '✓' : '✕'} {row.chosen}
                      </span>
                      <span style={{ color: '#64748B' }}>→ {row.correct}</span>
                      <span className="font-bold" style={{ color: '#22C55E' }}>+{row.points}</span>
                      <span style={{ color: '#64748B' }}>⏱{row.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
