import { useState } from 'react';
import { Send, MessageCircle, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useApi } from '../hooks/useApi';
export default function Messages(){
 const {data:sd}=useApi('/sections');
 const {data:stud}=useApi('/students');
 const [form,setForm]=useState({message:'',section:'',channel:'whatsapp'}),[busy,setBusy]=useState(false);

 async function send(e){e.preventDefault();
    if(!confirm('Send this message to the selected audience?'))
        return;
    setBusy(true);try{const {data}=await api.post('/notifications/send',form);
    toast(data.result.status==='not_configured'?'Provider not connected yet. No messages were sent.':`Message processed for ${data.recipientCount} recipients.`); 
}catch(e){toast.error(e.response?.data?.message||'Could not send message.');}finally{setBusy(false);}}
 return <div className="max-w-3xl space-y-5"><div><p className="eyebrow">A DIRECT LINE TO FAMILIES</p><h2 className="section-title">Messages & reminders</h2><p className="mt-1 text-sm text-base-content/50">Prepare a thoughtful update for students and parents.</p></div><div className="glass-card p-5 sm:p-7"><div className="mb-6 flex items-center gap-3"><div className="stat-icon green"><MessageCircle/></div><div><h3 className="font-display text-lg font-extrabold">Compose message</h3><p className="text-xs text-base-content/50">{stud?.students?.length||0} student records available</p></div></div><form onSubmit={send} className="space-y-5"><label className="form-control"><span className="label-text mb-2 font-semibold">Send to</span><select className="select select-bordered" value={form.section} onChange={e=>setForm({...form,section:e.target.value})}><option value="">All active students</option>{(sd?.sections||[]).map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></label><label className="form-control"><span className="label-text mb-2 font-semibold">Channel</span><select className="select select-bordered" value={form.channel} onChange={e=>setForm({...form,channel:e.target.value})}><option value="whatsapp">WhatsApp (provider adapter)</option><option value="sms">SMS (provider adapter)</option></select></label><label className="form-control"><div className="mb-2 flex justify-between"><span className="label-text font-semibold">Your message</span><span className="text-xs text-base-content/40">{form.message.length}/3000</span></div><textarea className="textarea textarea-bordered min-h-40" maxLength="3000" placeholder="Assalamu Alaikum! A quick update from raziya-sultana Academy..." value={form.message} onChange={e=>setForm({...form,message:e.target.value})} required/></label><div className="rounded-xl bg-gold/10 p-4 text-sm leading-relaxed"><strong className="text-forest">Before you send</strong><p className="mt-1 text-base-content/65">Messages are sent to the parent phone number when available, otherwise the student's number. Connect and test your SMS/WhatsApp provider in the backend before using live delivery.</p></div><button className="btn btn-forest w-full" disabled={busy}>{busy?<span className="loading loading-spinner"/>:<><Send size={17}/> Send message</>}</button></form></div></div>;
}
