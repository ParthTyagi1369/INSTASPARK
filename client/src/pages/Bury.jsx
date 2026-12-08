import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, Sprout } from 'lucide-react';
import { api } from '../api.js';
import { useApi, useToast, buzz, ErrorState } from '../ui.jsx';

export function Plant({ buried }) {
  return (
    <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="A wilting plant in a pot with a sad face" className={buried ? 'buried' : ''}>
      <ellipse cx="100" cy="188" rx="46" ry="6" fill="#DDE2EE" />
      <g className="plant-stem">
        <path d="M100 112 C99 84 104 62 122 52 C138 44 150 56 146 72" fill="none" stroke="#7FA88F" strokeWidth="5" strokeLinecap="round" />
        <path d="M101 94 C88 88 74 92 68 106 C82 110 95 105 101 94 z" fill="#93BCA3" />
        <path d="M108 70 C118 60 132 62 138 68 C128 78 116 78 108 70 z" fill="#A8B98F" />
        <ellipse cx="146" cy="78" rx="7" ry="9" fill="#E6B5DC" />
      </g>
      <path className="plant-leaf" d="M150 70 C158 68 166 74 166 82 C158 84 151 79 150 70 z" fill="#C2B88A" />
      <g className="plant-pot">
        <rect x="52" y="110" width="96" height="16" rx="6" fill="#C9D7EC" />
        <path d="M60 126 H140 L131 184 H69 Z" fill="#B5CAE6" />
        <path d="M80 142 l9 4 M120 142 l-9 4" stroke="#23324D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="86" cy="152" r="3.5" fill="#23324D" />
        <circle cx="114" cy="152" r="3.5" fill="#23324D" />
        <path d={buried ? 'M88 172 Q100 158 112 172' : 'M89 170 Q100 160 111 170'} fill="none" stroke="#23324D" strokeWidth="3" strokeLinecap="round" />
        <path d="M84 159 C82 164 82 167 84.5 168.5 C87 167 87 164 84 159 z" fill="#60A5FA" />
        <ellipse cx="78" cy="162" rx="5" ry="3" fill="#E6B5DC" />
        <ellipse cx="122" cy="162" rx="5" ry="3" fill="#E6B5DC" />
      </g>
    </svg>
  );
}

export default function Bury() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data: e, error, reload } = useApi(() => api.entry(id), [id]);
  const [buried, setBuried] = useState(false);

  if (error) return <ErrorState error={error} onRetry={reload} />;

  const bury = async () => {
    setBuried(true);
    buzz([10, 60, 10]);
    try {
      await api.bury(id);
      setTimeout(() => {
        toast('Buried. You can Spark it again from the reel any time.', { icon: <Sprout size={16} /> });
        nav('/notebook', { replace: true });
      }, 1100);
    } catch (err) {
      setBuried(false);
      toast(err.message);
    }
  };

  return (
    <div className="stack" style={{ flex: 1, minHeight: '100%' }}>
      <header className="row" style={{ height: 56, padding: '0 8px' }}>
        <button className="icon-btn" aria-label="Close" onClick={() => nav(-1)}><X size={22} /></button>
      </header>
      <div className="stack gap-20" style={{ flex: 1, padding: '0 28px', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <motion.div animate={buried ? { scale: 0.9, opacity: 0.55, y: 16 } : { scale: 1, opacity: 1, y: 0 }} transition={{ duration: 1 }}
          style={{ width: 250, height: 250, borderRadius: 125, background: 'linear-gradient(160deg, #EAF0F9, #F8EAF5)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <span aria-hidden="true" style={{ position: 'absolute', inset: 14, borderRadius: '50%', border: '1.5px dashed #D5DAE8' }} />
          <Plant buried={buried} />
        </motion.div>
        <div className="stack gap-8">
          <h1 className="title-xl">{buried ? 'Goodbye, little plant.' : 'Bury this Spark?'}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
            {e ? <><b style={{ color: 'var(--text)' }}>{e.reel.title}</b> leaves your Notebook and its reminders stop.</> : 'It leaves your Notebook and its reminders stop.'}
          </p>
        </div>
        {e && (
          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[[`${e.stats.cardsKnown}/${e.stats.cardsTotal}`, 'cards known'], [`${e.stats.streak} day${e.stats.streak === 1 ? '' : 's'}`, 'streak'], [`${e.stats.minutes} min`, 'invested']].map(([v, l]) => (
              <div key={l} className="stack" style={{ padding: '10px 6px', borderRadius: 14, background: 'var(--surface)', gap: 2 }}><b style={{ fontSize: 16 }}>{v}</b><span className="tiny muted">{l}</span></div>
            ))}
          </div>
        )}
      </div>
      <div className="stack gap-10" style={{ padding: '16px 20px 24px' }}>
        <button className="btn btn-primary btn-block" disabled={buried} onClick={() => nav(-1)}><Sprout size={18} /> Keep growing</button>
        <button className="btn btn-danger btn-block" style={{ height: 52 }} disabled={buried || !e} onClick={bury}>Bury it</button>
        <span className="tiny muted" style={{ textAlign: 'center' }}>One tap, no guilt. Spark it again from the reel any time.</span>
      </div>
    </div>
  );
}
