import { useApi } from '../hooks/useApi';
import { money, date, monthLabel } from '../utils/format';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import { Users, Wallet, Clock3, TrendingUp, ArrowUpRight, Sprout } from 'lucide-react';
export default function Dashboard() {
  const { data, loading, error } = useApi('/dashboard/stats');
  const s = data?.stats || {};
  return <div className="space-y-7">
    <section className="welcome-banner"><div className="relative z-10 max-w-xl"><p className="text-xs font-bold tracking-[.22em] text-gold">A PLACE TO GROW</p><h2 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">Small steps today.<br/><span className="text-gold">Big futures tomorrow.</span></h2><p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">Your academy at a glance. Keep every class, student and fee on track.</p></div><div className="welcome-art"><Sprout size={130} strokeWidth={1}/></div><div className="absolute bottom-5 right-7 text-xs text-white/50">ALL INDIA MERIT SEEKERS</div></section>
    {error && <div className="alert alert-error">{error}</div>}
    <div className="flex items-end justify-between"><div><p className="eyebrow">OVERVIEW</p><h2 className="section-title">Academy pulse</h2></div><span className="text-xs text-base-content/45">{monthLabel(s.month)}</span></div>
    {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(x=><div key={x} className="skeleton h-32 rounded-2xl"/>)}</div> :
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={s.totalStudents || 0} note={`${s.activeStudents || 0} currently active`} icon={Users}/>
        <StatCard label="Fees collected" value={money(s.paidFees)} note="All recorded payments" icon={Wallet} accent="gold"/>
        <StatCard label="Pending fees" value={money(s.pendingFees)} note="Awaiting collection" icon={Clock3} accent="rose"/>
        <StatCard label="This month's revenue" value={money(s.monthlyRevenue)} note="Paid fees for this month" icon={TrendingUp} accent="blue"/>
      </div>}
    <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
      <section className="glass-card p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">LATEST ACTIVITY</p><h3 className="section-title">Recent fee payments</h3></div><a href="/admin/fees" className="text-xs font-bold text-leaf">View all <ArrowUpRight size={13} className="inline"/></a></div>
        {data?.recentFees?.filter(f=>f.status==='paid').length ? <div className="space-y-4">{data.recentFees.filter(f=>f.status==='paid').slice(0,5).map(f=><div key={f._id} className="flex items-center gap-3 border-b border-base-200 pb-3 last:border-0"><div className="avatar placeholder"><div className="w-10 rounded-full bg-forest/10 text-forest"><span>{f.student?.fullName?.[0] || 'S'}</span></div></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{f.student?.fullName}</p><p className="text-xs text-base-content/45">{f.month} · {date(f.paidAt)}</p></div><p className="text-sm font-extrabold">{money(f.amount)}</p></div>)}</div> : <EmptyState title="Your first payment is waiting" text="Once you record a paid fee, you'll see it here."/>}
      </section>
      <section className="glass-card p-5 sm:p-6"><div className="mb-5"><p className="eyebrow">KEEP EVERYONE INFORMED</p><h3 className="section-title">Recent notices</h3></div>
        {data?.recentNotices?.length ? <div className="space-y-4">{data.recentNotices.map(n=><div key={n._id} className="border-l-2 border-gold pl-3"><p className="text-sm font-bold">{n.title}</p><p className="mt-1 line-clamp-2 text-xs text-base-content/55">{n.message}</p><p className="mt-1 text-[11px] text-base-content/40">{date(n.publishAt)}</p></div>)}</div> : <EmptyState title="A fresh page" text="Post a notice to share important updates."/>}
      </section>
    </div>
  </div>;
}
