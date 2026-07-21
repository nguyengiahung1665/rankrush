import { useEffect, useMemo, useState } from 'react'
import type { Screen } from '../App'

interface Props { nav: (s: Screen) => void }

const questions = [
  { text: 'Chiến dịch Điện Biên Phủ kết thúc vào ngày nào?', options: ['7/5/1954', '30/4/1975', '2/9/1945', '19/8/1945'], correct: 0 },
  { text: 'Ai là người viết bản Tuyên ngôn Độc lập năm 1945?', options: ['Võ Nguyên Giáp', 'Hồ Chí Minh', 'Trường Chinh', 'Phạm Văn Đồng'], correct: 1 },
  { text: 'Quốc khánh Việt Nam được tổ chức vào ngày nào?', options: ['1/5', '2/9', '20/11', '22/12'], correct: 1 },
  { text: 'Chiến dịch Hồ Chí Minh kết thúc vào năm nào?', options: ['1954', '1968', '1975', '1986'], correct: 2 },
]

const baseLeaderboard = [
  { rank: 1, name: 'Nam Kim', score: 2400, delta: 0 },
  { rank: 2, name: 'Thu Hang', score: 2100, delta: 1 },
  { rank: 3, name: 'Anh Nguyen', score: 1850, delta: 2, isYou: true },
  { rank: 4, name: 'Duc Minh', score: 1600, delta: -1 },
  { rank: 5, name: 'Lan Phuong', score: 1400, delta: 0 },
  { rank: 6, name: 'Bich Ngoc', score: 1260, delta: -2 },
  { rank: 7, name: 'Van Anh', score: 1150, delta: 0 },
  { rank: 8, name: 'Hoang Long', score: 980, delta: 1 },
  { rank: 9, name: 'Minh Tuan', score: 860, delta: 0 },
  { rank: 10, name: 'Quoc Huy', score: 720, delta: -1 },
]

const TIMER_MAX = 20
const TOTAL_QUESTIONS = 20

