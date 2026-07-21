import { useState } from 'react'
import type { Screen } from '../../App'
import Header from '../../components/Header'
import { put } from '../../services/api'

export default function IntegratedChangePassword({nav}:{nav:(screen:Screen)=>void}){
  const [oldPassword,setOld]=useState('')
  const [newPassword,setNew]=useState('')
  const [confirm,setConfirm]=useState('')
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [saving,setSaving]=useState(false)
  const strength=newPassword.length>=10?3:newPassword.length>=8?2:newPassword.length>=6?1:0

  const save=async()=>{
    setMessage('');setError('')
    if(newPassword.length<6){setError('Mật khẩu mới phải có ít nhất 6 ký tự');return}
    if(newPassword!==confirm){setError('Mật khẩu nhập lại không khớp');return}
    setSaving(true)
    try{await put('/auth/password',{oldPassword,newPassword});setMessage('Đổi mật khẩu thành công');setOld('');setNew('');setConfirm('')}
    catch(err){setError(err instanceof Error?err.message:'Không thể đổi mật khẩu')}
    finally{setSaving(false)}
  }
  return <div className="app-page"><Header nav={nav}/><main className="page-wrap max-w-2xl">
    <button onClick={()=>nav('profile')} className="text-sm rr-subtitle hover:text-[#5B4CF5]">← Quay lại hồ sơ</button>
    <section className="rr-card p-6 sm:p-9 mt-4">
      <div className="w-14 h-14 rounded-2xl bg-[#F0EEFF] text-[#5B4CF5] grid place-items-center text-xl font-black">•••</div>
      <h1 className="rr-title text-3xl mt-5">Đổi mật khẩu</h1><p className="rr-subtitle text-sm mt-2">Sử dụng mật khẩu mạnh và không dùng lại mật khẩu cũ.</p>
      {message&&<div className="rr-alert-success mt-5">{message}</div>}{error&&<div className="rr-alert-error mt-5">{error}</div>}
      <div className="space-y-4 mt-6"><Pass autoComplete="current-password" label="Mật khẩu hiện tại" value={oldPassword} set={setOld}/><Pass autoComplete="new-password" label="Mật khẩu mới" value={newPassword} set={setNew}/>
        <div><div className="grid grid-cols-3 gap-2">{[1,2,3].map(level=><span key={level} className="h-1.5 rounded-full" style={{background:strength>=level?level===1?'#F59E0B':level===2?'#3B82F6':'#10B981':'var(--rr-border)'}}/> )}</div><div className="text-xs rr-subtitle mt-2">Ít nhất 6 ký tự; nên kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div>
        <Pass autoComplete="new-password" label="Nhập lại mật khẩu mới" value={confirm} set={setConfirm}/><button disabled={saving} onClick={save} className="w-full py-3 rr-btn-primary disabled:opacity-50">{saving?'Đang lưu...':'Lưu mật khẩu'}</button>
      </div>
    </section>
  </main></div>
}
function Pass({label,value,set,autoComplete}:{label:string;value:string;set:(v:string)=>void;autoComplete:string}){return <label><span className="block text-xs font-semibold mb-1.5">{label}</span><input autoComplete={autoComplete} type="password" value={value} onChange={e=>set(e.target.value)} className="rr-input"/></label>}
