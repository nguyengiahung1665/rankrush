import { useState } from 'react'
import type { Screen } from '../../App'
import Header from '../../components/Header'
import { put, saveAuth } from '../../services/api'
import type { AuthData, User } from '../../types/api'

interface Props { nav: (screen: Screen) => void; user: User; onUserChange: (user: User) => void }
export default function IntegratedProfile({ nav, user, onUserChange }: Props) {
  const [form,setForm]=useState({displayName:user.displayName,email:user.email,avatar:user.avatar||''})
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [saving,setSaving]=useState(false)

  const save=async()=>{
    setSaving(true);setMessage('');setError('')
    try{
      const updated=await put<User>('/auth/me',form)
      const token=localStorage.getItem('quizrank-token')||''
      saveAuth({user:updated,token} as AuthData)
      onUserChange(updated)
      setMessage('Thông tin cá nhân đã được cập nhật.')
    }catch(err){setError(err instanceof Error?err.message:'Không thể lưu')}
    finally{setSaving(false)}
  }

  return <div className="app-page"><Header nav={nav} current="profile"/><main className="page-wrap max-w-5xl">
    <section className="rr-card overflow-hidden">
      <div className="h-44 sm:h-52 relative" style={{background:'linear-gradient(135deg,#5B4CF5,#4338CA)'}}><div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle,#fff 1px,transparent 1.5px)',backgroundSize:'26px 26px'}}/></div>
      <div className="px-5 sm:px-8 pb-7 -mt-14 relative">
        <div className="rr-avatar w-28 h-28 text-3xl ring-8 ring-[var(--rr-card)]">{user.displayName.slice(0,2).toUpperCase()}</div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-4">
          <div><h1 className="rr-title text-3xl">{user.displayName}</h1><p className="rr-subtitle mt-1">@{user.username} · {user.role}</p></div>
          <div className="flex flex-wrap gap-2"><button onClick={()=>nav('change-password')} className="px-4 py-2.5 rr-btn-secondary">Đổi mật khẩu</button><button onClick={()=>nav('settings')} className="px-4 py-2.5 rr-btn-secondary">Cài đặt</button></div>
        </div>
      </div>
    </section>

    <section className="rr-card mt-6 p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><h2 className="rr-title text-2xl">Thông tin cá nhân</h2><p className="rr-subtitle text-sm mt-1">Cập nhật tên hiển thị và địa chỉ email.</p></div><span className={`rr-pill ${user.emailVerified==='1'?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700'}`}>{user.emailVerified==='1'?'✓ Email đã xác nhận':'! Email chưa xác nhận'}</span></div>
      {message&&<div className="rr-alert-success mt-5">{message}</div>}{error&&<div className="rr-alert-error mt-5">{error}</div>}
      <div className="grid sm:grid-cols-2 gap-5 mt-6">
        <Field label="Họ và tên" value={form.displayName} set={value=>setForm({...form,displayName:value})}/>
        <Field label="Email" type="email" value={form.email} set={value=>setForm({...form,email:value})}/>
        <Field label="Tên đăng nhập" value={user.username} disabled set={()=>{}}/>
        <Field label="Mã người dùng" value={user.id} disabled set={()=>{}}/>
      </div>
      <div className="mt-6 flex justify-end"><button disabled={saving} onClick={save} className="px-7 py-3 rr-btn-primary disabled:opacity-50">{saving?'Đang lưu...':'Lưu thay đổi'}</button></div>
    </section>
  </main></div>
}
function Field({label,value,set,disabled=false,type='text'}:{label:string;value:string;set:(v:string)=>void;disabled?:boolean;type?:string}){return <label><span className="block text-xs font-semibold mb-1.5">{label}</span><input type={type} disabled={disabled} value={value} onChange={e=>set(e.target.value)} className="rr-input"/></label>}
