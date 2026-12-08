import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, X, Flame, FastForward, Check } from 'lucide-react';
import { api } from '../api.js';
import { useApi, Confetti, SparkIcon, TONES, buzz, ErrorState } from '../ui.jsx';

const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export default function Focus() {
  const { id } = useParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const { data: e, error, reload } = useApi(() => api.entry(id), [id]);
  const total = (state?.minutes || e?.schedule.minutes || 20) * 60;
  const [left, setLeft] = useState(null);
  const [running, setRunning] = useState(true);
  const [result, setResult] = useState(null);
  const endAt = useRef(null);

  useEffect(() => { if (e && left === null) { setLeft(total); endAt.current = Date.now() + total * 1000; } }, [e, left, total]);
  useEffect(() => {
    if (!running || left === null || result) return;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) finish(total);
    }, 250);
    return () => clearInterval(t);
  });

  const toggle = () => {
    if (running) setRunning(false);
    else { endAt.current = Date.now() + left * 1000; setRunning(true); }
    buzz(8);
  };

  const finishing = useRef(false);
  async function finish(spentSec) {
    if (finishing.current) return;
    finishing.current = true;
    setRunning(false);
    const r = await api.completeSession(id, Math.max(1, Math.round(spentSec / 60)));
    buzz([20, 40, 20]);
    setResult(r);
  }

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!e || left === null) return null;

  const pct = 1 - left / total;
  const size = 260, stroke = 14, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const focusCards = (e.next?.cards?.length ? e.next.cards : e.cards.map((x) => x.i)).slice(0, 3).map((i) => e.cards[i]).filter(Boolean);

  return (
    <div className="stack" style={{ flex: 1, minHeight: '100%', background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F2FA 100%)' }}>
      <header className="row" style={{ height: 56, padding: '0 8px', flexShrink: 0 }}>
        <button className="icon-btn" aria-label="Leave session" onClick={() => nav(`/notebook/${id}`)}><X size={22} /></button>
        <div className="stack grow" style={{ alignItems: 'center' }}>
          <b style={{ fontSize: 15 }}>Focus session</b>
          <span className="tiny muted clamp-1">{e.reel.title}</span>
        </div>
        <span style={{ width: 44 }} />
      </header>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div key="run" className="stack gap-20" style={{ flex: 1, padding: '10px 20px 24px', alignItems: 'center' }} exit={{ opacity: 0, scale: 0.97 }}>
            <span className="chip tone-blue">{e.next ? e.next.label : 'Free review'}</span>
            <div className="dial" style={{ height: size }}>
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${fmt(left)} left`}>
                <defs><linearGradient id="focusG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7B98C9" /><stop offset="1" stopColor="#C77BB5" /></linearGradient></defs>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E9ECF5" strokeWidth={stroke} />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#focusG)" strokeWidth={stroke} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .3s linear' }} />
              </svg>
              <motion.div className="center" animate={{ scale: running ? [1, 1.03, 1] : 1 }} transition={{ duration: 4, repeat: Infinity }}>
                <span className="big" style={{ fontSize: 56 }}>{fmt(left)}</span>
                <span className="small muted" style={{ fontWeight: 600 }}>{running ? 'stay with it' : 'paused'}</span>
              </motion.div>
            </div>

            <div className="stack gap-8" style={{ width: '100%' }}>
              <span className="eyebrow">Focus on</span>
              {focusCards.map((c) => (
                <div key={c.i} className="row gap-12" style={{ padding: '12px 14px', borderRadius: 16, background: '#fff', border: '1px solid var(--line)' }}>
                  <span className={`ico-square tone-${TONES[c.i % 3]} mono`} style={{ width: 34, height: 34, borderRadius: 10, fontSize: 12, fontWeight: 700 }}>{c.i + 1}</span>
                  <span className="stack grow" style={{ gap: 1 }}><b className="small">{c.title}</b><span className="tiny muted clamp-1">{c.template.split('\n')[0]}</span></span>
                </div>
              ))}
            </div>

            <span className="grow" />
            <div className="row gap-12" style={{ width: '100%' }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={toggle}>{running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Resume</>}</button>
              <button className="btn btn-primary" style={{ flex: 1.4 }} onClick={() => finish(total - left)}><Check size={18} strokeWidth={2.8} /> Finish</button>
            </div>
            <button className="btn btn-ghost" style={{ height: 32, fontSize: 12 }} onClick={() => { endAt.current = Date.now() + 3000; setRunning(true); }}>
              <FastForward size={14} /> Demo: jump to the last 3 seconds
            </button>
          </motion.div>
        ) : (
          <motion.div key="done" className="stack gap-20" style={{ flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            <Confetti fire={1} />
            <motion.div initial={{ rotate: -20, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.1 }}
              style={{ width: 120, height: 120, borderRadius: 36, background: 'var(--grad-deep)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(58,90,140,.35)' }}>
              <Flame size={56} strokeWidth={1.8} />
            </motion.div>
            <div className="stack gap-6">
              <h1 className="title-xl">Session done.</h1>
              <span className="muted">{result.stats.streak}-day streak · {result.stats.minutes} min invested</span>
            </div>
            <div className="card stack gap-8" style={{ width: '100%', padding: 16, textAlign: 'left', boxShadow: 'none' }}>
              <span className="eyebrow">Progress</span>
              <div className="progress" style={{ height: 8 }}><i style={{ width: `${result.stats.pct}%` }} /></div>
              <span className="small"><b>{result.stats.stepsDone}/{result.stats.stepsTotal}</b> steps done{result.next ? <> · next: <b>{result.next.label}</b></> : ' · plan complete'}</span>
            </div>
            <div className="stack gap-10" style={{ width: '100%' }}>
              <button className="btn btn-primary btn-block" onClick={() => nav(`/notebook/${id}`)}><SparkIcon size={18} color="#fff" /> Back to my Spark</button>
              <button className="btn btn-outline btn-block" onClick={() => nav(`/community/${e.reelId}`)}>Share progress in the community</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
