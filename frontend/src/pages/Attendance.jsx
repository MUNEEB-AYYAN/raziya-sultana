import { Fragment, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCheck, RefreshCw, Save, Users, UserCheck, UserX, Coffee, FileSpreadsheet, FileText, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useApi } from '../hooks/useApi';
import EmptyState from '../components/EmptyState';

const STATUSES = ['Present', 'Absent', 'Leave'];
const todayLocal = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const monthOf = date => date.slice(0, 7);

const statusClass = status => ({
  Present: 'badge-success',
  Absent: 'badge-error',
  Leave: 'badge-warning'
}[status] || 'badge-ghost');

export default function Attendance() {
  const { data: sectionsData, loading: sectionsLoading } = useApi('/sections');
  const sections = sectionsData?.sections || [];
  const [sectionId, setSectionId] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayLocal);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMonth, setReportMonth] = useState(monthOf(todayLocal()));
  const [expandedStudent, setExpandedStudent] = useState('');

  useEffect(() => {
    if (!sectionId && sections.length) setSectionId(sections[0]._id);
  }, [sections, sectionId]);

  async function loadAttendance() {
    if (!sectionId || !selectedDate) return;
    setLoading(true); setLoadError('');
    try {
      const { data } = await api.get('/attendance/batch', { params: { sectionId, date: selectedDate } });
      setStudents(data.students || []);
    } catch (error) {
      setStudents([]);
      setLoadError(error.response?.data?.message || 'Could not load attendance.');
    } finally { setLoading(false); }
  }

  async function loadReport() {
    if (!sectionId || !reportMonth) return;
    setReportLoading(true);
    try {
      const { data } = await api.get('/attendance/report', { params: { sectionId, month: reportMonth } });
      setReport(data);
    } catch (error) {
      setReport(null);
      toast.error(error.response?.data?.message || 'Could not load monthly report.');
    } finally { setReportLoading(false); }
  }

  useEffect(() => { loadAttendance(); }, [sectionId, selectedDate]);
  useEffect(() => { loadReport(); }, [sectionId, reportMonth]);

  const counts = useMemo(() => ({
    total: students.length,
    Present: students.filter(s => s.attendanceStatus === 'Present').length,
    Absent: students.filter(s => s.attendanceStatus === 'Absent').length,
    Leave: students.filter(s => s.attendanceStatus === 'Leave').length,
    unmarked: students.filter(s => !s.attendanceStatus).length
  }), [students]);

  function updateStudent(id, key, value) {
    setStudents(current => current.map(student => student._id === id ? { ...student, [key]: value } : student));
  }
  function markAllPresent() {
    setStudents(current => current.map(student => ({ ...student, attendanceStatus: 'Present' })));
  }

  async function saveAttendance() {
    if (!students.length) return toast.error('There are no active students in this batch.');
    if (students.some(student => !STATUSES.includes(student.attendanceStatus))) {
      return toast.error('Please select an attendance status for every student.');
    }
    setSaving(true);
    try {
      const { data } = await api.put('/attendance/batch', {
        sectionId, date: selectedDate,
        records: students.map(student => ({
          studentId: student._id,
          status: student.attendanceStatus,
          remarks: student.remarks || ''
        }))
      });
      toast.success(data.message || 'Attendance saved.');
      await loadAttendance();
      await loadReport();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save attendance.');
    } finally { setSaving(false); }
  }

  const reportTotals = report?.totals || { Present: 0, Absent: 0, Leave: 0 };

  const reportStudents = report?.studentSummaries || [];
  const lowAttendanceStudents = reportStudents.filter(student => student.lowAttendance);
  const monthDays = reportMonth ? new Date(Number(reportMonth.slice(0, 4)), Number(reportMonth.slice(5, 7)), 0).getDate() : 0;

  function downloadCsv() {
    if (!report) return;
    const headers = ['Student', 'Phone', 'Present', 'Absent', 'Leave', 'Eligible days', 'Attendance %'];
    const rows = reportStudents.map(student => [student.fullName, student.phone, student.Present, student.Absent, student.Leave, student.eligibleDays, student.attendancePercentage]);
    const csv = [headers, ...rows].map(row => row.map(value => { const raw = String(value ?? ''); const safe = /^[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw; return `"${safe.replaceAll('"', '""')}"`; }).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `raziya-sultana-Attendance-${reportMonth}.csv`; link.click();
    URL.revokeObjectURL(url);
  }

  function downloadPdf() {
    if (!report) return;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    pdf.setFontSize(18); pdf.text('raziya-sultana ACADEMY', 14, 16);
    pdf.setFontSize(11); pdf.text(`Monthly Attendance Report - ${report.section?.name || 'Batch'} - ${reportMonth}`, 14, 23);
    pdf.setFontSize(9); pdf.text(`Present: ${reportTotals.Present}   Absent: ${reportTotals.Absent}   Leave: ${reportTotals.Leave}   Batch attendance: ${report.attendancePercentage}%`, 14, 30);
    const columns = ['Student', 'Phone', 'Present', 'Absent', 'Leave', 'Eligible days', 'Attendance'];
    const widths = [82, 36, 24, 24, 22, 30, 32];
    let y = 40;
    const drawRow = (values, header = false) => {
      let x = 14;
      pdf.setFont(undefined, header ? 'bold' : 'normal');
      values.forEach((value, index) => { pdf.text(String(value ?? '').slice(0, 38), x + 2, y + 5); x += widths[index]; });
      pdf.setDrawColor(220); pdf.line(14, y + 8, 14 + widths.reduce((a,b)=>a+b,0), y + 8);
      y += 9;
    };
    drawRow(columns, true);
    reportStudents.forEach(student => {
      if (y > 185) { pdf.addPage(); y = 18; drawRow(columns, true); }
      drawRow([student.fullName, student.phone, student.Present, student.Absent, student.Leave, student.eligibleDays, `${student.attendancePercentage}%`]);
    });
    pdf.save(`raziya-sultana-Attendance-${reportMonth}.pdf`);
  }

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div><p className="eyebrow">CLASSROOM RECORDS</p><h2 className="section-title">Attendance management</h2><p className="mt-1 text-sm text-base-content/50">Record daily attendance for each tuition batch.</p></div>
      <button className="btn btn-outline" onClick={loadAttendance} disabled={!sectionId || loading}><RefreshCw size={16}/> Refresh</button>
    </div>

    <section className="glass-card grid gap-4 p-4 sm:grid-cols-2">
      <label className="form-control"><span className="label-text mb-1 font-semibold">Select batch</span>
        <select className="select select-bordered" value={sectionId} onChange={e=>setSectionId(e.target.value)} disabled={sectionsLoading || !sections.length}>
          {!sections.length && <option value="">No batches available</option>}
          {sections.map(section=><option key={section._id} value={section._id}>{section.name}</option>)}
        </select>
      </label>
      <label className="form-control"><span className="label-text mb-1 font-semibold">Attendance date</span>
        <input className="input input-bordered" type="date" value={selectedDate} max={todayLocal()} onChange={e=>setSelectedDate(e.target.value)}/>
      </label>
    </section>

    {loadError && <div className="alert alert-error">{loadError}</div>}

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="glass-card flex items-center gap-3 p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-forest/10 text-forest"><Users size={20}/></div><div><p className="text-xs text-base-content/50">Active students</p><p className="text-2xl font-extrabold">{counts.total}</p></div></div>
      <div className="glass-card flex items-center gap-3 p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-success/10 text-success"><UserCheck size={20}/></div><div><p className="text-xs text-base-content/50">Present</p><p className="text-2xl font-extrabold">{counts.Present}</p></div></div>
      <div className="glass-card flex items-center gap-3 p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-error/10 text-error"><UserX size={20}/></div><div><p className="text-xs text-base-content/50">Absent</p><p className="text-2xl font-extrabold">{counts.Absent}</p></div></div>
      <div className="glass-card flex items-center gap-3 p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-warning/10 text-warning"><Coffee size={20}/></div><div><p className="text-xs text-base-content/50">Leave</p><p className="text-2xl font-extrabold">{counts.Leave}</p></div></div>
    </div>

    <section className="glass-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-base-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="eyebrow">DAILY REGISTER</p><h3 className="text-lg font-extrabold">Mark student attendance</h3><p className="text-xs text-base-content/50">{counts.unmarked} students still need a status</p></div>
        <div className="flex flex-wrap gap-2"><button className="btn btn-outline btn-sm" onClick={markAllPresent} disabled={!students.length}><CheckCheck size={15}/> Mark all present</button><button className="btn btn-forest btn-sm" onClick={saveAttendance} disabled={saving || loading || !students.length}>{saving?<span className="loading loading-spinner loading-xs"/>:<Save size={15}/>} Save attendance</button></div>
      </div>
      {loading ? <div className="p-10 text-center"><span className="loading loading-spinner text-success"/></div> :
        students.length ? <div className="divide-y divide-base-200">
          {students.map((student,index)=><div key={student._id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="flex min-w-0 items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest/10 font-bold text-forest">{student.fullName?.[0]?.toUpperCase()||'S'}</div><div className="min-w-0"><p className="truncate font-bold">{index+1}. {student.fullName}</p><p className="text-xs text-base-content/50">{student.phone}</p></div></div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="join">
                {STATUSES.map(status=><button key={status} type="button" onClick={()=>updateStudent(student._id,'attendanceStatus',status)} className={`btn btn-sm join-item ${student.attendanceStatus===status ? (status==='Present'?'btn-success':status==='Absent'?'btn-error':'btn-warning') : 'btn-outline'}`}>{status}</button>)}
              </div>
              <input className="input input-bordered input-sm w-full md:w-44" placeholder="Remarks (optional)" maxLength={300} value={student.remarks||''} onChange={e=>updateStudent(student._id,'remarks',e.target.value)}/>
            </div>
          </div>)}
        </div> : <div className="p-8"><EmptyState title="No active students in this batch" text="Add or activate students in the Students section to take attendance."/></div>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-base-200 bg-base-200/30 px-4 py-3 text-xs text-base-content/55"><span><CalendarDays size={14} className="mr-1 inline"/> {selectedDate}</span><span>{counts.total-counts.unmarked} of {counts.total} marked</span></div>
    </section>

    <section className="glass-card p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between"><div><p className="eyebrow">ATTENDANCE INSIGHTS</p><h3 className="section-title">Monthly batch report</h3><p className="mt-1 text-sm text-base-content/50">Student-wise attendance, monthly day view and low-attendance monitoring.</p></div><div className="flex flex-wrap items-end gap-2"><label className="form-control"><span className="label-text mb-1 text-xs font-semibold">Report month</span><input className="input input-bordered input-sm" type="month" value={reportMonth} onChange={e=>setReportMonth(e.target.value)}/></label><button className="btn btn-outline btn-sm" onClick={downloadCsv} disabled={!report || !reportStudents.length}><FileSpreadsheet size={15}/> Export CSV</button><button className="btn btn-outline btn-sm" onClick={downloadPdf} disabled={!report || !reportStudents.length}><FileText size={15}/> Export PDF</button></div></div>
      {reportLoading ? <div className="p-6 text-center"><span className="loading loading-spinner text-success"/></div> : report ? <>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl bg-base-200/60 p-3"><p className="text-xs text-base-content/50">Total marked entries</p><p className="text-2xl font-extrabold">{report.marked}</p></div>
          <div className="rounded-xl bg-success/10 p-3"><p className="text-xs text-base-content/60">Present</p><p className="text-2xl font-extrabold text-success">{reportTotals.Present}</p></div>
          <div className="rounded-xl bg-error/10 p-3"><p className="text-xs text-base-content/60">Absent</p><p className="text-2xl font-extrabold text-error">{reportTotals.Absent}</p></div>
          <div className="rounded-xl bg-warning/10 p-3"><p className="text-xs text-base-content/60">Leave</p><p className="text-2xl font-extrabold text-warning">{reportTotals.Leave}</p></div>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm"><span className="font-semibold">Batch attendance (Present ÷ Present + Absent; Leave excluded)</span><span className="font-extrabold text-leaf">{report.attendancePercentage}%</span></div>
        <progress className="progress progress-success mt-2 w-full" value={report.attendancePercentage} max="100"/>
        {lowAttendanceStudents.length > 0 && <div className="alert alert-warning mt-4"><AlertTriangle size={19}/><div><p className="font-bold">{lowAttendanceStudents.length} student{lowAttendanceStudents.length===1?'':'s'} below 75%</p><p className="text-xs">Review these students and follow up where appropriate.</p></div></div>}
        <div className="mt-5"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h4 className="font-extrabold">Student-wise summary</h4><span className="text-xs text-base-content/50">{reportStudents.length} active students · Leave excluded from percentage</span></div>
          {reportStudents.length ? <div className="overflow-x-auto"><table className="table table-sm"><thead><tr><th>Student</th><th className="text-center">Present</th><th className="text-center">Absent</th><th className="text-center">Leave</th><th className="text-center">Eligible days</th><th>Attendance</th><th></th></tr></thead><tbody>{reportStudents.map(student=><Fragment key={student.studentId}><tr className={student.lowAttendance?'bg-warning/5':''}><td><div className="font-semibold">{student.fullName}</div><div className="text-xs text-base-content/50">{student.phone}</div></td><td className="text-center text-success font-bold">{student.Present}</td><td className="text-center text-error font-bold">{student.Absent}</td><td className="text-center text-warning font-bold">{student.Leave}</td><td className="text-center">{student.eligibleDays}</td><td><div className="flex min-w-28 items-center gap-2"><progress className={`progress ${student.lowAttendance?'progress-warning':'progress-success'} w-16`} value={student.attendancePercentage} max="100"/><span className={`text-xs font-extrabold ${student.lowAttendance?'text-warning':'text-success'}`}>{student.eligibleDays?`${student.attendancePercentage}%`:'—'}</span></div></td><td><button className="btn btn-ghost btn-xs" onClick={()=>setExpandedStudent(current=>current===String(student.studentId)?'':String(student.studentId))}>{expandedStudent===String(student.studentId)?<ChevronUp size={15}/>:<ChevronDown size={15}/>} Days</button></td></tr>
            {expandedStudent===String(student.studentId)&&<tr><td colSpan="7"><div className="rounded-xl bg-base-200/50 p-3"><p className="mb-2 text-xs font-bold text-base-content/60">DAILY ATTENDANCE · {reportMonth}</p><div className="grid grid-cols-7 gap-1 sm:grid-cols-10 lg:grid-cols-14">{Array.from({length:monthDays},(_,i)=>{const day=String(i+1).padStart(2,'0');const date=`${reportMonth}-${day}`;const status=student.dailyStatuses?.[date];return <div key={date} title={`${date}: ${status||'Not marked'}`} className={`rounded-lg border p-1 text-center ${status==='Present'?'border-success/30 bg-success/10':status==='Absent'?'border-error/30 bg-error/10':status==='Leave'?'border-warning/30 bg-warning/10':'border-base-300 bg-base-100'}`}><div className="text-[10px] text-base-content/50">{i+1}</div><div className={`text-[9px] font-bold ${status==='Present'?'text-success':status==='Absent'?'text-error':status==='Leave'?'text-warning':'text-base-content/30'}`}>{status==='Present'?'P':status==='Absent'?'A':status==='Leave'?'L':'·'}</div></div>})}</div><p className="mt-2 text-[10px] text-base-content/50">P = Present · A = Absent · L = Leave · · = Not marked</p></div></td></tr>}</Fragment>)}</tbody></table></div> : <EmptyState title="No active students" text="There are no active students in this batch."/>}
        </div>
        {report.records.length>0 && <details className="mt-5"><summary className="cursor-pointer text-sm font-bold">View attendance entries and remarks ({report.records.length})</summary><div className="mt-3 overflow-x-auto"><table className="table table-sm"><thead><tr><th>Date</th><th>Student</th><th>Status</th><th>Remarks</th></tr></thead><tbody>{report.records.map(record=><tr key={record._id}><td>{new Date(record.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'})}</td><td className="font-semibold">{record.student?.fullName||'Student removed'}</td><td><span className={`badge ${statusClass(record.status)}`}>{record.status}</span></td><td>{record.remarks||'—'}</td></tr>)}</tbody></table></div></details>}
      </> : <EmptyState title="No report data yet" text="Save attendance to start building this monthly report."/>}
    </section>
  </div>;
}
