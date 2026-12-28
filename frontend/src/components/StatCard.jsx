export default function StatCard({ label, value, note, icon: Icon, accent = 'green' }) {
  return <div className="glass-card p-5 animate-fade-up"><div className="flex items-start justify-between"><p className="text-sm font-semibold text-base-content/60">{label}</p><div className={`stat-icon ${accent}`}><Icon size={19}/></div></div><p className="mt-4 font-display text-3xl font-extrabold tracking-tight">{value}</p><p className="mt-1 text-xs text-base-content/45">{note}</p></div>;
}
