import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, LogOut } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
const titles = {'/admin':'Dashboard','/admin/students':'Students','/admin/fees':'Fee collection','/admin/batches':'Tuition batches','/admin/attendance':'Attendance management','/admin/notices':'Notices','/admin/messages':'Messaging'};
export default function Layout() {
  const [open, setOpen] = useState(false), [dark, setDark] = useState(() => localStorage.getItem('raziya-sultana_theme') === 'dark');
  const { admin, logout } = useAuth(), location = useLocation();
  return <div data-theme={dark ? 'dark' : 'light'} className="app-shell">
    <Sidebar open={open} onClose={() => setOpen(false)}/>
    <div className="main-area">
      <header className="topbar">
        <button className="icon-btn lg:hidden" onClick={() => setOpen(true)}><Menu size={20}/></button>
        <div><p className="text-xs text-base-content/50">raziya-sultana ACADEMY / ADMINISTRATION</p><h1 className="font-display text-xl font-extrabold">{titles[location.pathname] || 'Academy portal'}</h1></div>
        <div className="ml-auto flex items-center gap-2">
          <button className="icon-btn" onClick={() => setDark(v => { const next = !v; localStorage.setItem("raziya-sultana_theme", next ? "dark" : "light"); return next; })} title={dark ? "Switch to light mode" : "Switch to dark mode"} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
          <div className="hidden sm:block text-right"><p className="text-sm font-bold">{admin?.name || 'Academy Admin'}</p><p className="text-xs text-base-content/50">Administrator</p></div>
          <div className="avatar placeholder"><div className="w-10 rounded-full bg-forest text-white"><span>{admin?.name?.[0] || 'A'}</span></div></div>
          <button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={18}/></button>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
      <footer className="px-7 pb-6 text-center text-xs text-base-content/40">© {new Date().getFullYear()} raziya-sultana Academy · All India Merit Seekers</footer>
    </div>
  </div>;
}
