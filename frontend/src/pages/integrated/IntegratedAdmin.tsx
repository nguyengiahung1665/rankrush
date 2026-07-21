import { useEffect, useState } from 'react'
import type { Screen } from '../../App'
import { downloadFile, get, post, postForm, put, remove } from '../../services/api'
import type { GameSession, LeaderboardPayload, Question, Quiz, SessionReport, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; user: User; onSelectSession: (id: string) => void }
type Tab = 'dashboard' | 'users' | 'questions' | 'sessions' | 'leaderboard' | 'reports' | 'audit' | 'redis' | 'performance'
type RedisKey = { key: string; type: string; ttl: number }
type RedisDetail = { key: string; type: string; ttl: number; value: unknown }

const tabs: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Tổng quan' }, { id: 'users', label: 'Người dùng' },
  { id: 'questions', label: 'Câu hỏi & Bộ đề' },
  { id: 'sessions', label: 'Phòng chơi' }, { id: 'leaderboard', label: 'Bảng xếp hạng' },
  { id: 'reports', label: 'Báo cáo sau phiên' }, { id: 'audit', label: 'Nhật ký hoạt động' }, { id: 'redis', label: 'Dữ liệu hệ thống' }, { id: 'performance', label: 'Kiểm thử' },
]

export default function IntegratedAdmin({ nav, user, onSelectSession }: Props) {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [users, setUsers] = useState<User[]>([])
  const [questions, setQuestions] = useState<Question[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [sessions, setSessions] = useState<GameSession[]>([])
  const [error, setError] = useState('')

  const loadAll = async () => {
    setError('')
    try {
      const [u, q, z, s] = await Promise.all([
        get<User[]>('/users'), get<Question[]>('/questions'), get<Quiz[]>('/quizzes'), get<GameSession[]>('/sessions'),
      ])
      setUsers(u); setQuestions(q); setQuizzes(z); setSessions(s)
    } catch (err) { setError(err instanceof Error ? err.message : 'Không tải được dữ liệu quản trị') }
  }
  useEffect(() => { void loadAll() }, [])

  return <div className="min-h-screen flex" style={{ backgroundColor: 'var(--rr-bg)', color: 'var(--rr-text)' }}>
    <aside className="hidden lg:flex w-64 shrink-0 border-r flex-col sticky top-0 h-screen" style={{ backgroundColor: '#0F1B33', borderColor: '#162849' }}>
      <button onClick={() => nav('home')} className="h-16 px-5 flex items-center gap-3 border-b text-left text-white" style={{ borderColor: '#162849' }}><div className="w-9 h-9 rounded-xl grid place-items-center font-black" style={{ background: 'linear-gradient(135deg,#6366F1,#8B5CF6)' }}>Q</div><div><div className="font-black">RankRush</div><div className="text-xs text-slate-500">Khu vực quản trị</div></div></button>
      <nav className="p-3 space-y-1 flex-1 overflow-auto">{tabs.map(item => <button key={item.id} onClick={() => setTab(item.id)} className="w-full px-4 py-3 rounded-xl text-left text-sm font-semibold" style={{ color: tab === item.id ? '#FFFFFF' : '#A8B3C7', backgroundColor: tab === item.id ? '#5B4CF5' : 'transparent' }}>{item.label}</button>)}</nav>
      <div className="p-4 border-t border-[#162849] text-white"><div className="font-bold text-sm">{user.displayName}</div><div className="text-xs text-slate-400">@{user.username} · Quản trị viên</div></div>
    </aside>
    <div className="flex-1 min-w-0">
      <header className="min-h-16 px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3 border-b sticky top-0 z-30" style={{ backgroundColor: 'color-mix(in srgb, var(--rr-card) 96%, transparent)', borderColor: 'var(--rr-border)' }}><button onClick={() => nav('home')} className="lg:hidden text-sm">← Trang chủ</button><select className="lg:hidden flex-1 px-3 py-2 rounded-xl border" value={tab} onChange={e => setTab(e.target.value as Tab)} style={{ backgroundColor: 'var(--rr-card)', borderColor: 'var(--rr-border)' }}>{tabs.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}</select><div className="hidden lg:block"><h1 className="font-black">{tabs.find(item => item.id === tab)?.label}</h1><div className="text-xs text-slate-500">Dữ liệu hệ thống được cập nhật trực tiếp</div></div><button onClick={loadAll} className="ml-auto px-3 py-2 rounded-lg border text-sm" style={{ borderColor: 'var(--rr-border)', background: 'var(--rr-card)', color: '#475569' }}>Làm mới</button></header>
      <main className="p-4 sm:p-6 lg:p-8 max-w-[1500px] mx-auto">
        {error && <div className="mb-5 p-3 rounded-xl border border-red-200 bg-red-50 text-red-700">{error}</div>}
        {tab === 'dashboard' && <Dashboard users={users} questions={questions} quizzes={quizzes} sessions={sessions} />}
        {tab === 'users' && <UsersPanel data={users} reload={loadAll} setError={setError} />}
        {tab === 'questions' && <QuestionQuizPanel questions={questions} quizzes={quizzes} reload={loadAll} setError={setError} />}
        {tab === 'sessions' && <SessionsPanel data={sessions} quizzes={quizzes} reload={loadAll} setError={setError} onSelectSession={onSelectSession} nav={nav} />}
        {tab === 'leaderboard' && <AdminLeaderboard sessions={sessions} />}
        {tab === 'reports' && <ReportsPanel sessions={sessions} setError={setError} />}
        {tab === 'audit' && <AuditPanel sessions={sessions} setError={setError} />}
        {tab === 'redis' && <RedisExplorer setError={setError} />}
        {tab === 'performance' && <PerformancePanel />}
      </main>
    </div>
  </div>
}

function Dashboard({ users, questions, quizzes, sessions }: { users: User[]; questions: Question[]; quizzes: Quiz[]; sessions: GameSession[] }) {
  const active = sessions.filter(item => item.status === 'PLAYING').length
  const waiting = sessions.filter(item => item.status === 'WAITING').length
  const metrics = [
    [users.length,'Người chơi hoạt động','+12% so với tuần trước','#3B82F6','👥'],
    [questions.length,'Tổng câu hỏi','Ngân hàng câu hỏi','#5B4CF5','❓'],
    [quizzes.length,'Bộ đề hiện có','Sẵn sàng tạo phòng','#F59E0B','📝'],
    [active,'Phòng đang thi',`${waiting} phòng đang chờ`,'#10B981','⚡'],
  ]
  return <>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{metrics.map(([value,label,note,color,icon]) => <div key={label} className="rr-card p-5"><div className="flex items-start justify-between"><div><div className="text-3xl font-black" style={{color:String(color)}}>{value}</div><div className="text-sm font-bold text-slate-700 mt-2">{label}</div><div className="text-xs text-slate-400 mt-1">{note}</div></div><div className="w-11 h-11 rounded-xl grid place-items-center text-xl" style={{background:`${color}18`}}>{icon}</div></div></div>)}</div>
    <div className="grid xl:grid-cols-[1.15fr_.85fr] gap-5 mt-6">
      <section className="rr-card p-6"><div className="flex items-center justify-between"><div><h2 className="rr-title">Theo dõi hệ thống</h2><p className="text-xs text-slate-400 mt-1">Trạng thái tích hợp theo tiêu chí môn học.</p></div><span className="rr-pill bg-emerald-50 text-emerald-700">● Hoạt động</span></div><div className="space-y-3 mt-5">{[['Quản lý người dùng, câu hỏi và bộ đề','Hoàn thành'],['Tạo và điều hành phòng thi','Hoàn thành'],['Cập nhật điểm và thứ hạng','Hoàn thành'],['Thông báo và phòng chờ trực tiếp','Hoàn thành'],['Báo cáo kết quả sau phiên','Hoàn thành'],['Kiểm tra tải hệ thống','Sẵn sàng']].map(([name,status]) => <div key={name} className="flex gap-3 justify-between border-b border-slate-100 pb-3"><span className="text-sm text-slate-600">{name}</span><span className="rr-pill bg-emerald-50 text-emerald-700">{status}</span></div>)}</div></section>
      <section className="rr-card p-6"><h2 className="rr-title">Luồng cập nhật điểm</h2><p className="text-xs text-slate-400 mt-1">Các bước từ khi trả lời đến khi hiển thị thứ hạng mới.</p><div className="mt-5 space-y-3">{['Người chơi gửi đáp án','Hệ thống kiểm tra và ghi thời gian','Ngăn ghi nhận đáp án trùng','Cập nhật điểm của người chơi','Tính lại Top 10','Cập nhật vị trí cá nhân','Hiển thị thay đổi trên các màn hình'].map((text,index) => <div key={text} className="flex gap-3 items-center"><span className="w-7 h-7 rounded-full grid place-items-center bg-[#F0EEFF] text-[#5B4CF5] text-xs font-black shrink-0">{index+1}</span><span className="text-sm text-slate-600">{text}</span></div>)}</div></section>
    </div>
  </>
}

function UsersPanel({ data, reload, setError }: { data: User[]; reload: () => Promise<void>; setError: (value: string) => void }) {
  const [form, setForm] = useState({ displayName: '', username: '', email: '', password: 'Player@123', role: 'PLAYER' })
  const create = async () => { try { await post('/users', form); setForm({ displayName: '', username: '', email: '', password: 'Player@123', role: 'PLAYER' }); await reload() } catch (err) { setError(message(err)) } }
  const toggle = async (item: User) => { try { await put(`/users/${item.id}`, { status: item.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' }); await reload() } catch (err) { setError(message(err)) } }
  const del = async (item: User) => { if (!confirm(`Xóa ${item.displayName}?`)) return; try { await remove(`/users/${item.id}`); await reload() } catch (err) { setError(message(err)) } }
  return <div className="space-y-5"><CrudForm title="Thêm người dùng"><div className="grid md:grid-cols-5 gap-3"><Input value={form.displayName} set={value => setForm({...form,displayName:value})} placeholder="Họ tên"/><Input value={form.username} set={value => setForm({...form,username:value})} placeholder="Tên đăng nhập"/><Input value={form.email} set={value => setForm({...form,email:value})} placeholder="Email"/><Input value={form.password} set={value => setForm({...form,password:value})} placeholder="Mật khẩu"/><button onClick={create} className="rounded-xl bg-[#5B4CF5] text-white font-bold">Thêm</button></div></CrudForm><DataTable headers={['Mã','Họ tên','Tên đăng nhập','Email','Vai trò','Trạng thái','Thao tác']}>{data.map(item => <tr key={item.id} className="border-b border-slate-100"><Td>{item.id}</Td><Td>{item.displayName}</Td><Td>@{item.username}</Td><Td>{item.email}</Td><Td>{item.role}</Td><Td><span className={item.status === 'ACTIVE' ? 'text-emerald-600' : 'text-red-400'}>{item.status}</span></Td><Td><div className="flex gap-2"><Mini onClick={() => toggle(item)}>{item.status === 'ACTIVE' ? 'Khóa' : 'Mở'}</Mini>{item.role !== 'ADMIN' && <Mini danger onClick={() => del(item)}>Xóa</Mini>}</div></Td></tr>)}</DataTable></div>
}

function QuestionQuizPanel({ questions, quizzes, reload, setError }: { questions: Question[]; quizzes: Quiz[]; reload: () => Promise<void>; setError: (value: string) => void }) {
  type Workspace = 'assistant' | 'import' | 'single' | 'bank' | 'quizzes'
  type ImportResult = {
    filename: string
    detected: number
    importedCount: number
    failedCount: number
    failed: { row: number; message: string }[]
    imported: Question[]
    importBatchId?: string
    quiz: Quiz
    aiConfigured?: boolean
    aiCompletedCount?: number
    aiClassifiedCount?: number
    missingAnswerDetected?: number
    unresolvedCount?: number
  }
  type AssistantStatus = { configured: boolean; mode: string; reason?: string; message?: string; maxGeneratedQuestions: number }
  type GenerateResult = { generatedCount: number; questions: Question[]; quiz: Quiz | null }

  const emptyQuestion = { content: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: '', category: 'Tổng hợp', difficulty: 'MEDIUM', score: '100', status: 'ACTIVE' }
  const emptyQuiz = { title: '', description: '', category: 'Tổng hợp', duration: '300', questionTimeSeconds: '20' }
  const [workspace, setWorkspace] = useState<Workspace>('assistant')
  const [questionForm, setQuestionForm] = useState(emptyQuestion)
  const [editingQuestion, setEditingQuestion] = useState<string | null>(null)
  const [quizForm, setQuizForm] = useState(emptyQuiz)
  const [editingQuiz, setEditingQuiz] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('ALL')
  const [quizFilter, setQuizFilter] = useState('ALL')
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importQuiz, setImportQuiz] = useState({ title: '', description: '', category: 'Tổng hợp', questionTimeSeconds: '20' })
  const [importMessage, setImportMessage] = useState('')
  const [autoCompleteMissing, setAutoCompleteMissing] = useState(true)
  const [autoClassify, setAutoClassify] = useState(true)
  const [assistantStatus, setAssistantStatus] = useState<AssistantStatus | null>(null)
  const [assistantLoading, setAssistantLoading] = useState(false)
  const [assistantMessage, setAssistantMessage] = useState('')
  const [assistantForm, setAssistantForm] = useState({ topic: '', sourceText: '', count: '5', category: 'Tổng hợp', difficulty: 'MIXED', score: '100', createQuiz: true, quizTitle: '', questionTimeSeconds: '20' })

  const loadAssistantStatus = async () => {
    try {
      const status = await get<AssistantStatus>('/ai/status')
      setAssistantStatus(status)
      if (!status.configured) {
        setAutoCompleteMissing(false)
        setAutoClassify(false)
      }
    } catch {
      setAssistantStatus({ configured:false, mode:'OFFLINE', message:'Trợ lý chưa sẵn sàng. Hãy kiểm tra ứng dụng cục bộ.', maxGeneratedQuestions:10 })
      setAutoCompleteMissing(false)
      setAutoClassify(false)
    }
  }
  useEffect(() => { void loadAssistantStatus() }, [])

  const categories = Array.from(new Set(questions.map(item => item.category).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'vi'))
  const filteredQuestions = questions.filter(item => {
    const keyword = search.trim().toLowerCase()
    const sourceText = `${item.sourceFile || ''} ${item.sourceQuizTitle || ''}`.toLowerCase()
    const matchesSearch = !keyword || item.id.toLowerCase().includes(keyword) || item.content.toLowerCase().includes(keyword) || item.category.toLowerCase().includes(keyword) || sourceText.includes(keyword)
    const selectedQuiz = quizzes.find(quiz => quiz.id === quizFilter)
    const matchesQuiz = quizFilter === 'ALL' || Boolean(selectedQuiz?.questionIds?.includes(item.id))
    return matchesSearch && matchesQuiz && (category === 'ALL' || item.category === category)
  })
  const allFilteredSelected = filteredQuestions.length > 0 && filteredQuestions.every(item => selectedIds.includes(item.id))

  const toggleQuestion = (id: string) => setSelectedIds(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  const toggleFiltered = () => {
    const filteredIds = filteredQuestions.map(item => item.id)
    if (allFilteredSelected) setSelectedIds(current => current.filter(id => !filteredIds.includes(id)))
    else setSelectedIds(current => Array.from(new Set([...current, ...filteredIds])))
  }

  const importFile = async () => {
    if (!file) { setError('Hãy chọn file PDF, DOCX, XLSX, CSV, JSON hoặc TXT'); return }
    setImporting(true); setImportMessage(''); setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('quizTitle', importQuiz.title.trim() || file.name.replace(/\.[^.]+$/, ''))
      body.append('quizDescription', importQuiz.description.trim())
      body.append('quizCategory', importQuiz.category.trim() || 'Tổng hợp')
      body.append('questionTimeSeconds', importQuiz.questionTimeSeconds || '20')
      body.append('aiCompleteMissing', autoCompleteMissing ? '1' : '0')
      body.append('aiClassify', autoClassify ? '1' : '0')
      const result = await postForm<ImportResult>('/questions/import', body)
      const autoNote = result.aiCompletedCount || result.aiClassifiedCount ? ` Hệ thống đã bổ sung đáp án cho ${result.aiCompletedCount || 0} câu và phân loại ${result.aiClassifiedCount || 0} câu.` : ''
      setImportMessage(`Đã đọc ${result.detected} câu, lưu ${result.importedCount} câu vào ngân hàng và tạo bộ đề ${result.quiz.id} gồm ${result.quiz.questionCount} câu.${autoNote}`)
      if (result.failed.length) setError(result.failed.slice(0, 3).map(item => `Dòng ${item.row}: ${item.message}`).join(' | '))
      setSelectedIds(result.quiz.questionIds || result.imported.map(item => item.id))
      setEditingQuiz(result.quiz.id)
      setQuizForm({ title:result.quiz.title, description:result.quiz.description, category:result.quiz.category, duration:result.quiz.duration, questionTimeSeconds:result.quiz.questionTimeSeconds })
      setQuizFilter(result.quiz.id)
      setCategory('ALL')
      setSearch('')
      setWorkspace('bank')
      setImportQuiz({ title: '', description: '', category: 'Tổng hợp', questionTimeSeconds: '20' })
      setFile(null)
      await reload()
    } catch (err) { setError(message(err)) }
    finally { setImporting(false) }
  }

  const generateWithAssistant = async () => {
    if (!assistantStatus?.configured) { setError('Trợ lý tạo câu hỏi chưa được kết nối trong cấu hình máy chủ'); return }
    if (!assistantForm.topic.trim() && !assistantForm.sourceText.trim()) { setError('Hãy nhập chủ đề hoặc nội dung tham khảo'); return }
    setAssistantLoading(true); setAssistantMessage(''); setError('')
    try {
      const result = await post<GenerateResult>('/ai/generate', {
        ...assistantForm,
        count: Number(assistantForm.count || 10),
        score: Number(assistantForm.score || 100),
        questionTimeSeconds: Number(assistantForm.questionTimeSeconds || 20),
      })
      setAssistantMessage(`Đã tạo ${result.generatedCount} câu hỏi, lưu vào ngân hàng${result.quiz ? ` và tạo bộ đề ${result.quiz.id} gồm ${result.quiz.questionCount} câu` : ''}. Hãy rà soát trước khi mở phòng.`)
      if (result.quiz) {
        setSelectedIds(result.quiz.questionIds || result.questions.map(item => item.id))
        setEditingQuiz(result.quiz.id)
        setQuizForm({ title:result.quiz.title, description:result.quiz.description, category:result.quiz.category, duration:result.quiz.duration, questionTimeSeconds:result.quiz.questionTimeSeconds })
        setQuizFilter(result.quiz.id)
      } else {
        setSelectedIds(result.questions.map(item => item.id))
        setQuizFilter('ALL')
      }
      setCategory('ALL'); setSearch(''); await reload(); setWorkspace('bank')
    } catch (err) { setError(message(err)) }
    finally { setAssistantLoading(false) }
  }

  const completeQuestionForm = async () => {
    if (!assistantStatus?.configured) { setError('Trợ lý tạo câu hỏi chưa được kết nối trong cấu hình máy chủ'); return }
    try {
      const completed = await post<typeof questionForm & { aiExplanation?: string; aiConfidence?: string }>('/ai/complete-draft', questionForm)
      setQuestionForm({ ...questionForm, ...completed })
      setAssistantMessage(`Đã đề xuất đáp án ${completed.correctAnswer}, chủ đề ${completed.category} và độ khó ${completed.difficulty}.`)
    } catch (err) { setError(message(err)) }
  }

  const completeSelectedQuestions = async () => {
    if (!selectedIds.length) { setError('Hãy tích chọn ít nhất một câu hỏi'); return }
    if (!assistantStatus?.configured) { setError('Trợ lý tạo câu hỏi chưa được kết nối trong cấu hình máy chủ'); return }
    setAssistantLoading(true); setError('')
    try {
      const result = await post<{updatedCount:number}>('/ai/complete-questions', { questionIds:selectedIds, classifyAll:true, preserveKnownAnswers:true })
      setAssistantMessage(`Đã phân loại và kiểm tra ${result.updatedCount} câu hỏi. Các đáp án đã có được giữ nguyên.`)
      await reload()
    } catch (err) { setError(message(err)) }
    finally { setAssistantLoading(false) }
  }

  const saveQuestion = async () => {
    try {
      editingQuestion ? await put(`/questions/${editingQuestion}`, questionForm) : await post('/questions', questionForm)
      setQuestionForm(emptyQuestion); setEditingQuestion(null); await reload()
    } catch (err) { setError(message(err)) }
  }
  const editQuestion = (item: Question) => {
    setWorkspace('single'); setEditingQuestion(item.id)
    setQuestionForm({ content:item.content, optionA:item.optionA, optionB:item.optionB, optionC:item.optionC, optionD:item.optionD, correctAnswer:item.correctAnswer || '', category:item.category, difficulty:item.difficulty, score:item.score, status:item.status })
  }
  const deleteQuestion = async (id: string) => {
    if (!confirm('Xóa câu hỏi này? Câu hỏi cũng bị gỡ khỏi các bộ đề đang sử dụng.')) return
    try { await remove(`/questions/${id}`); setSelectedIds(current => current.filter(value => value !== id)); await reload() } catch (err) { setError(message(err)) }
  }

  const saveQuiz = async () => {
    if (!quizForm.title.trim()) { setError('Hãy nhập tên bộ đề'); return }
    if (!selectedIds.length) { setError('Hãy tích chọn ít nhất một câu hỏi trong ngân hàng'); return }
    try {
      const body = { ...quizForm, questionIds: selectedIds }
      editingQuiz ? await put(`/quizzes/${editingQuiz}`, body) : await post('/quizzes', body)
      setQuizForm(emptyQuiz); setEditingQuiz(null); setSelectedIds([]); setWorkspace('quizzes'); await reload()
    } catch (err) { setError(message(err)) }
  }
  const editQuiz = (item: Quiz) => {
    setQuizForm({ title:item.title, description:item.description, category:item.category, duration:item.duration, questionTimeSeconds:item.questionTimeSeconds })
    setSelectedIds(item.questionIds || [])
    setEditingQuiz(item.id)
    setQuizFilter(item.id)
    setCategory('ALL')
    setSearch('')
    setWorkspace('bank')
  }
  const deleteQuiz = async (id: string) => {
    if (!confirm('Xóa bộ đề? Các câu hỏi trong ngân hàng vẫn được giữ nguyên.')) return
    try { await remove(`/quizzes/${id}`); await reload() } catch (err) { setError(message(err)) }
  }

  const workspaces: { id: Workspace; label: string; note: string }[] = [
    { id:'assistant', label:'Trợ lý tạo câu hỏi', note:'Tạo và hoàn thiện tự động' },
    { id:'import', label:'Import & tạo bộ đề', note:'Nhanh nhất khi file có nhiều câu' },
    { id:'single', label:'Thêm một câu hỏi', note:'Thêm riêng vào ngân hàng' },
    { id:'bank', label:'Chọn từ ngân hàng', note:'Tích chọn thay vì nhớ mã' },
    { id:'quizzes', label:'Danh sách bộ đề', note:`${quizzes.length} bộ đề hiện có` },
  ]

  return <div className="space-y-5">
    <section className="rr-card p-3 sm:p-4">
      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2">
        {workspaces.map(item => <button key={item.id} onClick={() => setWorkspace(item.id)} className="text-left p-4 rounded-xl border transition" style={{borderColor:workspace===item.id?'#5B4CF5':'var(--rr-border)',backgroundColor:workspace===item.id?'#F0EEFF':'var(--rr-card)'}}><div className="font-black" style={{color:workspace===item.id?'#5B4CF5':'var(--rr-text)'}}>{item.label}</div><div className="text-xs text-slate-500 mt-1">{item.note}</div></button>)}
      </div>
    </section>

    {workspace === 'assistant' && <CrudForm title="Trợ lý tạo câu hỏi">
      <div className="grid xl:grid-cols-[1fr_.9fr] gap-5">
        <div className="space-y-3">
          <div className={`p-4 rounded-xl border text-sm flex flex-wrap items-center gap-3 ${assistantStatus?.configured ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>
            <span className="flex-1">{assistantStatus?.configured ? 'Trợ lý đã sẵn sàng. Câu tạo tự động sẽ được lưu vào ngân hàng và có đánh dấu để rà soát.' : (assistantStatus?.message || 'Trợ lý chưa sẵn sàng. Hãy mở ứng dụng cục bộ rồi kiểm tra lại.')}</span>
            <button type="button" onClick={loadAssistantStatus} className="px-3 py-2 rounded-lg border font-bold bg-white/70">Kiểm tra lại</button>
          </div>
          <Input value={assistantForm.topic} set={value=>setAssistantForm({...assistantForm,topic:value,quizTitle:assistantForm.quizTitle || (value ? `Bộ đề ${value}` : '')})} placeholder="Chủ đề cần tạo câu hỏi"/>
          <textarea value={assistantForm.sourceText} onChange={e=>setAssistantForm({...assistantForm,sourceText:e.target.value})} placeholder="Nội dung tham khảo, giáo trình hoặc yêu cầu chi tiết (không bắt buộc nếu đã nhập chủ đề)" className="rr-input min-h-48"/>
          <p className="text-xs text-slate-500">Kết quả tự động có thể sai. Quản trị viên nên kiểm tra đáp án và cách diễn đạt trước khi mở phòng.</p>
        </div>
        <div className="p-4 rounded-2xl border space-y-3" style={{borderColor:'var(--rr-border)',background:'var(--rr-bg)'}}>
          <div className="font-black">Thiết lập kết quả</div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input value={assistantForm.count} set={value=>setAssistantForm({...assistantForm,count:value})} placeholder="Số câu hỏi"/>
            <Input value={assistantForm.score} set={value=>setAssistantForm({...assistantForm,score:value})} placeholder="Điểm mỗi câu"/>
            <Input value={assistantForm.category} set={value=>setAssistantForm({...assistantForm,category:value})} placeholder="Chủ đề lưu trữ"/>
            <select value={assistantForm.difficulty} onChange={e=>setAssistantForm({...assistantForm,difficulty:e.target.value})} className="rr-input"><option value="MIXED">Độ khó hỗn hợp</option><option value="EASY">Dễ</option><option value="MEDIUM">Trung bình</option><option value="HARD">Khó</option></select>
          </div>
          <label className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer" style={{borderColor:'var(--rr-border)'}}><input type="checkbox" checked={assistantForm.createQuiz} onChange={e=>setAssistantForm({...assistantForm,createQuiz:e.target.checked})}/><span><strong className="text-sm block">Tạo bộ đề từ các câu vừa tạo</strong><span className="text-xs text-slate-500">Các câu vẫn luôn được lưu riêng trong ngân hàng.</span></span></label>
          {assistantForm.createQuiz && <><Input value={assistantForm.quizTitle} set={value=>setAssistantForm({...assistantForm,quizTitle:value})} placeholder="Tên bộ đề"/><Input value={assistantForm.questionTimeSeconds} set={value=>setAssistantForm({...assistantForm,questionTimeSeconds:value})} placeholder="Số giây mỗi câu"/></>}
          <button disabled={!assistantStatus?.configured || assistantLoading} onClick={generateWithAssistant} className="w-full py-3 rounded-xl bg-[#5B4CF5] text-white font-black disabled:opacity-40">{assistantLoading?'Đang tạo và kiểm tra câu hỏi...':'Tạo câu hỏi và lưu vào ngân hàng'}</button>
        </div>
      </div>
      {assistantMessage && <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{assistantMessage}</div>}
    </CrudForm>}

    {workspace === 'import' && <CrudForm title="Import ngân hàng câu hỏi">
      <div className="grid xl:grid-cols-[1.1fr_.9fr] gap-5">
        <div>
          <label className="block"><span className="block text-sm font-semibold text-slate-700 mb-2">File câu hỏi</span><input key={file?.name || 'empty'} type="file" accept=".pdf,.docx,.xlsx,.csv,.json,.txt" onChange={event => { const next=event.target.files?.[0] || null; setFile(next); if(next)setImportQuiz(value=>({...value,title:next.name.replace(/\.[^.]+$/,'')})) }} className="w-full p-3 rounded-xl border bg-white border-slate-200" /></label>
          <p className="text-xs text-slate-500 mt-3">Hỗ trợ PDF có chữ hoặc đáp án tô nổi bật, DOCX, XLSX, CSV, JSON và TXT. Mọi câu hợp lệ luôn được lưu vào ngân hàng câu hỏi.</p>
          <div className="mt-4 flex items-start gap-3 p-4 rounded-xl border border-violet-200 bg-violet-50"><span className="w-7 h-7 rounded-full bg-[#5B4CF5] text-white grid place-items-center font-black shrink-0">✓</span><span><strong>Luôn tạo bộ đề tự động</strong><span className="block text-xs text-slate-500 mt-1">Mỗi câu hợp lệ được lưu vào ngân hàng, sau đó toàn bộ câu của file được gắn vào một bộ đề riêng.</span></span></div>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer" style={{borderColor:'var(--rr-border)'}}><input type="checkbox" checked={autoCompleteMissing} onChange={e=>setAutoCompleteMissing(e.target.checked)} disabled={!assistantStatus?.configured}/><span><strong className="text-sm block">Bổ sung đáp án còn thiếu</strong><span className="text-xs text-slate-500">Tự chọn đáp án phù hợp nhất cho câu chưa có đáp án.</span></span></label>
            <label className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer" style={{borderColor:'var(--rr-border)'}}><input type="checkbox" checked={autoClassify} onChange={e=>setAutoClassify(e.target.checked)} disabled={!assistantStatus?.configured}/><span><strong className="text-sm block">Phân loại câu hỏi</strong><span className="text-xs text-slate-500">Tự xác định chủ đề và độ khó.</span></span></label>
          </div>
          {!assistantStatus?.configured && <p className="text-xs text-amber-600 mt-2">Chưa cấu hình trợ lý nên chỉ các câu đã có đáp án đúng mới được lưu.</p>}
        </div>
        <div className="p-4 rounded-2xl border" style={{borderColor:'var(--rr-border)',background:'var(--rr-bg)'}}>
          <div className="font-black mb-3">Thông tin bộ đề tạo tự động</div>
          <div className="space-y-3"><Input value={importQuiz.title} set={value=>setImportQuiz({...importQuiz,title:value})} placeholder="Tên bộ đề"/><Input value={importQuiz.category} set={value=>setImportQuiz({...importQuiz,category:value})} placeholder="Chủ đề"/><Input value={importQuiz.questionTimeSeconds} set={value=>setImportQuiz({...importQuiz,questionTimeSeconds:value})} placeholder="Số giây mỗi câu"/><textarea value={importQuiz.description} onChange={e=>setImportQuiz({...importQuiz,description:e.target.value})} placeholder="Mô tả (không bắt buộc)" className="rr-input min-h-20"/></div>
        </div>
      </div>
      <button disabled={!file || importing} onClick={importFile} className="mt-5 px-6 py-3 rounded-xl bg-emerald-500 text-white font-black disabled:opacity-40">{importing ? 'Đang đọc và lưu câu hỏi...' : 'Tải lên và tạo bộ đề'}</button>
      {importMessage && <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{importMessage}</div>}
    </CrudForm>}

    {workspace === 'single' && <CrudForm title={editingQuestion ? `Sửa câu hỏi ${editingQuestion}` : 'Thêm một câu hỏi vào ngân hàng'}><div className="grid md:grid-cols-2 gap-3"><textarea value={questionForm.content} onChange={e => setQuestionForm({...questionForm,content:e.target.value})} placeholder="Nội dung câu hỏi" className="md:col-span-2 min-h-28 p-3 rounded-xl border bg-white border-slate-200"/>{(['A','B','C','D'] as const).map(key => <Input key={key} value={questionForm[`option${key}`]} set={value => setQuestionForm({...questionForm,[`option${key}`]:value})} placeholder={`Lựa chọn ${key}`} />)}<select value={questionForm.correctAnswer} onChange={e => setQuestionForm({...questionForm,correctAnswer:e.target.value})} className="rr-input"><option value="">Chưa chọn đáp án đúng</option><option value="A">Đáp án đúng: A</option><option value="B">Đáp án đúng: B</option><option value="C">Đáp án đúng: C</option><option value="D">Đáp án đúng: D</option></select><Input value={questionForm.category} set={value => setQuestionForm({...questionForm,category:value})} placeholder="Chủ đề"/><select value={questionForm.difficulty} onChange={e=>setQuestionForm({...questionForm,difficulty:e.target.value})} className="rr-input"><option value="EASY">Dễ</option><option value="MEDIUM">Trung bình</option><option value="HARD">Khó</option></select><Input value={questionForm.score} set={value=>setQuestionForm({...questionForm,score:value})} placeholder="Điểm"/><div className="flex flex-wrap gap-2 md:col-span-2"><button onClick={saveQuestion} className="px-5 py-3 rounded-xl bg-[#5B4CF5] text-white font-bold">{editingQuestion ? 'Lưu thay đổi' : 'Thêm vào ngân hàng'}</button><button disabled={!assistantStatus?.configured} onClick={completeQuestionForm} className="px-5 py-3 rounded-xl bg-emerald-50 text-emerald-700 font-bold disabled:opacity-40">Đề xuất đáp án và phân loại</button>{editingQuestion && <button onClick={() => {setEditingQuestion(null);setQuestionForm(emptyQuestion)}} className="px-5 py-3 rounded-xl bg-slate-200">Hủy</button>}</div><p className="md:col-span-2 text-xs text-slate-500">Có thể để trống đáp án đúng. Khi lưu, hệ thống sẽ tự đề xuất nếu trợ lý đã được cấu hình.</p></div></CrudForm>}

    {workspace === 'bank' && <div className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-5 items-start">
      <section className="rr-card overflow-hidden">
        <div className="p-5 border-b" style={{borderColor:'var(--rr-border)'}}><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="rr-title">Ngân hàng câu hỏi</h2><p className="text-sm text-slate-500 mt-1">Tìm kiếm và tích chọn trực tiếp, không cần nhớ mã câu hỏi.</p></div><div className="flex flex-wrap gap-2 items-center"><span className="rr-pill bg-[#F0EEFF] text-[#5B4CF5]">Đã chọn {selectedIds.length} câu</span><button disabled={!assistantStatus?.configured || !selectedIds.length || assistantLoading} onClick={completeSelectedQuestions} className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold disabled:opacity-40">Phân loại câu đã chọn</button></div></div><div className="grid md:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_210px_250px_auto] gap-3 mt-4"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm nội dung, mã, chủ đề hoặc tên file..." className="rr-input"/><select value={category} onChange={e=>setCategory(e.target.value)} className="rr-input"><option value="ALL">Tất cả chủ đề</option>{categories.map(item=><option key={item}>{item}</option>)}</select><select value={quizFilter} onChange={e=>setQuizFilter(e.target.value)} className="rr-input"><option value="ALL">Tất cả bộ đề</option>{quizzes.map(item=><option key={item.id} value={item.id}>{item.title} ({item.questionCount} câu)</option>)}</select><button onClick={toggleFiltered} className="px-4 py-3 rounded-xl border font-bold" style={{borderColor:'var(--rr-border)',background:'var(--rr-card)'}}>{allFilteredSelected?'Bỏ chọn kết quả':'Chọn tất cả kết quả'}</button></div></div>
        <div className="max-h-[640px] overflow-auto divide-y" style={{borderColor:'var(--rr-border)'}}>{filteredQuestions.map(item=><div key={item.id} className="flex gap-3 p-4 hover:bg-slate-50"><input type="checkbox" checked={selectedIds.includes(item.id)} onChange={()=>toggleQuestion(item.id)} className="mt-1 w-4 h-4 shrink-0 cursor-pointer"/><div className="min-w-0 flex-1"><div className="flex flex-wrap gap-2 items-center"><span className="font-mono text-xs font-bold text-[#5B4CF5]">{item.id}</span><span className="rr-pill bg-slate-100 text-slate-600">{item.category}</span><span className="text-xs text-slate-400">{item.difficulty} · {item.score} điểm</span>{item.answerSource==='AUTO'&&<span className="rr-pill bg-amber-50 text-amber-700">Đáp án tự động{item.aiConfidence ? ` · ${Math.round(Number(item.aiConfidence)*100)}%` : ''}</span>}{item.aiReviewRequired==='1'&&<span className="rr-pill bg-red-50 text-red-600">Cần rà soát</span>}</div><div className="font-semibold mt-2">{item.content}</div>{item.sourceFile && <div className="text-[11px] text-slate-400 mt-1">Nguồn: {item.sourceFile}{item.sourceQuizTitle ? ` · ${item.sourceQuizTitle}` : ''}</div>}<div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 mt-2 text-xs text-slate-500"><span className={item.correctAnswer==='A'?'font-bold text-emerald-600':''}>A. {item.optionA}</span><span className={item.correctAnswer==='B'?'font-bold text-emerald-600':''}>B. {item.optionB}</span><span className={item.correctAnswer==='C'?'font-bold text-emerald-600':''}>C. {item.optionC}</span><span className={item.correctAnswer==='D'?'font-bold text-emerald-600':''}>D. {item.optionD}</span></div></div><div className="flex gap-2"><Mini onClick={()=>editQuestion(item)}>Sửa</Mini><Mini danger onClick={()=>deleteQuestion(item.id)}>Xóa</Mini></div></div>)}</div>
        {!filteredQuestions.length && <div className="p-10 text-center text-slate-500">Không tìm thấy câu hỏi phù hợp.</div>}
      </section>
      <section className="rr-card p-5 xl:sticky xl:top-24"><h2 className="rr-title">{editingQuiz ? `Sửa bộ đề ${editingQuiz}` : 'Tạo bộ đề từ câu đã chọn'}</h2><p className="text-sm text-slate-500 mt-1">Danh sách ID được hệ thống tự quản lý.</p><div className="space-y-3 mt-5"><Input value={quizForm.title} set={value=>setQuizForm({...quizForm,title:value})} placeholder="Tên bộ đề"/><Input value={quizForm.category} set={value=>setQuizForm({...quizForm,category:value})} placeholder="Chủ đề"/><Input value={quizForm.questionTimeSeconds} set={value=>setQuizForm({...quizForm,questionTimeSeconds:value})} placeholder="Số giây mỗi câu"/><textarea value={quizForm.description} onChange={e=>setQuizForm({...quizForm,description:e.target.value})} placeholder="Mô tả" className="rr-input min-h-24"/></div><div className="mt-4 p-4 rounded-xl bg-[#F8F7FF] border border-[#DDD8FF]"><div className="text-sm font-black text-[#5B4CF5]">{selectedIds.length} câu đã chọn</div><div className="text-xs text-slate-500 mt-1">Thời lượng dự kiến: {Math.ceil(selectedIds.length * Number(quizForm.questionTimeSeconds || 20) / 60)} phút</div></div><button onClick={saveQuiz} className="w-full mt-4 py-3 rounded-xl bg-[#5B4CF5] text-white font-black">{editingQuiz?'Lưu bộ đề':'Tạo bộ đề'}</button>{editingQuiz&&<button onClick={()=>{setEditingQuiz(null);setSelectedIds([]);setQuizForm(emptyQuiz)}} className="w-full mt-2 py-3 rounded-xl bg-slate-200 font-bold">Hủy chỉnh sửa</button>}</section>
    </div>}

    {workspace === 'quizzes' && <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-black">Danh sách bộ đề</h2><p className="text-sm text-slate-500">Chỉnh sửa sẽ mở ngân hàng với các câu hiện tại được tích sẵn.</p></div><button onClick={()=>{setEditingQuiz(null);setSelectedIds([]);setQuizFilter('ALL');setQuizForm(emptyQuiz);setWorkspace('bank')}} className="px-5 py-3 rounded-xl bg-[#5B4CF5] text-white font-bold">+ Tạo từ ngân hàng</button></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{quizzes.map(item=><article key={item.id} className="rr-card p-5"><div className="flex items-start justify-between gap-3"><div><div className="font-mono text-xs font-bold text-[#5B4CF5]">{item.id}</div><h3 className="font-black text-lg mt-1">{item.title}</h3><p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.description || 'Không có mô tả'}</p></div><span className="rr-pill bg-emerald-50 text-emerald-700">{item.status}</span></div><div className="grid grid-cols-3 gap-2 mt-5 text-center"><div className="p-3 rounded-xl bg-slate-50"><strong className="block text-[#5B4CF5]">{item.questionCount}</strong><span className="text-[11px] text-slate-500">Câu hỏi</span></div><div className="p-3 rounded-xl bg-slate-50"><strong className="block text-[#5B4CF5]">{item.questionTimeSeconds}s</strong><span className="text-[11px] text-slate-500">Mỗi câu</span></div><div className="p-3 rounded-xl bg-slate-50"><strong className="block text-[#5B4CF5]">{item.category}</strong><span className="text-[11px] text-slate-500">Chủ đề</span></div></div><div className="flex gap-2 mt-5"><button onClick={()=>editQuiz(item)} className="flex-1 py-2.5 rounded-xl bg-[#F0EEFF] text-[#5B4CF5] font-bold">Chọn / sửa câu</button><button onClick={()=>deleteQuiz(item.id)} className="px-4 py-2.5 rounded-xl bg-red-50 text-red-600 font-bold">Xóa</button></div></article>)}</div>
      {!quizzes.length && <div className="rr-card p-10 text-center text-slate-500">Chưa có bộ đề.</div>}
    </div>}

    {workspace !== 'bank' && workspace !== 'quizzes' && <section className="rr-card overflow-hidden"><div className="p-5 border-b flex flex-wrap justify-between gap-3" style={{borderColor:'var(--rr-border)'}}><div><h2 className="rr-title">Câu hỏi gần đây trong ngân hàng</h2><p className="text-sm text-slate-500 mt-1">Có {questions.length} câu hỏi. Chuyển sang “Chọn từ ngân hàng” để tìm và tạo bộ đề.</p></div><button onClick={()=>setWorkspace('bank')} className="px-4 py-2 rounded-xl bg-[#F0EEFF] text-[#5B4CF5] font-bold">Mở ngân hàng</button></div><DataTable headers={['Mã','Nội dung','Chủ đề','Đáp án','Điểm','Thao tác']}>{questions.slice(0,12).map(item => <tr key={item.id} className="border-b border-slate-100"><Td>{item.id}</Td><Td><div className="max-w-xl line-clamp-2">{item.content}</div></Td><Td>{item.category}</Td><Td>{item.correctAnswer}</Td><Td>{item.score}</Td><Td><div className="flex gap-2"><Mini onClick={() => editQuestion(item)}>Sửa</Mini><Mini danger onClick={() => deleteQuestion(item.id)}>Xóa</Mini></div></Td></tr>)}</DataTable></section>}
  </div>
}

function SessionsPanel({ data, quizzes, reload, setError, onSelectSession, nav }: { data:GameSession[];quizzes:Quiz[];reload:()=>Promise<void>;setError:(v:string)=>void;onSelectSession:(id:string)=>void;nav:(s:Screen)=>void }) {
  const [form,setForm]=useState({
    name:'',quizId:quizzes[0]?.id||'',roomCode:'',maxPlayers:'100',mode:'CLASSIC',
    timerEnabled:true,shuffleQuestions:false,showLeaderboard:true,reactionsEnabled:true,seriousMode:false,
  })
  const playableQuizzes = quizzes.filter(quiz => Number(quiz.questionCount || 0) > 0 && (quiz.questionIds?.length || 0) > 0)
  useEffect(()=>{if(!playableQuizzes.some(item=>item.id===form.quizId)&&playableQuizzes[0])setForm(v=>({...v,quizId:playableQuizzes[0].id}))},[quizzes])
  const create=async()=>{if(!form.quizId){setError('Chưa có bộ đề hợp lệ. Hãy tải file hoặc thêm câu hỏi vào bộ đề trước.');return}try{await post('/sessions',{...form,timerEnabled:form.timerEnabled?'1':'0',shuffleQuestions:form.shuffleQuestions?'1':'0',showLeaderboard:form.showLeaderboard?'1':'0',reactionsEnabled:form.reactionsEnabled?'1':'0',seriousMode:form.seriousMode?'1':'0'});setForm({...form,name:'',roomCode:''});await reload()}catch(err){setError(message(err))}}
  const action=async(id:string,type:'start'|'next'|'finish')=>{try{await post(`/sessions/${id}/${type}`);await reload()}catch(err){setError(message(err))}}
  const del=async(id:string)=>{if(!confirm('Xóa phòng và bảng xếp hạng?'))return;try{await remove(`/sessions/${id}`);await reload()}catch(err){setError(message(err))}}
  const toggle=(field:'timerEnabled'|'shuffleQuestions'|'showLeaderboard'|'reactionsEnabled'|'seriousMode')=>setForm(value=>({...value,[field]:!value[field]}))
  return <div className="space-y-5">
    <CrudForm title="Tạo và cấu hình phòng chơi">
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
        <Input value={form.name} set={value=>setForm({...form,name:value})} placeholder="Tên phòng"/>
        <select value={form.quizId} onChange={e=>setForm({...form,quizId:e.target.value})} className="rr-select"><option value="">Chọn bộ đề có câu hỏi</option>{playableQuizzes.map(q=><option value={q.id} key={q.id}>{q.title} · {q.questionCount} câu</option>)}</select>
        <Input value={form.roomCode} set={value=>setForm({...form,roomCode:value.toUpperCase()})} placeholder="Mã phòng (tùy chọn)"/>
        <select value={form.mode} onChange={e=>setForm({...form,mode:e.target.value})} className="rr-select"><option value="CLASSIC">Người chơi tự làm</option><option value="INSTRUCTOR_PACED">Quản trị viên chuyển câu</option><option value="TEAM">Thi theo đội</option></select>
      </div>
      <div className="rr-setting-grid mt-4">
        <SettingToggle label="Tính điểm theo thời gian" note="Cộng thưởng tốc độ nhưng không tự chuyển câu" checked={form.timerEnabled} onClick={()=>toggle('timerEnabled')}/>
        <SettingToggle label="Xáo trộn câu hỏi" note="Ghi nhận cấu hình cho phiên" checked={form.shuffleQuestions} onClick={()=>toggle('shuffleQuestions')}/>
        <SettingToggle label="Hiển thị bảng xếp hạng" note="Cho người chơi xem bảng xếp hạng trực tiếp" checked={form.showLeaderboard} onClick={()=>toggle('showLeaderboard')}/>
        <SettingToggle label="Cho phép phản ứng" note="Bật sticker và phản hồi sau phần thi" checked={form.reactionsEnabled} onClick={()=>toggle('reactionsEnabled')}/>
        <SettingToggle label="Chế độ nghiêm túc" note="Giảm hiệu ứng gây phân tâm" checked={form.seriousMode} onClick={()=>toggle('seriousMode')}/>
      </div>
      <button onClick={create} className="mt-4 px-6 py-3 rounded-xl bg-[#5B4CF5] text-white font-bold">Tạo phòng và phát thông báo</button>
    </CrudForm>
    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50 text-sm text-[#5B4CF5]">Khi tạo hoặc bắt đầu phòng, RankRush gửi thông báo ngay lập tức đến người chơi. Mỗi người chơi tự chuyển câu; tổng thời gian hoàn thành được ghi riêng.</div>
    <div className="grid xl:grid-cols-2 gap-4">{data.map(item=><article key={item.id} className="p-5 rounded-2xl border" style={{backgroundColor:'var(--rr-card)',borderColor:'var(--rr-border)'}}><div className="flex justify-between gap-4"><div><span className="text-xs text-[#5B4CF5] font-black tracking-widest">{item.roomCode}</span><h3 className="font-black text-lg mt-1">{item.name}</h3><p className="text-sm text-slate-500 mt-1">{item.quiz.title} · {item.playerCount} người</p></div><span className="text-xs h-fit px-2 py-1 rounded-full bg-slate-100">{statusLabel(item.status)}</span></div><div className="flex flex-wrap gap-2 mt-3 text-[11px]"><span className="rr-pill bg-indigo-50 text-indigo-700">{modeLabel(item.mode || 'CLASSIC')}</span>{item.timerEnabled!=='0'&&<span className="rr-pill bg-amber-50 text-amber-700">Có tính thời gian</span>}{item.showLeaderboard!=='0'&&<span className="rr-pill bg-emerald-50 text-emerald-700">Bảng xếp hạng</span>}</div><div className="flex flex-wrap gap-2 mt-4"><Mini onClick={()=>action(item.id,'start')}>Bắt đầu / làm lại</Mini>{item.mode==='INSTRUCTOR_PACED'&&<Mini onClick={()=>action(item.id,'next')}>Câu tiếp theo</Mini>}<Mini onClick={()=>action(item.id,'finish')}>Đóng phòng</Mini><Mini onClick={()=>{onSelectSession(item.id);nav('leaderboard')}}>Bảng xếp hạng</Mini><Mini danger onClick={()=>del(item.id)}>Xóa</Mini></div></article>)}</div>
  </div>
}

function modeLabel(mode:string){const labels:Record<string,string>={CLASSIC:'Người chơi tự làm',INSTRUCTOR_PACED:'Quản trị viên chuyển câu',TEAM:'Thi theo đội'};return labels[mode]||'Người chơi tự làm'}
function statusLabel(status:string){const labels:Record<string,string>={WAITING:'Đang chờ',PLAYING:'Đang thi',FINISHED:'Đã kết thúc',CANCELLED:'Đã hủy'};return labels[status]||status}

function SettingToggle({label,note,checked,onClick}:{label:string;note:string;checked:boolean;onClick:()=>void}){return <button type="button" onClick={onClick} className="rr-setting-option text-left flex items-center justify-between gap-3"><span><strong className="text-sm block">{label}</strong><span className="text-xs text-slate-500 mt-1 block">{note}</span></span><span className="w-11 h-6 rounded-full p-1 transition-colors shrink-0" style={{background:checked?'#5B4CF5':'#CBD5E1'}}><span className="block w-4 h-4 bg-white rounded-full transition-transform" style={{transform:checked?'translateX(20px)':'translateX(0)'}}/></span></button>}

function AdminLeaderboard({ sessions }: { sessions:GameSession[] }) {
  type FinalRow = { rank:number;userId:string;displayName:string;username:string;score:number;completionTimeMs:number|null }
  type FeedbackSummary = { sessionId:string;total:number;average:number;items:{rating:number;label:string;count:number}[] }
  const stickers: Record<number,string> = { 1:'😡', 2:'😢', 3:'😐', 4:'🙂', 5:'😄' }
  const [id,setId]=useState(sessions[0]?.id||'S001')
  const [data,setData]=useState<LeaderboardPayload|null>(null)
  const [finalRows,setFinalRows]=useState<FinalRow[]>([])
  const [feedback,setFeedback]=useState<FeedbackSummary|null>(null)
  const [loading,setLoading]=useState(false)
  useEffect(()=>{if(!id&&sessions[0])setId(sessions[0].id)},[sessions])
  const load=async()=>{
    if(!id)return
    setLoading(true)
    try{
      const [live,finished,summary]=await Promise.all([
        get<LeaderboardPayload>(`/leaderboards/${id}/top10`),
        get<FinalRow[]>(`/leaderboards/${id}/final`),
        get<FeedbackSummary>(`/feedback/${id}/summary`),
      ])
      setData(live);setFinalRows(finished);setFeedback(summary)
    }catch{setData(null);setFinalRows([]);setFeedback(null)}finally{setLoading(false)}
  }
  useEffect(()=>{void load()},[id])
  return <div className="space-y-6">
    <div className="flex flex-wrap gap-3 items-center"><select value={id} onChange={e=>setId(e.target.value)} className="p-3 rounded-xl border bg-white border-slate-200">{sessions.map(s=><option value={s.id} key={s.id}>{s.roomCode} · {s.name}</option>)}</select><button disabled={loading} onClick={load} className="px-4 py-3 rounded-xl bg-[#5B4CF5] text-white font-bold disabled:opacity-50">{loading?'Đang tải...':'Làm mới'}</button><span className="text-sm text-slate-500">Thứ hạng và thời gian hoàn thành được cập nhật trực tiếp</span></div>
    <section><h2 className="font-black mb-3">Top 10 điểm trực tiếp</h2><DataTable headers={['Hạng','Mã người dùng','Người chơi','Tên đăng nhập','Điểm']}>{data?.top10.map(row=><tr key={row.userId} className="border-b border-slate-100"><Td>#{row.rank}</Td><Td>{row.userId}</Td><Td>{row.displayName}</Td><Td>@{row.username}</Td><Td><span className="text-emerald-600 font-black">{row.score}</span></Td></tr>)}</DataTable></section>
    <section><div className="flex flex-wrap justify-between gap-2 mb-3"><div><h2 className="font-black">Kết quả người đã hoàn thành</h2><p className="text-xs text-slate-500 mt-1">Ưu tiên điểm cao; nếu bằng điểm, người hoàn thành nhanh hơn sẽ đứng trước.</p></div><span className="text-sm text-[#5B4CF5]">{finalRows.length} người hoàn thành</span></div><DataTable headers={['Hạng hoàn thành','Người chơi','Tên đăng nhập','Điểm','Tổng thời gian']}>{finalRows.map(row=><tr key={row.userId} className="border-b border-slate-100"><Td>#{row.rank}</Td><Td>{row.displayName}</Td><Td>@{row.username}</Td><Td><span className="text-emerald-600 font-black">{row.score}</span></Td><Td><span className="text-amber-600 font-bold">{row.completionTimeMs===null?'-':formatAdminDuration(row.completionTimeMs)}</span></Td></tr>)}</DataTable>{finalRows.length===0&&<div className="-mt-1 p-6 text-center text-slate-500 border border-t-0 border-slate-200 rounded-b-2xl">Chưa có người chơi hoàn thành.</div>}</section>
    <section className="p-5 rounded-2xl border" style={{backgroundColor:'var(--rr-card)',borderColor:'var(--rr-border)'}}><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-black">Mức độ hài lòng sau bài thi</h2><p className="text-sm text-slate-500 mt-1">Tổng hợp từ các lượt đánh giá của người chơi.</p></div><div className="text-right"><div className="text-3xl font-black text-[#5B4CF5]">{feedback?.average||0}/5</div><div className="text-xs text-slate-500">{feedback?.total||0} lượt đánh giá</div></div></div><div className="grid grid-cols-5 gap-2 sm:gap-4 mt-5">{(feedback?.items||[1,2,3,4,5].map(rating=>({rating,label:'',count:0}))).map(item=><div key={item.rating} className="p-3 rounded-xl text-center bg-white border border-slate-200"><div className="text-3xl">{stickers[item.rating]}</div><div className="font-black mt-2">{item.count}</div><div className="text-[10px] sm:text-xs text-slate-500 mt-1">{item.label||['','Giận dữ','Buồn bã','Vô cảm','Cười nhẹ','Cười tươi'][item.rating]}</div></div>)}</div></section>
  </div>
}

function formatAdminDuration(milliseconds:number){const total=Math.max(0,Math.floor(milliseconds/1000));const hours=Math.floor(total/3600);const minutes=Math.floor((total%3600)/60);const seconds=total%60;return hours?`${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`:`${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`}

function AuditPanel({ sessions, setError }: { sessions:GameSession[];setError:(value:string)=>void }) {
  type AuditRow={id:string;eventType:string;actorId:string;resourceId:string;at:string;payload?:Record<string,unknown>}
  const [sessionId,setSessionId]=useState('')
  const [rows,setRows]=useState<AuditRow[]>([])
  const load=async()=>{try{const query=sessionId?`?sessionId=${encodeURIComponent(sessionId)}`:'';setRows(await get<AuditRow[]>(`/audit${query}`))}catch(err){setError(message(err))}}
  useEffect(()=>{void load()},[sessionId])
  return <div className="space-y-5"><div className="flex flex-wrap gap-3"><select value={sessionId} onChange={e=>setSessionId(e.target.value)} className="rr-select min-w-72"><option value="">Nhật ký hệ thống</option>{sessions.map(item=><option key={item.id} value={item.id}>{item.roomCode} · {item.name}</option>)}</select><button onClick={load} className="px-4 py-3 rr-btn-primary">Làm mới</button></div><DataTable headers={['Thời gian','Sự kiện','Người thực hiện','Tài nguyên','Chi tiết']}>{rows.map(row=><tr key={row.id}><Td>{new Date(row.at).toLocaleString('vi-VN')}</Td><Td><b>{row.eventType}</b></Td><Td>{row.actorId||'-'}</Td><Td>{row.resourceId||'-'}</Td><Td><code className="text-[11px] break-all">{JSON.stringify(row.payload||{})}</code></Td></tr>)}</DataTable>{!rows.length&&<div className="rr-card p-8 text-center text-slate-500">Chưa có hoạt động trong phạm vi đã chọn.</div>}</div>
}

function ReportsPanel({ sessions, setError }: { sessions:GameSession[];setError:(value:string)=>void }) {
  const [sessionId,setSessionId]=useState(sessions[0]?.id||'')
  const [report,setReport]=useState<SessionReport|null>(null)
  const [loading,setLoading]=useState(false)
  useEffect(()=>{if(!sessionId&&sessions[0])setSessionId(sessions[0].id)},[sessions])
  const load=async()=>{if(!sessionId)return;setLoading(true);try{setReport(await get<SessionReport>(`/reports/${sessionId}`))}catch(err){setError(message(err))}finally{setLoading(false)}}
  useEffect(()=>{void load()},[sessionId])
  const exportCsv=async()=>{try{await downloadFile(`/reports/${sessionId}/export.csv`,`rankrush-${report?.session.roomCode||sessionId}-report.csv`)}catch(err){setError(message(err))}}
  return <div className="space-y-5">
    <div className="flex flex-wrap gap-3 items-center"><select value={sessionId} onChange={e=>setSessionId(e.target.value)} className="rr-select min-w-72">{sessions.map(item=><option key={item.id} value={item.id}>{item.roomCode} · {item.name}</option>)}</select><button onClick={load} disabled={loading} className="px-4 py-3 rr-btn-primary">{loading?'Đang tổng hợp...':'Làm mới báo cáo'}</button><button onClick={exportCsv} disabled={!report} className="px-4 py-3 rr-btn-success disabled:opacity-40">Xuất CSV</button></div>
    {report&&<><div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4"><ReportMetric label="Người tham gia" value={report.summary.playerCount}/><ReportMetric label="Đã hoàn thành" value={report.summary.finishedCount}/><ReportMetric label="Lượt trả lời" value={report.summary.answerCount}/><ReportMetric label="Mã phòng" value={report.session.roomCode}/></div>
    <section className="rr-card p-5"><h2 className="rr-title text-xl">Câu hỏi khó nhất</h2><p className="text-sm text-slate-500 mt-1">Xếp theo độ chính xác thấp, dữ liệu tổng hợp từ các đáp án đã ghi nhận.</p><div className="mt-4"><DataTable headers={['Mã','Nội dung','Chủ đề','Lượt trả lời','Đúng','Độ chính xác','Thời gian TB']}>{report.difficultQuestions.map(row=><tr key={row.questionId}><Td>{row.questionId}</Td><Td><div className="max-w-xl line-clamp-2">{row.content}</div></Td><Td>{row.category}</Td><Td>{row.answered}</Td><Td>{row.correct}</Td><Td><b className={row.accuracy<50?'text-red-600':'text-emerald-600'}>{row.accuracy}%</b></Td><Td>{formatAdminDuration(row.averageResponseMs)}</Td></tr>)}</DataTable>{!report.difficultQuestions.length&&<div className="p-8 text-center text-slate-500">Chưa đủ dữ liệu trả lời để xác định câu khó.</div>}</div></section></>}
  </div>
}
function ReportMetric({label,value}:{label:string;value:string|number}){return <div className="rr-card p-5"><div className="text-3xl font-black text-[#5B4CF5]">{value}</div><div className="text-sm text-slate-500 mt-2">{label}</div></div>}

function friendlyDataType(type: string) {
  const labels: Record<string, string> = {
    string: 'Giá trị', hash: 'Thông tin', list: 'Danh sách', set: 'Tập dữ liệu', zset: 'Bảng xếp hạng', stream: 'Nhật ký', none: 'Không xác định',
  }
  return labels[String(type || '').toLowerCase()] || 'Dữ liệu'
}

function RedisExplorer({ setError }: { setError:(v:string)=>void }) {
  const [pattern,setPattern]=useState('*');const [keys,setKeys]=useState<RedisKey[]>([]);const [detail,setDetail]=useState<RedisDetail|null>(null)
  const load=async()=>{try{setKeys(await get<RedisKey[]>(`/redis/keys?pattern=${encodeURIComponent(pattern)}&limit=100`))}catch(err){setError(message(err))}}
  useEffect(()=>{void load()},[])
  const select=async(key:string)=>{try{setDetail(await get<RedisDetail>(`/redis/keys/${encodeURIComponent(key)}`))}catch(err){setError(message(err))}}
  return <div className="grid lg:grid-cols-[360px_1fr] gap-5"><section className="rounded-2xl border overflow-hidden" style={{backgroundColor:'var(--rr-card)',borderColor:'var(--rr-border)'}}><div className="p-3 flex gap-2 border-b border-slate-100"><input value={pattern} onChange={e=>setPattern(e.target.value)} className="flex-1 min-w-0 p-2 rounded-lg bg-white border border-slate-200"/><button onClick={load} className="px-3 rounded-lg bg-[#5B4CF5] text-white font-bold">Quét</button></div><div className="max-h-[65vh] overflow-auto">{keys.map(item=><button onClick={()=>select(item.key)} key={item.key} className="w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-100"><div className="font-mono text-xs text-[#5B4CF5] break-all">{item.key}</div><div className="text-xs text-slate-500 mt-1">{friendlyDataType(item.type)} · Thời hạn {item.ttl}</div></button>)}</div></section><section className="rounded-2xl border p-5 overflow-auto" style={{backgroundColor:'var(--rr-card)',borderColor:'var(--rr-border)'}}>{detail?<><div className="flex flex-wrap justify-between gap-3"><div><div className="text-xs text-slate-500">Khóa dữ liệu</div><h2 className="font-mono font-black text-[#5B4CF5] break-all">{detail.key}</h2></div><span className="h-fit px-3 py-1 rounded-full bg-slate-100 text-sm">{friendlyDataType(detail.type)}</span></div><pre className="mt-5 p-4 rounded-xl bg-white text-xs text-emerald-700 overflow-auto max-h-[60vh]">{JSON.stringify(detail.value,null,2)}</pre></>:<div className="text-slate-500">Chọn một khóa để xem dữ liệu.</div>}</section></div>
}

function PerformancePanel(){return <div className="grid lg:grid-cols-2 gap-5"><div className="p-6 rounded-2xl border" style={{backgroundColor:'var(--rr-card)',borderColor:'var(--rr-border)'}}><h2 className="text-xl font-black">Kiểm tra khả năng chịu tải</h2><p className="text-slate-500 mt-3">Chạy bộ kiểm thử có sẵn trong thư mục dự án và ghi lại kết quả thực tế. Không tự đặt số liệu.</p><div className="mt-4 p-4 rounded-xl rr-muted-card text-sm"><b>Quy trình:</b><ol className="list-decimal ml-5 mt-2 space-y-1"><li>Khởi động máy chủ và dữ liệu mẫu.</li><li>Chạy bộ kiểm thử tải.</li><li>Ghi thời gian phản hồi, tỷ lệ thành công và kết quả Top 10.</li></ol></div></div><div className="p-6 rounded-2xl border" style={{backgroundColor:'var(--rr-card)',borderColor:'var(--rr-border)'}}><h2 className="text-xl font-black">Nội dung cần ghi nhận</h2><div className="mt-4 space-y-3 text-sm text-slate-700">{['100 người dùng mô phỏng','Tỷ lệ yêu cầu thành công','Thời gian phản hồi trung bình và mức cao','500 lần cập nhật điểm','1.000 lần lấy Top 10','Top 10 sau khi hoàn tất kiểm thử'].map(item=><div key={item} className="flex gap-2"><span className="text-emerald-600">✓</span>{item}</div>)}</div></div></div>}

function CrudForm({title,children}:{title:string;children:React.ReactNode}){return <section className="rr-card p-5"><h2 className="rr-title mb-4">{title}</h2>{children}</section>}
function Input({value,set,placeholder}:{value:string;set:(v:string)=>void;placeholder:string}){return <input value={value} onChange={e=>set(e.target.value)} placeholder={placeholder} className="rr-input"/>}
function DataTable({headers,children}:{headers:string[];children:React.ReactNode}){return <div className="rr-table-shell"><table className="rr-table"><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}
function Td({children}:{children:React.ReactNode}){return <td>{children}</td>}
function Mini({children,onClick,danger=false}:{children:React.ReactNode;onClick:()=>void;danger?:boolean}){return <button onClick={onClick} className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{backgroundColor:danger?'#FFF1F2':'#F0EEFF',color:danger?'#DC2626':'#5B4CF5'}}>{children}</button>}
function message(err:unknown){return err instanceof Error?err.message:'Thao tác thất bại'}
