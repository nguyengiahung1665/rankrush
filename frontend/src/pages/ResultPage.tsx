import { useEffect, useState } from 'react'
import type { Screen } from '../App'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts'

interface Props { nav: (s: Screen) => void }

const Confetti = () => {
  const pieces = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 2}s`,
    color: ['#6366F1', '#8B5CF6', '#22C55E', '#F59E0B', '#EF4444'][Math.floor(Math.random() * 5)],
    size: `${6 + Math.random() * 8}px`,
  }))
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {pieces.map(p => (
        <div key={p.id} className="absolute rounded-sm"
          style={{
            left: p.left,
            top: '-20px',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animation: `confetti-fall 3s ease-in ${p.delay} forwards`,
          }} />
      ))}
    </div>
  )
}

const compareData = [
  { name: 'Bạn', score: 1850, fill: '#6366F1' },
  { name: 'Trung bình', score: 1200, fill: '#334155' },
  { name: 'Top 1', score: 2400, fill: '#F59E0B' },
]

const topFinal = [
  { rank: 1, name: 'Nam Kim', score: 2400, correct: 18 },
  { rank: 2, name: 'Thu Hang', score: 2100, correct: 17 },
  { rank: 3, name: 'Anh Nguyen', score: 1850, correct: 15, isYou: true },
  { rank: 4, name: 'Duc Minh', score: 1600, correct: 13 },
  { rank: 5, name: 'Lan Phuong', score: 1400, correct: 12 },
]

export default function ResultPage({ nav }: Props) {
  const [show, setShow] = useState(false)
  useEffect(() => { setTimeout(() => setShow(true), 100) }, [])

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A', position: 'relative' }}>
      <Confetti />

      <div className="max-w-5xl mx-auto px-6 py-10 relative z-20">
        {/* Celebration */}
        <div className={`text-center mb-10 transition-all duration-700 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-6xl mb-4">🏆</div>
          <h1 className="text-4xl font-black text-white mb-2">Bạn đã hoàn thành trò chơi!</h1>
          <p style={{ color: '#94A3B8' }}>Lịch sử Việt Nam · Phòng VH001</p>
          <div className="flex items-center justify-center gap-8 mt-6">
            <div className="text-center">
              <div className="text-4xl font-black" style={{ color: '#22C55E' }}>1,850</div>
              <div className="text-sm" style={{ color: '#64748B' }}>Tổng điểm</div>
            </div>
            <div className="w-px h-12" style={{ backgroundColor: '#334155' }} />
            <div className="text-center">
              <div className="text-4xl font-black" style={{ color: '#F59E0B' }}>#3</div>
              <div className="text-sm" style={{ color: '#64748B' }}>Thứ hạng cuối</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Stats */}
          <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <h3 className="font-bold text-white mb-4">Thống kê chi tiết</h3>
            <div className="space-y-3">
              {[
                ['✅ Câu đúng', '15/20', '#22C55E'],
                ['❌ Câu sai', '5/20', '#EF4444'],
                ['🎯 Tỷ lệ chính xác', '75%', '#6366F1'],
                ['⏱ TG trả lời TB', '8.2 giây', '#94A3B8'],
                ['🚀 Điểm tốc độ', '+350', '#F59E0B'],
                ['🔥 Chuỗi dài nhất', '7 câu', '#8B5CF6'],
              ].map(([k, v, c]) => (
                <div key={k} className="flex justify-between items-center py-1.5 border-b" style={{ borderColor: '#334155' }}>
                  <span className="text-sm" style={{ color: '#94A3B8' }}>{k}</span>
                  <span className="font-bold text-sm" style={{ color: c as string }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Compare chart */}
          <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <h3 className="font-bold text-white mb-4">So sánh kết quả</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={compareData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={60} tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} label={{ position: 'right', fill: '#94A3B8', fontSize: 11 }}>
                  {compareData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 text-xs text-center" style={{ color: '#64748B' }}>Điểm so sánh với phòng</div>
          </div>

          {/* Top 5 */}
          <div className="rounded-2xl p-5" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
            <h3 className="font-bold text-white mb-4">Top 5 chung cuộc</h3>
            <div className="space-y-2">
              {topFinal.map(p => (
                <div key={p.rank} className="flex items-center gap-3 p-2.5 rounded-xl transition-all"
                  style={{
                    backgroundColor: p.isYou ? 'rgba(99,102,241,0.12)' : 'transparent',
                    border: p.isYou ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                  }}>
                  <span className="w-6 text-center text-sm font-black"
                    style={{ color: p.rank === 1 ? '#F59E0B' : p.rank === 2 ? '#94A3B8' : p.rank === 3 ? '#CD7C3A' : '#64748B' }}>
                    {p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : p.rank}
                  </span>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: p.isYou ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : '#334155' }}>
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="flex-1 text-sm font-medium" style={{ color: p.isYou ? '#818CF8' : '#94A3B8' }}>
                    {p.name}{p.isYou ? ' ★' : ''}
                  </span>
                  <span className="text-sm font-black" style={{ color: '#22C55E' }}>{p.score.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 justify-center">
          <button onClick={() => nav('waiting')}
            className="px-6 py-3 rounded-xl font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
            🔄 Chơi lại
          </button>
          <button onClick={() => nav('home')}
            className="px-6 py-3 rounded-xl font-semibold text-sm"
            style={{ backgroundColor: '#1E293B', color: '#F8FAFC', border: '1px solid #334155' }}>
            🏠 Về trang chủ
          </button>
          <button onClick={() => nav('history')}
            className="px-6 py-3 rounded-xl font-semibold text-sm"
            style={{ backgroundColor: '#1E293B', color: '#F8FAFC', border: '1px solid #334155' }}>
            📋 Xem lịch sử
          </button>
          <button onClick={() => nav('leaderboard')}
            className="px-6 py-3 rounded-xl font-semibold text-sm"
            style={{ backgroundColor: '#1E293B', color: '#F8FAFC', border: '1px solid #334155' }}>
            🏆 Bảng xếp hạng
          </button>
        </div>
      </div>
    </div>
  )
}
