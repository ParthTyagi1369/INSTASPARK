import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, animate } from 'framer-motion';
import { BookOpen, Zap, BarChart3, ChevronLeft, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';

// Overlays render into the phone frame, so they stay put while the screen scrolls.
const phoneHost = () => document.querySelector('.phone') || document.body;

/* ---------- Brand ---------- */
export function SparkIcon({ size = 20, solid, color, strong = true }) {
  const id = useId().replace(/:/g, '');
  const d = 'M12 2.5l2.2 7.3 7.3 2.2-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2z';
  if (solid || color) return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill={color || 'currentColor'} /></svg>;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={strong ? '#7B98C9' : '#B5CAE6'} />
          <stop offset="1" stopColor={strong ? '#C77BB5' : '#E6B5DC'} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </svg>
  );
}

export const MODES = {
  learn: { label: 'Learn it', short: 'Learn', desc: 'Understand it and actually remember it', gets: 'You get: flashcards + daily review', tone: 'blue', Icon: BookOpen, color: '#3A5A8C' },
  try: { label: 'Try it', short: 'Try', desc: 'Practise it hands-on this week', gets: 'You get: mini-tasks + a timer', tone: 'pink', Icon: Zap, color: '#C77BB5' },
  build: { label: 'Build on it', short: 'Build', desc: 'Use it for your career or a business', gets: 'You get: a roadmap + export doc', tone: 'lav', Icon: BarChart3, color: '#8E80B8' }
};
export const TOPIC_TONE = { DSA: 'blue', Design: 'lav', Career: 'pink', Fitness: 'blue' };
export const TONES = ['blue', 'pink', 'lav'];

/* ---------- Layout ---------- */
export function TopBar({ title, sub, back = -1, right, line, onBack }) {
  const nav = useNavigate();
  return (
    <header className={`topbar${line ? ' line' : ''}`}>
      <button className="icon-btn" aria-label="Back" onClick={() => (onBack ? onBack() : typeof back === 'string' ? nav(back) : nav(-1))}>
        <ChevronLeft size={26} strokeWidth={2.2} />
      </button>
      <div className="center">
        {title && <b className="clamp-1">{title}</b>}
        {sub && <span className="clamp-1">{sub}</span>}
      </div>
      {right || <span style={{ width: 44 }} />}
    </header>
  );
}

export function Avatar({ initials, tone = 'blue', size = 34, ring, seen, label }) {
  const inner = (
    <span className={`tone-${tone}`} style={{ fontSize: size * 0.32 }} aria-label={label}>{initials}</span>
  );
  if (ring) return <span className={`ring-av${seen ? ' seen' : ''}`} style={{ width: size, height: size }}>{inner}</span>;
  return <span className={`tone-${tone}`} style={{ width: size, height: size, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: size * 0.32, flexShrink: 0 }}>{initials}</span>;
}

