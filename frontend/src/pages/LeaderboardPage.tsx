import { useState } from 'react'
import type { Screen } from '../App'
import Header from '../components/Header'

interface Props { nav: (s: Screen) => void }

const topThree = [
  { rank: 2, name: 'Thu Hang', username: '@thuhang', score: 87650, correct: 158, badge: '🥈' },
  { rank: 1, name: 'Nam Kim', username: '@namkim', score: 98420, correct: 187, badge: '🥇' },
  { rank: 3, name: 'Duc Minh', username: '@duc.m', score: 75320, correct: 141, badge: '🥉' },
]

const rows = [
  { rank: 4, name: 'Lan Phuong', username: '@lanp', correct: 128, score: 68900, delta: 1, online: true },
  { rank: 5, name: 'Bich Ngoc', username: '@bichngoc', correct: 115, score: 61200, delta: -2, online: true },
  { rank: 6, name: 'Van Anh', username: '@vananh', correct: 108, score: 57800, delta: 0, online: false },
  { rank: 7, name: 'Hoang Long', username: '@hoanglong', correct: 98, score: 52100, delta: 3, online: true },
  { rank: 8, name: 'Minh Tuan', username: '@minhtuan', correct: 92, score: 48900, delta: -1, online: false },
  { rank: 9, name: 'Quoc Huy', username: '@quochuy', correct: 87, score: 44300, delta: 0, online: true },
  { rank: 10, name: 'Mai Linh', username: '@mailinh', correct: 82, score: 40100, delta: 2, online: false },
]

const tabs = ['Phòng hiện tại', 'Toàn hệ thống', 'Hôm nay', 'Tuần này', 'Tháng này']

