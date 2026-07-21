import { useEffect, useState } from 'react'
import type { Screen } from '../../App'
import Header from '../../components/Header'
import { get } from '../../services/api'

interface Props { nav: (screen: Screen) => void }
interface Row { sessionId:string;roomCode:string;name:string;status:string;quizTitle:string;category:string;score:number;rank:number|null;answered:number;correct:number;startedAt:string;endedAt:string;completionTimeMs:number;progressStatus:string }

export default function IntegratedHistory({ nav }: Props) {
  const [rows,setRows]=useState<Row[]>([]); const [error,setError]=useState('')
  useEffect(()=>{get<Row[]>('/history').then(setRows).catch(err=>setError(err instanceof Error?err.message:'Không tải được lịch sử'))},[])
  const totalScore=rows.reduce((sum,row)=>sum+row.score,0)
  const averageAccuracy=rows.length?Math.round(rows.reduce((sum,row)=>sum+(row.answered?row.correct/row.answered*100:0),0)/rows.length):0
  return <div className="app-page"><Header nav={nav} current="history"/><main className="page-wrap"><div><h1 className="rr-title text-3xl">Lịch sử thi</h1><p className="rr-subtitle mt-2">Theo dõi kết quả và tiến bộ qua từng phòng thi.</p></div>{error&&<div className="rr-alert-error mt-5">{error}</div>}
    <div className="grid sm:grid-cols-3 gap-4 mt-7"><Stat value={rows.length} label="Lượt thi"/><Stat value={totalScore} label="Tổng điểm"/><Stat value={`${averageAccuracy}%`} label="Độ chính xác trung bình"/></div>
    <div className="rr-table-shell mt-6"><table className="rr-table"><thead><tr>{['Phòng','Bộ đề','Tiến độ','Điểm','Hạng','Đúng/Tổng','Tỷ lệ','Thời gian'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.sessionId}><td><div className="font-bold text-slate-800">{row.name}</div><div className="text-xs text-[#5B4CF5] mt-1">{row.roomCode}</div></td><td>{row.quizTitle}<div className="text-xs text-slate-400 mt-1">{row.category}</div></td><td><span className="rr-pill bg-emerald-50 text-emerald-700">{row.progressStatus}</span></td><td><b className="text-emerald-600">{row.score}</b></td><td><b className="text-amber-500">#{row.rank??'-'}</b></td><td>{row.correct}/{row.answered}</td><td>{row.answered?Math.round(row.correct/row.answered*100):0}%</td><td>{row.completionTimeMs?formatDuration(row.completionTimeMs):'-'}</td></tr>)}</tbody></table>{rows.length===0&&<div className="p-12 text-center rr-subtitle">Chưa có lịch sử thi.</div>}</div>
  </main></div>
}
function Stat({value,label}:{value:string|number;label:string}){return <div className="rr-card p-5"><div className="text-3xl font-black text-[#5B4CF5]">{value}</div><div className="rr-subtitle text-sm mt-1">{label}</div></div>}
function formatDuration(ms:number){const total=Math.floor(ms/1000);return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`}
