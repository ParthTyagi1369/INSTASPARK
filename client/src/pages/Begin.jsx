import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, BellRing, Play } from 'lucide-react';
import { api } from '../api.js';
import { TopBar, Toggle, SparkIcon, useApi, useToast, fmtTime, ErrorState, Skeleton } from '../ui.jsx';

const DURATIONS = [10, 20, 30, 45];

function Dial({ minutes }) {
  const size = 210, stroke = 16, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="dial" style={{ height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${minutes} minute session`}>
        <defs>
          <linearGradient id="dialG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7B98C9" /><stop offset="1" stopColor="#C77BB5" /></linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEF1F8" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#dialG)" strokeWidth={stroke} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
          strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - minutes / 60) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        <circle cx={size / 2} cy={size / 2} r={r - 22} fill="#F8F9FC" />
      </svg>
      <div className="center">
        <motion.span key={minutes} className="big" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{minutes}:00</motion.span>
        <span className="small muted" style={{ fontWeight: 600 }}>minutes</span>
      </div>
    </div>
  );
}

export default function Begin() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data: e, error, reload } = useApi(() => api.entry(id), [id]);
  const [s, setS] = useState(null);
  useEffect(() => { if (e && !s) setS(e.schedule); }, [e, s]);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!e || !s) return <div style={{ padding: 24 }}><Skeleton h={210} w={210} r={105} style={{ margin: '40px auto' }} /></div>;

  const toggleReminder = async (on) => {
    setS({ ...s, reminder: on });
    if (on && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch { /* ignore */ }
    }
  };
  const save = () => api.schedule(id, s);
  const begin = async () => { await save(); nav(`/focus/${id}`, { state: { minutes: s.minutes } }); };
  const saveOnly = async () => {
    await save();
    toast(s.reminder ? `Reminder set: daily at ${fmtTime(s.time)}` : 'Schedule saved. Reminders are off.');
    nav(`/notebook/${id}`);
  };

  return (
    <>
      <TopBar title="Begin" sub={e.next ? e.next.label : e.reel.title} back={`/notebook/${id}`} />
      <div className="stack gap-18 pad" style={{ gap: 18, paddingTop: 4, paddingBottom: 150 }}>
        <Dial minutes={s.minutes} />
        <div className="seg" role="radiogroup" aria-label="Session length" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {DURATIONS.map((m) => (
            <button key={m} role="radio" aria-checked={s.minutes === m} className={s.minutes === m ? 'on' : ''} onClick={() => setS({ ...s, minutes: m })} style={{ height: 44 }}>
              {s.minutes === m && <motion.span layoutId="dur-pill" className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              {m} min
            </button>
          ))}
        </div>

        <div className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
          <label className="list-row" htmlFor="time" style={{ cursor: 'pointer' }}>
            <span className="ico-square tone-blue" style={{ width: 38, height: 38, borderRadius: 12 }}><Clock size={20} /></span>
            <span className="stack grow" style={{ gap: 1 }}><b style={{ fontSize: 15 }}>Start time</b><span className="small muted">Daily at {fmtTime(s.time)}</span></span>
            <input id="time" type="time" value={s.time} onChange={(ev) => setS({ ...s, time: ev.target.value })}
              style={{ border: '1px solid var(--line)', borderRadius: 12, height: 40, padding: '0 10px', fontWeight: 700, color: 'var(--blue-ink)', background: 'var(--surface)' }} />
          </label>
          <div className="list-row">
            <span className="ico-square tone-pink" style={{ width: 38, height: 38, borderRadius: 12 }}><BellRing size={20} /></span>
            <label htmlFor="daily" className="stack grow" style={{ gap: 1 }}><b style={{ fontSize: 15 }}>Daily reminder</b><span className="small muted">You set it. Pause any time.</span></label>
            <Toggle id="daily" checked={s.reminder} onChange={toggleReminder} label="Daily reminder" />
          </div>
        </div>

        <motion.div layout className="row gap-12" style={{ padding: '12px 14px', borderRadius: 22, background: 'var(--grad-wash)', opacity: s.reminder ? 1 : 0.5, transition: 'opacity .3s' }}>
          <span className="ico-square" style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--grad)' }}><SparkIcon size={20} color="#23324D" /></span>
          <span className="stack grow" style={{ gap: 2 }}>
            <span className="row tiny" style={{ justifyContent: 'space-between', fontWeight: 800, letterSpacing: '0.06em', color: 'var(--text-2)' }}><span>REMINDER PREVIEW</span><span>{fmtTime(s.time)}</span></span>
            <b style={{ fontSize: 14 }}>Your {s.minutes}-min slot: {e.reel.title}</b>
            <span className="small" style={{ color: '#344054' }}>{e.next ? `Next: ${e.next.label}` : 'Everything done. Time for a review.'}</span>
          </span>
        </motion.div>
      </div>

      <div className="stack gap-4" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', padding: '12px 16px 20px', background: 'rgba(255,255,255,.94)', backdropFilter: 'blur(14px)' }}>
        <button className="btn btn-primary btn-block" style={{ height: 58 }} onClick={begin}><Play size={18} fill="#fff" /> Begin now · {s.minutes} min</button>
        <button className="btn btn-ghost btn-block" onClick={saveOnly}>Save schedule for later</button>
      </div>
    </>
  );
}