export default function QuizGame({ nav }: Props) {
  const [questionNumber, setQuestionNumber] = useState(1)
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [timer, setTimer] = useState(TIMER_MAX)
  const [score, setScore] = useState(1850)
  const [streak, setStreak] = useState(7)
  const [correctCount, setCorrectCount] = useState(15)
  const [answeredCount, setAnsweredCount] = useState(19)
  const [showToast, setShowToast] = useState(false)
  const [mobileLeaderboardOpen, setMobileLeaderboardOpen] = useState(false)

  const q = questions[(questionNumber - 1) % questions.length]

  useEffect(() => {
    if (submitted) return
    if (timer <= 0) {
      submitAnswer()
      return
    }

    const timeout = window.setTimeout(() => setTimer(value => value - 1), 1000)
    return () => window.clearTimeout(timeout)
  }, [timer, submitted])

  const bonus = Math.round((timer / TIMER_MAX) * 50)
  const isCorrect = selected === q.correct

  const liveLeaderboard = useMemo(
    () => baseLeaderboard.map(player => player.isYou ? { ...player, score } : player),
    [score],
  )

  const submitAnswer = () => {
    if (submitted) return
    setSubmitted(true)
    setAnsweredCount(value => value + 1)

    if (selected === q.correct) {
      setScore(value => value + 100 + bonus)
      setCorrectCount(value => value + 1)
      setStreak(value => value + 1)
      setShowToast(true)
      window.setTimeout(() => setShowToast(false), 2600)
    } else {
      setStreak(0)
    }
  }

  const nextQuestion = () => {
    if (questionNumber >= TOTAL_QUESTIONS) {
      nav('result')
      return
    }

    setQuestionNumber(value => value + 1)
    setSelected(null)
    setSubmitted(false)
    setTimer(TIMER_MAX)
  }

  const timerPercent = (timer / TIMER_MAX) * 100
  const timerColor = timer <= 5 ? '#EF4444' : timer <= 10 ? '#F59E0B' : '#6366F1'
  const circumference = 2 * Math.PI * 40

  const optionStyle = (index: number) => {
    const base = { backgroundColor: '#1E293B', borderColor: '#334155', color: '#F8FAFC' }
    if (!submitted) {
      return selected === index
        ? { backgroundColor: 'rgba(99,102,241,0.2)', borderColor: '#6366F1', color: '#F8FAFC' }
        : base
    }
    if (index === q.correct) return { backgroundColor: 'rgba(34,197,94,0.15)', borderColor: '#22C55E', color: '#F8FAFC' }
    if (index === selected) return { backgroundColor: 'rgba(239,68,68,0.15)', borderColor: '#EF4444', color: '#F8FAFC' }
    return { ...base, opacity: 0.48 }
  }

  const leaderboardPanel = (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#111827' }}>
      <div className="p-4 border-b" style={{ borderColor: '#1E293B' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>AN</div>
          <div className="min-w-0">
            <div className="font-semibold text-sm text-white">Anh Nguyen</div>
            <div className="text-xs" style={{ color: '#64748B' }}>Hạng trong phòng #3</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['Điểm', score.toLocaleString(), '#22C55E'],
            ['Hạng', '#3 ↑2', '#F59E0B'],
            ['Câu đúng', `${correctCount}/${answeredCount}`, '#818CF8'],
            ['Chuỗi', `${streak} câu`, '#F87171'],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-lg p-2.5 text-center" style={{ backgroundColor: '#1E293B' }}>
              <div className="text-sm font-black" style={{ color }}>{value}</div>
              <div className="text-xs mt-0.5" style={{ color: '#64748B' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-3 flex items-center gap-2 sticky top-0 border-b z-10"
          style={{ backgroundColor: '#111827', borderColor: '#1E293B' }}>
          <span className="font-semibold text-sm text-white">Top 10 trực tiếp</span>
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-bold animate-live"
            style={{ backgroundColor: 'rgba(239,68,68,0.2)', color: '#F87171' }}>LIVE</span>
        </div>
        {liveLeaderboard.map(player => (
          <div key={player.rank} className="flex items-center gap-2.5 px-4 py-2.5 border-b"
            style={{
              borderColor: '#1E293B',
              backgroundColor: player.isYou ? 'rgba(99,102,241,0.12)' : 'transparent',
            }}>
            <span className="w-5 text-center text-xs font-bold shrink-0"
              style={{ color: player.rank === 1 ? '#F59E0B' : player.rank === 2 ? '#CBD5E1' : player.rank === 3 ? '#CD7C3A' : '#64748B' }}>
              {player.rank}
            </span>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
              style={{ background: player.isYou ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : '#334155' }}>
              {player.name.slice(0, 2).toUpperCase()}
            </div>
            <span className="flex-1 text-xs font-medium truncate" style={{ color: player.isYou ? '#A5B4FC' : '#CBD5E1' }}>
              {player.name}{player.isYou ? ' (bạn)' : ''}
            </span>
            <span className="text-xs font-bold" style={{ color: '#22C55E' }}>{player.score.toLocaleString()}</span>
            {player.delta !== 0 && (
              <span className="text-xs font-bold" style={{ color: player.delta > 0 ? '#22C55E' : '#EF4444' }}>
                {player.delta > 0 ? `↑${player.delta}` : `↓${Math.abs(player.delta)}`}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="px-4 py-2 border-t text-xs flex justify-between" style={{ borderColor: '#1E293B', color: '#64748B' }}>
        <span>Độ trễ 12 ms</span><span>Đã đồng bộ</span>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: '#0F172A' }}>
      {showToast && (
        <div className="fixed top-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto z-50 px-4 py-3 rounded-xl shadow-2xl animate-rank"
          style={{ backgroundColor: '#1E293B', border: '1px solid #22C55E' }}>
          <span className="text-green-400 font-bold">↑ Bạn vừa tăng 2 bậc trong phòng!</span>
        </div>
      )}

      <header className="px-4 sm:px-6 py-3 border-b flex items-center gap-3 flex-wrap"
        style={{ backgroundColor: '#111827', borderColor: '#1E293B' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm"
          style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>Q</div>
        <div className="min-w-0 mr-auto">
          <div className="font-bold text-white text-sm sm:text-base truncate">Lịch sử Việt Nam</div>
          <div className="text-xs" style={{ color: '#64748B' }}>Phòng VH001</div>
        </div>
        <div className="text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg"
          style={{ backgroundColor: '#1E293B', color: '#A5B4FC' }}>Câu {questionNumber}/{TOTAL_QUESTIONS}</div>
        <div className="hidden sm:flex items-center gap-1.5 text-xs px-2 py-1 rounded-full"
          style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22C55E' }}>
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-live" /> Kết nối ổn định
        </div>
        <button type="button" onClick={() => setMobileLeaderboardOpen(true)}
          className="lg:hidden px-3 py-1.5 rounded-lg text-xs font-semibold"
          style={{ backgroundColor: '#1E293B', color: '#CBD5E1', border: '1px solid #334155' }}>
          Top 10
        </button>
      </header>

      <div className="flex flex-1 min-h-0">
        <main className="flex-1 px-4 sm:px-6 py-5 sm:py-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="h-1.5 rounded-full mb-5 overflow-hidden" style={{ backgroundColor: '#1E293B' }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${(questionNumber / TOTAL_QUESTIONS) * 100}%`, background: 'linear-gradient(90deg, #6366F1, #8B5CF6)' }} />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-5 items-center sm:items-start">
              <div className="shrink-0 relative w-24 h-24">
                <svg width="96" height="96" viewBox="0 0 96 96" aria-label={`${timer} giây còn lại`}>
                  <circle cx="48" cy="48" r="40" fill="none" stroke="#1E293B" strokeWidth="6" />
                  <circle cx="48" cy="48" r="40" fill="none" stroke={timerColor} strokeWidth="6"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - timerPercent / 100)}
                    strokeLinecap="round" transform="rotate(-90 48 48)"
                    style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-2xl font-black" style={{ color: timerColor }}>{timer}</span>
                  <span className="text-xs" style={{ color: '#64748B' }}>giây</span>
                </div>
              </div>

              <section className="flex-1 w-full rounded-2xl p-5 sm:p-6" style={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}>
                <div className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#818CF8' }}>Câu hỏi lịch sử</div>
                <p className="text-base sm:text-lg font-semibold text-white leading-relaxed">{q.text}</p>
              </section>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              {q.options.map((option, index) => (
                <button key={option} onClick={() => !submitted && setSelected(index)} disabled={submitted}
                  className="min-h-16 flex items-center gap-3 p-4 rounded-xl text-left transition-all border-2 font-medium"
                  style={{ ...optionStyle(index), cursor: submitted ? 'default' : 'pointer' }}>
                  <span className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-black shrink-0"
                    style={{
                      backgroundColor: submitted && index === q.correct ? '#22C55E' :
                        submitted && index === selected && !isCorrect ? '#EF4444' :
                          selected === index ? '#6366F1' : '#334155',
                      color: 'white',
                    }}>
                    {submitted && index === q.correct ? '✓' : submitted && index === selected && !isCorrect ? '✕' : ['A', 'B', 'C', 'D'][index]}
                  </span>
                  <span className="text-sm sm:text-base">{option}</span>
                </button>
              ))}
            </div>

            {!submitted ? (
              <button onClick={submitAnswer} disabled={selected === null}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all"
                style={{
                  background: selected !== null ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : '#1E293B',
                  opacity: selected === null ? 0.55 : 1,
                  cursor: selected === null ? 'not-allowed' : 'pointer',
                }}>
                Gửi đáp án
              </button>
            ) : (
              <div className="rounded-xl p-4" style={{
                backgroundColor: isCorrect ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                border: `1px solid ${isCorrect ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)'}`,
              }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="font-bold text-white">{isCorrect ? 'Đáp án chính xác!' : 'Đáp án chưa chính xác'}</div>
                    {!isCorrect && <div className="text-xs mt-1" style={{ color: '#94A3B8' }}>Đáp án đúng: {q.options[q.correct]}</div>}
                  </div>
                  {isCorrect && (
                    <div className="sm:text-right">
                      <div className="text-xl sm:text-2xl font-black" style={{ color: '#22C55E' }}>+{100 + bonus} điểm</div>
                      <div className="text-xs" style={{ color: '#64748B' }}>100 cơ bản + {bonus} tốc độ</div>
                    </div>
                  )}
                </div>
                <button onClick={nextQuestion} className="w-full py-2.5 rounded-xl font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                  {questionNumber >= TOTAL_QUESTIONS ? 'Xem kết quả →' : 'Câu tiếp theo →'}
                </button>
              </div>
            )}
          </div>
        </main>

        <aside className="hidden lg:block w-80 shrink-0 border-l overflow-hidden" style={{ borderColor: '#1E293B' }}>
          {leaderboardPanel}
        </aside>
      </div>

      {mobileLeaderboardOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" style={{ backgroundColor: 'rgba(15,23,42,0.78)', backdropFilter: 'blur(4px)' }}>
          <button aria-label="Đóng bảng xếp hạng" className="absolute inset-0 w-full h-full" onClick={() => setMobileLeaderboardOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[min(22rem,92vw)] shadow-2xl border-l" style={{ borderColor: '#334155' }}>
            <div className="absolute right-3 top-3 z-20">
              <button onClick={() => setMobileLeaderboardOpen(false)} className="w-9 h-9 rounded-xl font-bold"
                style={{ backgroundColor: '#334155', color: '#F8FAFC' }}>✕</button>
            </div>
            {leaderboardPanel}
          </div>
        </div>
      )}
    </div>
  )
}
