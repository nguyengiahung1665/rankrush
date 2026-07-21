import { useEffect, useState } from 'react'
import type { Screen } from '../../App'
import { get, post } from '../../services/api'
import type { Feedback, GameSession, LeaderboardPayload, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; user: User; sessionId: string }
interface Result { sessionId:string; userId:string; score:number; rank:number|null; answered:number; correct:number; totalQuestions:number; status:string; completionTimeMs:number; feedback:Feedback|null }
const stickers = [
  {rating:1,emoji:'😡',label:'Giận dữ'},
  {rating:2,emoji:'😢',label:'Buồn bã'},
  {rating:3,emoji:'😐',label:'Vô cảm'},
  {rating:4,emoji:'🙂',label:'Cười nhẹ'},
  {rating:5,emoji:'😄',label:'Cười tươi'},
]

export default function IntegratedResult({ nav, user, sessionId }: Props) {
  const [result,setResult]=useState<Result|null>(null)
  const [board,setBoard]=useState<LeaderboardPayload|null>(null)
  const [session,setSession]=useState<GameSession|null>(null)
  const [rating,setRating]=useState(0)
  const [comment,setComment]=useState('')
  const [feedbackSaved,setFeedbackSaved]=useState(false)
  const [feedbackError,setFeedbackError]=useState('')
  const [saving,setSaving]=useState(false)
  const [loadError,setLoadError]=useState('')

  useEffect(()=>{
    Promise.all([get<Result>(`/game/${sessionId}/result`),get<LeaderboardPayload>(`/leaderboards/${sessionId}/top10`),get<GameSession>(`/sessions/${sessionId}`)]).then(([resultData,boardData,sessionData])=>{
      setResult(resultData);setBoard(boardData);setSession(sessionData)
      if(resultData.feedback){setRating(resultData.feedback.rating);setComment(resultData.feedback.comment||'');setFeedbackSaved(true)}
    }).catch(err=>setLoadError(err instanceof Error?err.message:'Không tải được kết quả'))
  },[sessionId])

  const submitFeedback=async()=>{
    if(!rating){setFeedbackError('Hãy chọn một sticker thể hiện mức độ hài lòng');return}
    setSaving(true);setFeedbackError('')
    try{await post<Feedback>(`/feedback/${sessionId}`,{rating,comment});setFeedbackSaved(true)}
    catch(err){setFeedbackError(err instanceof Error?err.message:'Không lưu được đánh giá')}
    finally{setSaving(false)}
  }
  const accuracy=result?.answered?Math.round(result.correct/result.answered*100):0

  return <div className="rr-result-bg"><main className="rr-result-shell">
    <section className="rr-card p-5 sm:p-8 lg:p-10">
      {loadError && <div className="rr-alert-error mb-5">{loadError}</div>}
      <div className="text-center"><div className="text-5xl animate-float">🏆</div><h1 className="rr-title text-3xl sm:text-4xl mt-3">Bảng xếp hạng chung cuộc</h1><p className="rr-subtitle text-sm mt-2">Phòng {sessionId} · Kết quả của {user.displayName}</p></div>

      <div className="rr-podium">{[board?.top10[1],board?.top10[0],board?.top10[2]].map((row,index)=>{
        const rank=[2,1,3][index]
        const color=rank===1?'#F59E0B':rank===2?'#94A3B8':'#F97316'
        const height=rank===1?126:rank===2?94:82
        return <div key={rank} className="text-center min-w-0"><div className="rr-avatar mx-auto" style={{width:rank===1?68:56,height:rank===1?68:56,background:color}}>{row?.displayName.slice(0,2).toUpperCase()||'-'}</div><b className="block text-sm mt-3 truncate">{row?.displayName||'Chưa có'}</b><div className="rounded-t-2xl mt-2 text-white font-black pt-4 shadow-lg" style={{height,background:color}}>#{rank}<div className="text-sm mt-2">{row?.score||0} điểm</div></div></div>
      })}</div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-8">{[
        [result?.score??0,'Tổng điểm'],
        [`#${result?.rank??'-'}`,'Thứ hạng'],
        [`${result?.correct??0}/${result?.answered??0}`,'Câu đúng'],
        [`${accuracy}%`,'Chính xác'],
        [formatDuration(result?.completionTimeMs??0),'Thời gian'],
      ].map(([value,label])=><div key={String(label)} className="rr-muted-card p-4 text-center"><div className="text-xl sm:text-2xl font-black text-[#5B4CF5]">{value}</div><div className="text-xs rr-subtitle mt-1">{label}</div></div>)}</div>

      {session?.reactionsEnabled !== '0' && <section className="mt-8 border-t rr-divider pt-8">
        <div className="text-center"><h2 className="rr-title text-2xl">Bạn hài lòng với phần thi này thế nào?</h2><p className="rr-subtitle text-sm mt-2">Chọn sticker phù hợp nhất với cảm xúc của bạn.</p></div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">{stickers.map(item=><button key={item.rating} onClick={()=>{setRating(item.rating);setFeedbackSaved(false)}} className="rounded-2xl p-4 border-2 transition hover:-translate-y-1" style={{background:rating===item.rating?'#F0EEFF':'var(--rr-card-soft)',borderColor:rating===item.rating?'#5B4CF5':'var(--rr-border)'}}><div className="text-4xl">{item.emoji}</div><div className="text-xs font-bold mt-2">{item.label}</div></button>)}</div>
        <textarea value={comment} onChange={event=>{setComment(event.target.value);setFeedbackSaved(false)}} maxLength={500} rows={4} placeholder="Góp ý thêm về câu hỏi hoặc trải nghiệm (không bắt buộc)" className="rr-input mt-5 resize-none" />
        <div className="flex justify-end text-xs rr-subtitle mt-1">{comment.length}/500</div>
        {feedbackError&&<div className="rr-alert-error mt-3 text-sm">{feedbackError}</div>}
        {feedbackSaved?<div className="rr-alert-success mt-4 text-center">✓ Cảm ơn bạn đã đánh giá bài thi.</div>:<button disabled={saving} onClick={submitFeedback} className="mt-4 w-full py-3 rr-btn-primary disabled:opacity-50">{saving?'Đang lưu...':'Gửi đánh giá'}</button>}
      </section>}

      <section className="mt-8"><h2 className="rr-title mb-3">Các vị trí tiếp theo</h2><div className="space-y-2">{board?.top10.slice(3).map(row=><div key={row.userId} className="rr-muted-card p-3.5 flex items-center gap-3" style={{background:row.userId===user.id?'#FFF9DE':undefined}}><span className="w-8 h-8 rounded-full bg-[var(--rr-card)] grid place-items-center text-sm font-black rr-subtitle">{row.rank}</span><span className="flex-1 font-bold truncate">{row.displayName}</span><b className="text-[#5B4CF5]">{row.score} điểm</b></div>)}</div></section>
      <div className="grid sm:grid-cols-3 gap-3 mt-8"><button onClick={()=>nav('rooms')} className="py-3 rr-btn-secondary">Phòng thi</button><button onClick={()=>nav('leaderboard')} className="py-3 rr-btn-secondary">Bảng xếp hạng</button><button onClick={()=>nav('home')} className="py-3 rr-btn-primary">Trở về trang chủ</button></div>
    </section>
  </main></div>
}
function formatDuration(ms:number){const total=Math.max(0,Math.floor(ms/1000));return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`}
