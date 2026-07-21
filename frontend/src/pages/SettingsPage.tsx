import { useEffect, useState } from 'react'
import type { Screen } from '../App'
import Header from '../components/Header'
import {
  applyTheme, DEFAULT_PREFERENCES, loadPreferences, resetPreferences, savePreferences, type UserPreferences,
} from '../services/preferences'

interface Props { nav: (s: Screen) => void }

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="relative w-12 h-7 rounded-full transition-all shrink-0"
    style={{ background: checked ? '#5B4CF5' : '#CBD5E1' }}
  ><span className="absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all" style={{ left: checked ? 25 : 4 }} /></button>
}
function Section({ title, icon, description, children }: { title: string; icon: string; description?: string; children: React.ReactNode }) {
  return <section className="rr-card overflow-hidden">
    <div className="px-5 sm:px-6 py-4 border-b rr-divider flex items-center gap-3">
      <span className="w-10 h-10 rounded-xl bg-[#F0EEFF] text-[#5B4CF5] grid place-items-center font-black">{icon}</span>
      <div><h3 className="rr-title">{title}</h3>{description && <p className="rr-subtitle text-xs mt-1">{description}</p>}</div>
    </div>
    <div className="divide-y" style={{ borderColor: 'var(--rr-border)' }}>{children}</div>
  </section>
}
function SettingRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-5 px-5 sm:px-6 py-4">
    <div className="min-w-0"><div className="text-sm font-semibold">{label}</div>{desc && <div className="text-xs rr-subtitle mt-1 leading-relaxed">{desc}</div>}</div>
    <div className="shrink-0">{children}</div>
  </div>
}