export default function LeaderboardPage({ nav }: Props) {
  const [tab, setTab] = useState(1)

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F172A' }}>
      <Header nav={nav} current="leaderboard" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white mb-1">Bảng xếp hạng</h1>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-live" />
              <span style={{ color: '#22C55E' }}>Đang cập nhật trực tiếp</span>
              <span style={{ color: '#475569' }}>· Cập nhật lúc 14:27:03</span>
            </div>
          </div>
          <select className="px-4 py-2 rounded-lg text-sm outline-none"
            style={{ backgroundColor: '#1E293B', border: '1px solid #334155', color: '#94A3B8' }}>
            <option>Lịch sử Việt Nam – VH001</option>
            <option>Toán học nâng cao – MT002</option>
          </select>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 rounded-xl overflow-x-auto" style={{ backgroundColor: '#1E293B' }}>
          {tabs.map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all"
              style={{
                backgroundColor: tab === i ? '#6366F1' : 'transparent',
                color: tab === i ? 'white' : '#64748B',
              }}>
              {t}
            </button>
          ))}
        </div>

        {/* Podium */}
        <div className="flex items-end justify-center gap-2 sm:gap-4 mb-10 overflow-x-auto pb-2">
          {topThree.map((p) => {
            const isFirst = p.rank === 1
            const podiumH = isFirst ? 'h-28' : 'h-20'
            const podiumBg = p.rank === 1
              ? 'linear-gradient(180deg, #7C3AED, #4C1D95)'
              : p.rank === 2
                ? 'linear-gradient(180deg, #4B5563, #374151)'
                : 'linear-gradient(180deg, #92400E, #78350F)'
            const avatarBg = p.rank === 1
              ? 'linear-gradient(135deg, #F59E0B, #D97706)'
              : p.rank === 2
                ? 'linear-gradient(135deg, #94A3B8, #64748B)'
                : 'linear-gradient(135deg, #CD7C3A, #92400E)'

            return (
              <div key={p.rank} className={`flex flex-col items-center ${isFirst ? 'order-2' : p.rank === 2 ? 'order-1' : 'order-3'}`}>
                {isFirst && <div className="text-3xl mb-2">👑</div>}
                <div className="relative mb-2">
                  <div className={`${isFirst ? 'w-20 h-20' : 'w-16 h-16'} rounded-full flex items-center justify-center text-white font-black text-xl border-4`}
                    style={{ background: avatarBg, borderColor: isFirst ? '#F59E0B' : p.rank === 2 ? '#94A3B8' : '#CD7C3A' }}>
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                </div>
                <div className={`text-center mb-2 ${isFirst ? '' : 'opacity-90'}`}>
                  <div className="font-bold text-white text-sm">{p.name}</div>
                  <div className="text-xs" style={{ color: '#64748B' }}>{p.username}</div>
                  <div className="text-lg font-black mt-1" style={{ color: '#22C55E' }}>{p.score.toLocaleString()}</div>
                  <div className="text-xs" style={{ color: '#64748B' }}>{p.correct} câu đúng</div>
                </div>
                <div className={`w-24 sm:w-28 ${podiumH} rounded-t-xl flex items-center justify-center text-3xl font-black`}
                  style={{ background: podiumBg, color: p.rank === 1 ? '#F59E0B' : p.rank === 2 ? '#94A3B8' : '#CD7C3A' }}>
                  {p.rank}
                </div>
              </div>
            )
          })}
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-x-auto" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
          <div style={{ minWidth: '700px' }}>
          <div className="grid grid-cols-6 px-6 py-3 text-xs font-semibold uppercase tracking-wider"
            style={{ color: '#64748B', borderBottom: '1px solid #334155', gridTemplateColumns: '60px 1fr 100px 120px 80px 60px' }}>
            <span>Hạng</span>
            <span>Người chơi</span>
            <span className="text-right">Câu đúng</span>
            <span className="text-right">Tổng điểm</span>
            <span className="text-center">Thay đổi</span>
            <span className="text-center">Online</span>
          </div>

          {rows.map((r) => (
            <div key={r.rank} className="grid items-center px-6 py-3.5 transition-all hover:bg-slate-800/40 border-b"
              style={{ borderColor: '#1E293B', gridTemplateColumns: '60px 1fr 100px 120px 80px 60px' }}>
              <span className="font-bold text-sm" style={{ color: '#94A3B8' }}>#{r.rank}</span>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: '#334155' }}>
                  {r.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-sm text-white">{r.name}</div>
                  <div className="text-xs" style={{ color: '#64748B' }}>{r.username}</div>
                </div>
              </div>
              <span className="text-right text-sm font-medium" style={{ color: '#94A3B8' }}>{r.correct}</span>
              <span className="text-right text-sm font-bold" style={{ color: '#22C55E' }}>{r.score.toLocaleString()}</span>
              <div className="text-center">
                {r.delta === 0
                  ? <span className="text-xs" style={{ color: '#475569' }}>–</span>
                  : <span className="text-xs font-bold" style={{ color: r.delta > 0 ? '#22C55E' : '#EF4444' }}>
                    {r.delta > 0 ? `↑${r.delta}` : `↓${Math.abs(r.delta)}`}
                  </span>
                }
              </div>
              <div className="flex justify-center">
                <div className={`w-2.5 h-2.5 rounded-full ${r.online ? 'bg-green-400 animate-live' : 'bg-gray-600'}`} />
              </div>
            </div>
          ))}

          {/* Current user highlighted */}
          <div className="grid items-center px-6 py-3.5 border-t"
            style={{ borderColor: '#6366F1', backgroundColor: 'rgba(99,102,241,0.08)', gridTemplateColumns: '60px 1fr 100px 120px 80px 60px' }}>
            <span className="font-bold text-sm" style={{ color: '#818CF8' }}>#12</span>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>AN</div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm" style={{ color: '#818CF8' }}>Anh Nguyen (bạn)</span>
                  <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#6366F1', color: 'white' }}>Bạn</span>
                </div>
                <div className="text-xs" style={{ color: '#64748B' }}>@anh.ng</div>
              </div>
            </div>
            <span className="text-right text-sm font-medium" style={{ color: '#94A3B8' }}>74</span>
            <span className="text-right text-sm font-black" style={{ color: '#22C55E' }}>48,350</span>
            <div className="text-center">
              <span className="text-xs font-bold" style={{ color: '#22C55E' }}>↑2</span>
            </div>
            <div className="flex justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-live" />
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  )
}
