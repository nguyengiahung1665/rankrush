import { useEffect, useMemo, useState } from 'react'
import type { Screen } from '../../App'
import Header from '../../components/Header'
import { get, post } from '../../services/api'
import type { GameSession } from '../../types/api'

interface Props { nav: (screen: Screen) => void; onSelectSession: (sessionId: string) => void }

export default function IntegratedRooms({ nav, onSelectSession }: Props) {
  const [sessions, setSessions] = useState<GameSession[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => { setLoading(true); setError(''); try { setSessions(await get<GameSession[]>('/sessions')) } catch (err) { setError(err instanceof Error ? err.message : 'Không tải được phòng') } finally { setLoading(false) } }
  useEffect(() => {
    const storedQuery = localStorage.getItem('quizrank-room-query') || ''
    if (storedQuery) { setSearch(storedQuery); localStorage.removeItem('quizrank-room-query') }
    const code = new URLSearchParams(window.location.search).get('code')?.trim().toUpperCase() || ''
    if (code) {
      setRoomCode(code)
      void get<GameSession>(`/sessions/code/${encodeURIComponent(code)}`).then(async session => {
        await post(`/sessions/${session.id}/join`)
        onSelectSession(session.id)
        nav(session.status === 'PLAYING' ? 'quiz' : 'waiting')
      }).catch(err => setError(err instanceof Error ? err.message : 'Mã phòng không hợp lệ'))
    }
    void load()
  }, [])

  const filtered = useMemo(() => sessions.filter(item => {
    const text = `${item.name} ${item.roomCode} ${item.quiz.title} ${item.quiz.category}`.toLowerCase()
    return text.includes(search.toLowerCase()) && (status === 'ALL' || item.status === status)
  }), [sessions, search, status])

  const join = async (session: GameSession) => { setError(''); try { await post(`/sessions/${session.id}/join`); onSelectSession(session.id); nav(session.status === 'PLAYING' ? 'quiz' : 'waiting') } catch (err) { setError(err instanceof Error ? err.message : 'Không thể tham gia phòng') } }
  const joinByCode = async () => { if (!roomCode.trim()) return; try { const session = await get<GameSession>(`/sessions/code/${encodeURIComponent(roomCode.trim().toUpperCase())}`); await join(session) } catch (err) { setError(err instanceof Error ? err.message : 'Mã phòng không hợp lệ') } }

  const gradients = ['linear-gradient(135deg,#FFD978,#F59E0B)','linear-gradient(135deg,#93C5FD,#2563EB)','linear-gradient(135deg,#D8B4FE,#9333EA)','linear-gradient(135deg,#86EFAC,#10B981)','linear-gradient(135deg,#FCA5A5,#EF4444)']

  return <div className="app-page"><Header nav={nav} current="rooms" /><main className="page-wrap">
    <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5"><div><h1 className="rr-title text-3xl">Khám phá phòng thi</h1><p className="rr-subtitle mt-2">Tham gia ngay để kiểm tra kiến thức của bạn.</p></div><div className="flex gap-2 w-full xl:w-auto"><input value={roomCode} onChange={e => setRoomCode(e.target.value)} placeholder="Nhập mã phòng" className="rr-input flex-1 xl:w-56" /><button onClick={joinByCode} className="px-5 rr-btn-primary whitespace-nowrap">Tham gia</button></div></div>
    {error && <div className="rr-alert-error mt-5">{error}</div>}

    <div className="rr-card-flat p-3 mt-7 flex flex-col lg:flex-row gap-3 lg:items-center"><div className="relative flex-1"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm tên phòng, chủ đề..." className="rr-input pl-9" /></div><div className="flex flex-wrap gap-2">{[['ALL','Tất cả'],['WAITING','Đang chờ'],['PLAYING','Đang thi'],['FINISHED','Đã kết thúc']].map(([value,label]) => <button key={value} onClick={() => setStatus(value)} className="px-4 py-2 rounded-full text-xs font-bold" style={{ background: status === value ? '#5B4CF5' : '#F1F5F9', color: status === value ? '#fff' : '#64748B' }}>{label}</button>)}<button onClick={load} className="px-4 py-2 rr-btn-secondary text-xs">Làm mới</button></div></div>

    {loading ? <div className="py-20 text-center rr-subtitle">Đang tải dữ liệu từ Redis...</div> : <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 mt-6">
      {filtered.map((session,index) => <article key={session.id} className="rr-card rr-room-card">
        <div className="rr-room-cover" style={{ background: gradients[index % gradients.length] }}><span className="absolute right-4 top-4 rr-pill bg-slate-900/80 text-white">{session.roomCode}</span></div>
        <div className="rr-room-body"><div className="flex items-center gap-2"><span className="rr-pill bg-amber-50 text-amber-700">{session.quiz.category}</span><span className="text-xs text-slate-400">{session.quiz.questionCount} câu</span></div><h2 className="rr-title text-lg mt-3">{session.name}</h2><p className="rr-subtitle text-sm mt-1">{session.quiz.title}</p><div className="grid grid-cols-3 gap-2 mt-5 text-center"><Info value={session.quiz.questionCount} label="Câu hỏi"/><Info value={`${session.quiz.questionTimeSeconds}s`} label="Mỗi câu"/><Info value={`${session.playerCount}/${session.maxPlayers}`} label="Người chơi"/></div><div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100"><Status value={session.status}/><button disabled={session.status === 'FINISHED'} onClick={() => join(session)} className="px-4 py-2 text-sm disabled:opacity-40 rr-btn-primary">{session.status === 'PLAYING' ? 'Vào thi' : session.status === 'WAITING' ? 'Tham gia ngay' : 'Đã đóng'}</button></div></div>
      </article>)}
    </div>}
    {!loading && filtered.length === 0 && <div className="rr-card mt-6 p-14 text-center"><div className="text-4xl">⌕</div><h3 className="rr-title mt-3">Không tìm thấy phòng phù hợp</h3><p className="rr-subtitle text-sm mt-1">Hãy thử một từ khóa hoặc trạng thái khác.</p></div>}
  </main></div>
}

function Info({ value, label }: { value: string | number; label: string }) { return <div className="rr-muted-card p-3"><div className="font-black text-[#5B4CF5]">{value}</div><div className="text-[11px] text-slate-400 mt-1">{label}</div></div> }
function Status({ value }: { value: GameSession['status'] }) { const config = value === 'WAITING' ? ['Đang chờ','#10B981','#ECFDF5'] : value === 'PLAYING' ? ['Đang thi','#EF4444','#FFF1F2'] : ['Đã kết thúc','#64748B','#F1F5F9']; return <span className="rr-pill" style={{ color: config[1], background: config[2] }}>● {config[0]}</span> }
