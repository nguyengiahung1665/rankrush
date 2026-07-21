import { useEffect, useState } from 'react'
import type { Screen } from '../../App'
import Header from '../../components/Header'
import { get } from '../../services/api'
import { getSocket } from '../../services/socket'
import type { GameSession, LeaderboardPayload, TeamLeaderboardRow, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; user: User; sessionId: string; onSelectSession: (id: string) => void }

export default function IntegratedLeaderboard({ nav, user, sessionId, onSelectSession }: Props) {
  const [sessions, setSessions] = useState<GameSession[]>([])
  const [payload, setPayload] = useState<LeaderboardPayload | null>(null)
  const [error, setError] = useState('')
  const [teams, setTeams] = useState<TeamLeaderboardRow[]>([])
  const load = () => Promise.all([get<LeaderboardPayload>(`/leaderboards/${sessionId}/top10`), get<TeamLeaderboardRow[]>(`/leaderboards/${sessionId}/teams`)]).then(([board,teamBoard]) => { setPayload(board); setTeams(teamBoard) }).catch(err => setError(err instanceof Error ? err.message : 'Không tải được bảng xếp hạng'))
  useEffect(() => { get<GameSession[]>('/sessions').then(setSessions).catch(() => undefined) }, [])
  useEffect(() => {
    void load()
    let disposed = false
    let activeSocket: Awaited<ReturnType<typeof getSocket>> = null
    const update = (data: LeaderboardPayload) => {
      if (data.sessionId !== sessionId) return
      setPayload(current => !current || Number(data.boardVersion || 0) >= Number(current.boardVersion || 0) ? data : current)
    }
    void getSocket().then(socket => {
      if (disposed || !socket) return
      activeSocket = socket
      socket.emit('session:join', { sessionId })
      socket.on('leaderboard:updated', update)
      socket.on('presence:changed', () => socket.emit('leaderboard:request', { sessionId }))
      socket.on('teamboard:updated', (data: { sessionId:string; leaderboard:TeamLeaderboardRow[] }) => data.sessionId === sessionId && setTeams(data.leaderboard))
    })
    const heartbeat = window.setInterval(() => activeSocket?.emit('presence:heartbeat', { sessionId }), 20_000)
    return () => {
      window.clearInterval(heartbeat)
      disposed = true
      activeSocket?.off('leaderboard:updated', update)
      activeSocket?.off('presence:changed')
      activeSocket?.off('teamboard:updated')
      activeSocket?.emit('session:leave', { sessionId })
    }
  }, [sessionId])

  const top = payload?.top10 || []
  return <div className="app-page"><Header nav={nav} current="leaderboard" /><main className="page-wrap">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
      <div><span className="rr-pill bg-emerald-50 text-emerald-700">● Cập nhật thời gian thực</span><h1 className="rr-title text-3xl sm:text-4xl mt-4">Bảng xếp hạng</h1><p className="rr-subtitle mt-2">Theo dõi Top 10 và vị trí hiện tại của bạn trong từng phòng thi.</p></div>
      <select value={sessionId} onChange={event => onSelectSession(event.target.value)} className="rr-select min-w-[280px]">{sessions.map(item => <option value={item.id} key={item.id}>{item.roomCode} · {item.name}</option>)}</select>
    </div>
    {error && <div className="rr-alert-error mt-5">{error}</div>}

    {sessions.find(item=>item.id===sessionId)?.mode==='TEAM' && <section className="mt-7 grid sm:grid-cols-2 gap-4">{teams.map((team,index)=><div key={team.teamId} className="rr-card p-5 flex items-center gap-4"><div className="w-12 h-12 rounded-2xl grid place-items-center text-white font-black" style={{background:index===0?'#5B4CF5':'#3B82F6'}}>{team.rank}</div><div className="flex-1"><div className="font-black">{team.teamName}</div><div className="text-xs rr-subtitle mt-1">Tổng điểm của các thành viên trong đội</div></div><div className="text-2xl font-black text-emerald-600">{team.score}</div></div>)}</section>}

    <section className="mt-7 rr-card p-5 sm:p-8">
      <div className="rr-podium">{[top[1],top[0],top[2]].map((row,index) => {
        const visualRank=[2,1,3][index]
        const color=visualRank===1?'#F59E0B':visualRank===2?'#94A3B8':'#F97316'
        const bg=visualRank===1?'#FFF7D6':visualRank===2?'#F1F5F9':'#FFF1E7'
        return <div key={visualRank} className="text-center rounded-2xl p-4 sm:p-6 border flex flex-col justify-end" style={{ minHeight:visualRank===1?260:220, background:bg, borderColor:color }}>
          <div className="text-4xl">{visualRank===1?'🏆':visualRank===2?'🥈':'🥉'}</div>
          <div className="rr-avatar w-16 h-16 sm:w-20 sm:h-20 mx-auto mt-4 text-sm" style={{ background:color }}>{row?.displayName.slice(0,2).toUpperCase() || '-'}</div>
          <div className="rr-title mt-4 truncate">{row?.displayName || 'Chưa có'}</div><div className="text-xl font-black mt-2" style={{ color }}>{row?.score || 0} điểm</div><div className="text-xs rr-subtitle mt-1">Hạng #{visualRank}</div>
        </div>
      })}</div>
    </section>

    <div className="rr-table-shell mt-7"><table className="rr-table"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Username</th><th>Điểm</th><th>Trạng thái</th></tr></thead><tbody>{top.map((row,index) => <tr key={row.userId} style={{ background:row.userId===user.id?'#FFF9DE':undefined }}>
      <td><span className="w-8 h-8 rounded-lg inline-grid place-items-center font-black text-xs" style={{ background:index===0?'#F59E0B':index===1?'#94A3B8':index===2?'#F97316':'#E2E8F0', color:index<3?'#fff':'#64748B' }}>{row.rank}</span></td>
      <td><div className="flex items-center gap-3"><div className="rr-avatar w-10 h-10 text-[10px]">{row.displayName.slice(0,2).toUpperCase()}</div><b>{row.displayName}{row.userId===user.id?' (Bạn)':''}</b></div></td>
      <td className="rr-subtitle">@{row.username}</td><td><b className="text-emerald-600 text-base">{row.score}</b></td><td><span className={`rr-pill ${row.online ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>● {row.online ? 'Online' : 'Offline'}</span></td>
    </tr>)}</tbody></table></div>

    {payload?.currentPlayer && <section className="rr-card mt-5 p-5 sm:p-6 flex flex-col sm:flex-row gap-5 sm:items-center justify-between">
      <div><div className="text-sm text-[#5B4CF5] font-bold">Vị trí của bạn trong phòng này</div><div className="rr-title text-xl mt-1">{user.displayName}</div></div>
      <div className="flex gap-10"><div><div className="text-xs rr-subtitle">Điểm</div><div className="text-3xl font-black text-emerald-600">{payload.currentPlayer.score}</div></div><div><div className="text-xs rr-subtitle">Hạng</div><div className="text-3xl font-black text-amber-500">#{payload.currentPlayer.rank ?? '-'}</div></div></div>
    </section>}
  </main></div>
}
