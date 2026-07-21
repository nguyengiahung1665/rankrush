import { useEffect, useMemo, useState } from 'react'
import type { Screen } from '../../App'
import { get, post } from '../../services/api'
import { getSocket } from '../../services/socket'
import { loadPreferences } from '../../services/preferences'
import type { CurrentQuestion, LeaderboardPayload, TeamLeaderboardRow, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; sessionId: string; user: User }
type AnswerResult = { answer: { selectedOption: string; correctAnswer: string; isCorrect: boolean; baseScore?: number; speedBonus?: number; scoreEarned: number; responseTime: number; totalElapsedMs: number }; score: number; leaderboard: LeaderboardPayload; finished: boolean; awaitingHost?: boolean; nextQuestionIndex: number; completionTimeMs: number | null }

export default function IntegratedQuizGame({ nav, sessionId, user }: Props) {
  const [current, setCurrent] = useState<CurrentQuestion | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardPayload | null>(null)
  const [selected, setSelected] = useState('')
  const [result, setResult] = useState<AnswerResult | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mobileBoard, setMobileBoard] = useState(false)
  const [teamBoard, setTeamBoard] = useState<TeamLeaderboardRow[]>([])
  const preferences = loadPreferences()

  const loadQuestion = async () => {
    setError('')
    try {
      await post(`/game/${sessionId}/start`)
      const data = await get<CurrentQuestion>(`/game/${sessionId}/current-question`)
      if (data.finished) { nav('result'); return }
      setCurrent(data)
      setSelected('')
      setResult(null)
      setElapsedMs(Math.max(0, Date.now() - new Date(data.attemptStartedAt).getTime()))
    } catch (err) { setError(err instanceof Error ? err.message : 'Không tải được câu hỏi') }
  }

  useEffect(() => {
    const recordVisibility = () => {
      const eventType = document.hidden ? 'TAB_HIDDEN' : 'TAB_VISIBLE'
      void post('/audit/client-event', { sessionId, eventType }).catch(() => undefined)
    }
    document.addEventListener('visibilitychange', recordVisibility)
    return () => document.removeEventListener('visibilitychange', recordVisibility)
  }, [sessionId])

  useEffect(() => {
    void loadQuestion()
    void get<LeaderboardPayload>(`/leaderboards/${sessionId}/top10`).then(setLeaderboard).catch(() => undefined)
    void get<TeamLeaderboardRow[]>(`/leaderboards/${sessionId}/teams`).then(setTeamBoard).catch(() => undefined)
    let disposed = false
    let activeSocket: Awaited<ReturnType<typeof getSocket>> = null
    const onBoard = (payload: LeaderboardPayload) => setLeaderboard(currentValue => !currentValue || Number(payload.boardVersion || 0) >= Number(currentValue.boardVersion || 0) ? payload : currentValue)
    const onFinished = () => nav('result')
    const onQuestionShown = () => void loadQuestion()
    const onTeamBoard = (data: { sessionId:string; leaderboard:TeamLeaderboardRow[] }) => data.sessionId === sessionId && setTeamBoard(data.leaderboard)
    if (preferences.wsEnabled) {
      void getSocket().then(socket => {
        if (disposed || !socket) return
        activeSocket = socket
        socket.emit('session:join', { sessionId })
        socket.on('leaderboard:updated', onBoard)
        socket.on('session:finished', onFinished)
        socket.on('question:shown', onQuestionShown)
        socket.on('teamboard:updated', onTeamBoard)
      })
    }
    const heartbeat = window.setInterval(() => activeSocket?.emit('presence:heartbeat', { sessionId }), 20_000)
    return () => {
      window.clearInterval(heartbeat)
      disposed = true
      activeSocket?.off('leaderboard:updated', onBoard)
      activeSocket?.off('session:finished', onFinished)
      activeSocket?.off('question:shown', onQuestionShown)
      activeSocket?.off('teamboard:updated', onTeamBoard)
      activeSocket?.emit('session:leave', { sessionId })
    }
  }, [sessionId])

  useEffect(() => {
    if (!current?.attemptStartedAt) return
    const timer = window.setInterval(() => setElapsedMs(Math.max(0, Date.now() - new Date(current.attemptStartedAt).getTime())), 1000)
    return () => window.clearInterval(timer)
  }, [current?.attemptStartedAt])

  const submit = async () => {
    if (!selected || result || loading) return
    setLoading(true); setError('')
    try {
      const data = await post<AnswerResult>(`/game/${sessionId}/answers`, { selectedOption: selected })
      setResult(data)
      setLeaderboard(data.leaderboard)
      if (data.completionTimeMs !== null) setElapsedMs(data.completionTimeMs)
    } catch (err) { setError(err instanceof Error ? err.message : 'Không gửi được đáp án') }
    finally { setLoading(false) }
  }
  const continueQuiz = async () => { if (result?.finished) { nav('result'); return } await loadQuestion() }
  const options = useMemo(() => {
    const question = current?.question
    return question ? [['A',question.optionA],['B',question.optionB],['C',question.optionC],['D',question.optionD]] : []
  }, [current])

  if (!current?.question) return <div className="app-page grid place-items-center px-5"><div className="rr-card p-8 text-center max-w-lg w-full">{error ? <><div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 grid place-items-center text-2xl mx-auto">!</div><h2 className="rr-title text-xl mt-4">Chưa thể mở câu hỏi</h2><p className="rr-subtitle mt-3 leading-6">{error}</p><div className="flex flex-wrap justify-center gap-3 mt-6"><button onClick={() => void loadQuestion()} className="px-5 py-2.5 rr-btn-primary">Thử tải lại</button><button onClick={() => nav('rooms')} className="px-5 py-2.5 rr-btn-secondary">Chọn phòng khác</button></div></> : <><div className="w-12 h-12 rounded-full border-4 border-[#5B4CF5] border-t-transparent animate-spin mx-auto"/><p className="rr-subtitle mt-5">Đang bắt đầu lượt thi...</p></>}</div></div>

  const board = <LeaderboardPanel payload={leaderboard} userId={user.id} teams={current?.settings?.mode === 'TEAM' ? teamBoard : []} />
  const answerStyles: Record<string,{ bg:string; border:string; icon:string }> = {
    A:{bg:'linear-gradient(135deg,#F34D55,#E7353E)',border:'#D92731',icon:'▲'},
    B:{bg:'linear-gradient(135deg,#4A8EF7,#3478EA)',border:'#2865CE',icon:'◆'},
    C:{bg:'linear-gradient(135deg,#FFAC18,#F29200)',border:'#D67E00',icon:'●'},
    D:{bg:'linear-gradient(135deg,#20BF8A,#0EA875)',border:'#087F59',icon:'■'},
  }
  const progress = Math.round(((current.questionIndex + 1) / current.totalQuestions) * 100)

  return <div className={`rr-game-shell ${current.settings?.seriousMode ? 'rr-serious-mode' : ''}`}>
    <header className="min-h-[72px] px-4 sm:px-7 bg-[var(--rr-card)] border-b rr-divider flex items-center gap-3 sticky top-0 z-30">
      <div className="rr-brand-mark shrink-0">⚡</div>
      <div className="mr-auto min-w-0"><div className="font-black truncate">{current.sessionName || 'Phòng thi'} · {current.roomCode || sessionId}</div><div className="text-[11px] text-emerald-600">● Tự chuyển câu theo tốc độ riêng</div></div>
      <span className="hidden sm:inline-flex rr-pill bg-[#F0EEFF] text-[#5B4CF5]">Hạng #{leaderboard?.currentPlayer?.rank ?? '-'}</span>
      <span className="rr-pill rr-muted-card">Điểm: <b>{leaderboard?.currentPlayer?.score ?? 0}</b></span>
      <div className="rr-pill border border-red-200 bg-red-50 text-red-600">⏱ {formatDuration(elapsedMs)}</div>
      {current.settings?.showLeaderboard !== false && <button onClick={() => setMobileBoard(true)} className="lg:hidden px-3 py-2 rr-btn-secondary text-xs">Top 10</button>}
    </header>

    <div className="rr-game-layout">
      <main className="rr-game-main">
        <div className="rr-game-content">
          {error && <div className="rr-alert-error mb-5">{error}</div>}
          <div className="flex justify-between text-xs font-semibold rr-subtitle"><span>Câu {current.questionIndex + 1}/{current.totalQuestions}</span><span>{progress}% hoàn thành</span></div>
          <div className="h-2 rounded-full bg-slate-200 mt-2 mb-6 overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width:`${progress}%`, background:'linear-gradient(90deg,#5B4CF5,#8B5CF6)' }} /></div>

          <section className="rr-card rr-question-card">
            <span className="rr-pill bg-[#F0EEFF] text-[#5B4CF5]">{current.question.category}</span>
            <h1 className="rr-title text-2xl sm:text-[34px] leading-[1.35] mt-5 max-w-4xl">{current.question.content}</h1>
          </section>

          <div className="rr-answer-grid mt-5">{options.map(([key,text]) => {
            const correct = result?.answer.correctAnswer === key
            const wrong = Boolean(result && selected === key && !correct)
            const active = selected === key && !result
            const base = answerStyles[key]
            const background = correct ? 'linear-gradient(135deg,#20BF8A,#0EA875)' : wrong ? 'linear-gradient(135deg,#F34D55,#E7353E)' : base.bg
            return <button key={key} disabled={!!result} onClick={() => setSelected(key)} className="rr-answer" style={{ background, border:`3px solid ${active ? '#111827' : correct || wrong ? '#fff' : base.border}`, outline:active?'4px solid rgba(91,76,245,.2)':'none', opacity:result && !correct && !wrong ? .58 : 1 }}>
              <span className="w-8 h-8 rounded-lg bg-white/18 grid place-items-center shrink-0">{correct ? '✓' : wrong ? '✕' : base.icon}</span><span>{text}</span>
            </button>
          })}</div>

          {!result ? <button disabled={!selected || loading} onClick={submit} className="mt-5 w-full py-3.5 rr-btn-primary disabled:opacity-45">{loading ? 'Đang ghi nhận...' : selected ? 'Gửi đáp án' : 'Chọn một đáp án'}</button> : <section className="rr-card mt-5 p-5 sm:p-6 animate-rank" style={{ borderColor:result.answer.isCorrect?'#A7F3D0':'#FECACA' }}>
            <div className="flex flex-col sm:flex-row gap-5 justify-between sm:items-center">
              <div><span className={`rr-pill ${result.answer.isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{result.answer.isCorrect ? '✓ CHÍNH XÁC' : '✕ CHƯA CHÍNH XÁC'}</span><h3 className="rr-title text-xl mt-3">Đáp án đúng: {result.answer.correctAnswer}</h3><p className="rr-subtitle text-sm mt-1">Thời gian trả lời câu này: {formatDuration(result.answer.responseTime)}</p></div>
              <div className="sm:text-right"><div className="text-4xl font-black text-emerald-600">+{result.answer.scoreEarned}</div>{preferences.showSpeedBonus && <div className="text-xs rr-subtitle mt-1">Điểm gốc {result.answer.baseScore ?? result.answer.scoreEarned} · thưởng tốc độ +{result.answer.speedBonus ?? 0}</div>}</div>
            </div>
            {result.awaitingHost ? <div className="rr-alert-info mt-5 text-center">Đáp án đã ghi nhận. Đang chờ quản trị viên chuyển sang câu tiếp theo...</div> : <button onClick={continueQuiz} className="mt-5 w-full py-3 rr-btn-primary">{result.finished ? `Hoàn thành trong ${formatDuration(result.completionTimeMs || elapsedMs)} · Xem kết quả` : 'Câu tiếp theo →'}</button>}
          </section>}
        </div>
      </main>
      {current.settings?.showLeaderboard !== false && <aside className="rr-live-panel">{board}</aside>}
    </div>

    {current.settings?.showLeaderboard !== false && mobileBoard && <div className="fixed inset-0 z-50 lg:hidden bg-slate-900/50"><button className="absolute inset-0" onClick={() => setMobileBoard(false)} aria-label="Đóng"/><div className="absolute right-0 top-0 bottom-0 w-[min(23rem,94vw)] bg-[var(--rr-card)] shadow-2xl"><button onClick={() => setMobileBoard(false)} className="absolute right-3 top-3 z-10 w-9 h-9 rr-btn-secondary">✕</button>{board}</div></div>}
  </div>
}

function formatDuration(milliseconds:number){const total=Math.max(0,Math.floor(milliseconds/1000));const minutes=Math.floor(total/60);const seconds=total%60;return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`}
function LeaderboardPanel({ payload, userId, teams }: { payload: LeaderboardPayload | null; userId: string; teams: TeamLeaderboardRow[] }) {
  return <div className="h-full flex flex-col bg-[var(--rr-card)]">
    <div className="p-5 border-b rr-divider"><h2 className="rr-title text-lg">Bảng xếp hạng trực tiếp</h2><p className="text-[11px] text-emerald-600 mt-1">● Đang cập nhật</p></div>
    {teams.length>0&&<div className="p-3 border-b rr-divider grid grid-cols-2 gap-2">{teams.map((team,index)=><div key={team.teamId} className="rr-muted-card p-3 text-center"><div className="text-xs font-bold" style={{color:index===0?'#5B4CF5':'#3B82F6'}}>{team.teamName}</div><div className="text-xl font-black mt-1">{team.score}</div></div>)}</div>}
    <div className="flex-1 overflow-auto p-3 space-y-2">{payload?.top10.map((row,index) => <div key={row.userId} className="flex items-center gap-3 p-3 rounded-xl border" style={{ background:row.userId===userId?'#FFF7D6':'var(--rr-card-soft)',borderColor:row.userId===userId?'#FACC15':'var(--rr-border)' }}>
      <span className="w-7 h-7 rounded-lg grid place-items-center text-xs font-black" style={{ background:index===0?'#F59E0B':index===1?'#94A3B8':index===2?'#F97316':'#E2E8F0',color:index<3?'#fff':'#64748B' }}>{row.rank}</span>
      <div className="rr-avatar w-9 h-9 text-[10px]" style={{ background:['#3B82F6','#10B981','#8B5CF6','#F59E0B','#EC4899'][index%5] }}>{row.displayName.slice(0,2).toUpperCase()}</div>
      <div className="min-w-0 flex-1"><div className="text-sm font-bold truncate">{row.displayName}</div><div className="text-[11px] rr-subtitle truncate">@{row.username}</div></div><b>{row.score}</b>
    </div>) || <div className="p-5 rr-subtitle text-sm">Đang kết nối...</div>}</div>
    <div className="p-3 border-t rr-divider text-[11px] rr-subtitle">Cập nhật: {payload ? new Date(payload.updatedAt).toLocaleTimeString('vi-VN') : 'đang kết nối...'}</div>
  </div>
}
