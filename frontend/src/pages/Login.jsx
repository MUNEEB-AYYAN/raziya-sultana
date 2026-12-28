import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Leaf, LockKeyhole } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [busy, setBusy] = useState(false);
  const { login } = useAuth(), navigate = useNavigate();
  async function submit(e) { e.preventDefault(); setBusy(true); try { await login({ email, password }); toast.success('Welcome back.'); navigate('/admin'); } catch (err) { toast.error(err.response?.data?.message || 'Unable to sign in.'); } finally { setBusy(false); } }
  return <div className="login-screen"><div className="login-orb orb-one"/><div className="login-orb orb-two"/>
    <div className="login-card">
      <div className="mb-8 flex items-center gap-3"><div className="brand-mark"><GraduationCap size={27}/></div><div><div className="font-display text-2xl font-extrabold">raziya-sultana <span className="text-gold">ACADEMY</span></div><div className="text-[10px] tracking-[.22em] opacity-50">ALL INDIA MERIT SEEKERS</div></div></div>
      <div className="mb-7"><div className="mb-3 inline-flex rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-forest"><Leaf size={13} className="mr-1"/> YOUR ACADEMY, IN SYNC</div><h1 className="font-display text-3xl font-extrabold">Good to see you.</h1><p className="mt-2 text-sm text-base-content/55">Sign in to manage your classes and students.</p></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="form-control"><span className="label-text mb-2 font-semibold">Email address</span><input className="input input-bordered w-full" type="email" autoComplete="username" placeholder="admin@raziya-sultanaacademy.in" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
        <label className="form-control"><span className="label-text mb-2 font-semibold">Password</span><input className="input input-bordered w-full" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8}/></label>
        <button className="btn btn-forest mt-2 w-full" disabled={busy}>{busy ? <span className="loading loading-spinner"/> : <><LockKeyhole size={17}/> Sign in securely</>}</button>
      </form>
      <p className="mt-7 text-center text-xs text-base-content/90">A calm space to keep your academy moving forward.</p>
    </div>
  </div>;
}
