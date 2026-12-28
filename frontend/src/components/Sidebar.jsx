import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Wallet, Layers3, Megaphone, Send, GraduationCap, X, ClipboardCheck } from 'lucide-react';
const links = [
  ['Overview', '/admin', LayoutDashboard], ['Students', '/admin/students', Users], ['Fee collection', '/admin/fees', Wallet],
  ['Batches', '/admin/batches', Layers3], ['Attendance', '/admin/attendance', ClipboardCheck], ['Notices', '/admin/notices', Megaphone], ['Messaging', '/admin/messages', Send]
];
export default function Sidebar({ open, onClose }) {
  return <>
    {open && <button className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-label="Close navigation" />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="flex items-center justify-between px-6 pt-7 pb-9">
        <div className="flex items-center gap-3"><div className="brand-mark"><GraduationCap size={24}/></div><div><div className="font-display text-lg font-extrabold tracking-tight">raziya-sultana <span className="text-gold">ACADEMY</span></div><div className="text-[10px] tracking-[.2em] opacity-60">ALL INDIA MERIT SEEKERS</div></div></div>
        <button className="lg:hidden" onClick={onClose}><X size={20}/></button>
      </div>
      <p className="px-6 mb-3 text-[10px] font-bold tracking-[.2em] text-white/40">WORKSPACE</p>
      <nav className="space-y-1 px-3">{links.map(([label, to, Icon]) => <NavLink key={to} to={to} end={to === '/admin'} onClick={onClose} className={({isActive}) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="mx-5 mt-auto mb-6 rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs font-semibold text-gold">LEARN • GROW • EXCEL</div><p className="mt-2 text-xs leading-relaxed text-white/60">Every student's progress starts with a strong foundation.</p></div>
    </aside>
  </>;
}