export function Ring({ size = 60, stroke = 8, pct = 0, track = '#E4E7EC', children, light }) {
  const id = useId().replace(/:/g, '');
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span style={{ position: 'relative', width: size, height: size, display: 'inline-flex', flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${Math.round(pct)} percent`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={light ? '#B5CAE6' : '#7B98C9'} />
            <stop offset="1" stopColor={light ? '#E6B5DC' : '#C77BB5'} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(pct, 100) / 100) }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} />
      </svg>
      {children && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>{children}</span>}
    </span>
  );
}

export function Toggle({ checked, onChange, label, id }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={checked} aria-label={label} className="toggle" onClick={() => onChange(!checked)}>
      <span className="knob" />
    </button>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg" role="tablist" aria-label={label} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {value === o.value && <motion.span layoutId={`seg-${label}`} className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ open, onClose, children, label }) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div className="sheet" role="dialog" aria-label={label}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 600) onClose(); }}>
            <div className="handle" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    phoneHost()
  );
}

export function CloseButton({ onClick }) {
  return <button className="icon-btn soft" aria-label="Close" onClick={onClick}><X size={18} strokeWidth={2.4} /></button>;
}

/* ---------- Data ---------- */
export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const alive = useRef(true);
  const run = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    return fn().then(
      (data) => { if (alive.current) setState({ data, error: null, loading: false }); return data; },
      (error) => { if (alive.current) setState({ data: null, error, loading: false }); }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { alive.current = true; run(); return () => { alive.current = false; }; }, [run]);
  return { ...state, reload: run, setData: (data) => setState((s) => ({ ...s, data: typeof data === 'function' ? data(s.data) : data })) };
}

/* ---------- Toasts ---------- */
const ToastCtx = createContext({ push: () => {}, items: [], setItems: () => {} });
export const useToast = () => useContext(ToastCtx).push;
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, opts = {}) => {
    const id = Math.random().toString(36).slice(2);
    setItems((xs) => [...xs.slice(-2), { id, msg, ...opts }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), opts.duration || 3200);
  }, []);
  return <ToastCtx.Provider value={{ push, items, setItems }}>{children}</ToastCtx.Provider>;
}
export function ToastHost() {
  const { items, setItems } = useContext(ToastCtx);
  return (
      <div className="toasts" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div key={t.id} className="toast" initial={{ y: -30, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
              <span className="t-ico">{t.icon || <SparkIcon size={16} color="#23324D" />}</span>
              <span>{t.msg}</span>
              {t.action && <button onClick={() => { t.action.onClick(); setItems((xs) => xs.filter((x) => x.id !== t.id)); }}>{t.action.label}</button>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
  );
}

/* ---------- Motion helpers ---------- */
export function CountUp({ value, duration = 1.1, format = (n) => Math.round(n).toLocaleString('en-IN') }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const ctrl = animate(prev.current, value, { duration, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = format(v); } });
    prev.current = value;
    return () => ctrl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref}>{format(0)}</span>;
}

export function Confetti({ fire }) {
  const [pieces, setPieces] = useState([]);
  useEffect(() => {
    if (!fire) return;
    const colors = ['#B5CAE6', '#E6B5DC', '#7B98C9', '#C77BB5', '#D9CDEE', '#3A5A8C'];
    setPieces(Array.from({ length: 42 }, (_, i) => ({
      i, left: Math.random() * 100, delay: Math.random() * 0.35, color: colors[i % colors.length], rot: Math.random() * 360, w: 6 + Math.random() * 6
    })));
    const t = setTimeout(() => setPieces([]), 2400);
    return () => clearTimeout(t);
  }, [fire]);
  if (!pieces.length) return null;
  return createPortal(
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => <i key={p.i} style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, transform: `rotate(${p.rot}deg)`, width: p.w }} />)}
    </div>,
    phoneHost()
  );
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } }
};
export const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] } }
};

/* ---------- Formatting ---------- */
export const fmtTime = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`;
};
export const dueLabel = (ts) => {
  const d = new Date(ts); const now = new Date();
  const diff = Math.round((new Date(d.toDateString()) - new Date(now.toDateString())) / 86400000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { weekday: 'long' });
};
export const ago = (ts, suffix = '') => {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return 'just now';
  if (suffix) return `${ago(ts)}${suffix}`;
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.round(m / 60)}h`;
  return `${Math.round(m / 1440)}d`;
};
export const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}K` : String(n));
export const buzz = (ms = 12) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

export function Skeleton({ h = 20, w = '100%', r = 14, style }) {
  return <div className="skel" style={{ height: h, width: w, borderRadius: r, ...style }} />;
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="stack gap-12" style={{ padding: 32, alignItems: 'center', textAlign: 'center' }}>
      <SparkIcon size={40} />
      <b>Something went wrong</b>
      <span className="muted small">{error?.message}</span>
      {onRetry && <button className="btn btn-outline btn-sm" onClick={onRetry}>Try again</button>}
    </div>
  );
}