export default function SettingsPage({ nav }: Props) {
  const [toast, setToast] = useState('')
  const [saved, setSaved] = useState<UserPreferences>(() => loadPreferences())
  const [settings, setSettings] = useState<UserPreferences>(() => loadPreferences())
  const dirty = JSON.stringify(saved) !== JSON.stringify(settings)

  useEffect(() => applyTheme(settings.theme), [settings.theme])
  const set = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => setSettings(current => ({ ...current, [key]: value }))
  const showToast = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const save = () => { savePreferences(settings); setSaved(settings); showToast('Cài đặt đã được lưu và áp dụng.') }
  const reset = () => { const defaults = resetPreferences(); setSettings(defaults); setSaved(defaults); showToast('Đã khôi phục cài đặt mặc định.') }

  return <div className="app-page">
    <Header nav={nav} current="settings" />
    {toast && <div className="fixed top-20 right-4 z-[70] rr-alert-success shadow-xl animate-rank">✓ {toast}</div>}
    <main className="page-wrap max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <button onClick={() => nav('profile')} className="text-sm rr-subtitle hover:text-[#5B4CF5]">← Quay lại hồ sơ</button>
          <h1 className="rr-title text-3xl sm:text-4xl mt-3">Cài đặt</h1>
          <p className="rr-subtitle mt-2">Tùy chỉnh giao diện, thông báo và trải nghiệm làm bài.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={reset} className="px-4 py-2.5 rr-btn-secondary">Mặc định</button>
          <button disabled={!dirty} onClick={save} className="px-5 py-2.5 rr-btn-primary disabled:opacity-45">{dirty ? 'Lưu thay đổi' : 'Đã lưu'}</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_1fr] gap-5 mt-7">
        <Section title="Giao diện & ngôn ngữ" icon="Aa" description="Các thay đổi giao diện được xem trước ngay lập tức.">
          <SettingRow label="Chế độ tối" desc="Chuyển toàn bộ giao diện sang nền tối, độ tương phản cao.">
            <Toggle label="Chế độ tối" checked={settings.theme === 'dark'} onChange={value => set('theme', value ? 'dark' : 'light')} />
          </SettingRow>
          <SettingRow label="Ngôn ngữ">
            <select className="rr-select" value={settings.language} onChange={event => set('language', event.target.value as UserPreferences['language'])}>
              <option value="vi">Tiếng Việt</option><option value="en">English</option>
            </select>
          </SettingRow>
          <SettingRow label="Múi giờ">
            <select className="rr-select" value={settings.timezone} onChange={event => set('timezone', event.target.value)}>
              <option value="Asia/Ho_Chi_Minh">GMT+7 · Hồ Chí Minh</option><option value="Asia/Bangkok">GMT+7 · Bangkok</option><option value="UTC">GMT+0 · UTC</option>
            </select>
          </SettingRow>
          <SettingRow label="Âm thanh hiệu ứng" desc="Phát âm thanh khi trả lời đúng hoặc sai."><Toggle label="Âm thanh hiệu ứng" checked={settings.soundEffects} onChange={value => set('soundEffects', value)} /></SettingRow>
        </Section>

        <Section title="Thông báo" icon="!" description="Chọn những sự kiện bạn muốn nhận thông báo.">
          <SettingRow label="Thay đổi thứ hạng"><Toggle label="Thông báo thay đổi thứ hạng" checked={settings.rankChangeNotif} onChange={value => set('rankChangeNotif', value)} /></SettingRow>
          <SettingRow label="Phòng thi bắt đầu"><Toggle label="Thông báo phòng thi bắt đầu" checked={settings.gameStartNotif} onChange={value => set('gameStartNotif', value)} /></SettingRow>
          <SettingRow label="Thông báo qua email" desc="Chỉ hoạt động khi email đã xác nhận và SMTP đã cấu hình."><Toggle label="Thông báo qua email" checked={settings.emailNotif} onChange={value => set('emailNotif', value)} /></SettingRow>
          <SettingRow label="Thông báo trên trình duyệt"><Toggle label="Push notification" checked={settings.pushNotif} onChange={value => set('pushNotif', value)} /></SettingRow>
        </Section>

        <Section title="Quyền riêng tư" icon="○">
          <SettingRow label="Hiển thị trạng thái online"><Toggle label="Hiển thị trạng thái online" checked={settings.showOnlineStatus} onChange={value => set('showOnlineStatus', value)} /></SettingRow>
          <SettingRow label="Hiển thị thứ hạng"><Toggle label="Hiển thị thứ hạng" checked={settings.showRank} onChange={value => set('showRank', value)} /></SettingRow>
          <SettingRow label="Hồ sơ công khai"><Toggle label="Hồ sơ công khai" checked={settings.publicProfile} onChange={value => set('publicProfile', value)} /></SettingRow>
        </Section>

        <Section title="Làm bài & thời gian thực" icon="▶">
          <SettingRow label="Xác nhận khi rời phòng"><Toggle label="Xác nhận khi rời phòng" checked={settings.confirmBeforeLeave} onChange={value => set('confirmBeforeLeave', value)} /></SettingRow>
          <SettingRow label="Hiển thị điểm tốc độ"><Toggle label="Hiển thị điểm tốc độ" checked={settings.showSpeedBonus} onChange={value => set('showSpeedBonus', value)} /></SettingRow>
          <SettingRow label="Thông báo tăng/giảm hạng"><Toggle label="Toast thay đổi thứ hạng" checked={settings.showRankChangeToast} onChange={value => set('showRankChangeToast', value)} /></SettingRow>
          <SettingRow label="Cập nhật thời gian thực"><Toggle label="Bật cập nhật trực tiếp" checked={settings.wsEnabled} onChange={value => set('wsEnabled', value)} /></SettingRow>
          <SettingRow label="Thời gian kết nối lại"><select className="rr-select" value={settings.reconnectInterval} onChange={event => set('reconnectInterval', event.target.value)}>{['3','5','10','15'].map(value => <option key={value} value={value}>{value} giây</option>)}</select></SettingRow>
        </Section>
      </div>

      <section className="rr-card mt-5 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h3 className="rr-title">Phiên đăng nhập hiện tại</h3><p className="rr-subtitle text-sm mt-1">Đăng xuất an toàn khỏi thiết bị đang sử dụng.</p></div>
        <button onClick={() => nav('logout')} className="px-5 py-2.5 rr-btn-danger">Đăng xuất</button>
      </section>

      <div className="mt-5 text-xs rr-subtitle">Cấu hình mặc định: {DEFAULT_PREFERENCES.language === 'vi' ? 'Tiếng Việt' : 'English'} · giao diện sáng.</div>
    </main>
  </div>
}
