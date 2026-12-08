import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { X, RotateCcw, Check, RefreshCw } from 'lucide-react';
import { api } from '../api.js';
import { useApi, Ring, Confetti, TONES, buzz, ErrorState, Skeleton, SparkIcon } from '../ui.jsx';

const TINT = { blue: ['var(--blue-50)', 'var(--blue-ink)'], pink: ['var(--pink-50)', 'var(--pink-ink)'], lav: ['var(--lav-50)', 'var(--lav-ink)'] };

function Card({ card, flipped, onFlip, onSwipe, dir }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const knowOpacity = useTransform(x, [30, 120], [0, 1]);
  const againOpacity = useTransform(x, [-120, -30], [1, 0]);
  const [bg, ink] = TINT[TONES[card.i % 3]];
  return (
    <motion.div className="fc" style={{ x, rotate }} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.85}
      onDragEnd={(_, info) => { if (info.offset.x > 110) onSwipe(1); else if (info.offset.x < -110) onSwipe(-1); }}
      initial={{ scale: 0.92, y: 18, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
      custom={dir} variants={{ gone: (d) => ({ x: d * 460, rotate: d * 16, opacity: 0, transition: { duration: 0.35 } }) }} exit="gone"
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
      <motion.span className="swipe-hint" style={{ left: 18, opacity: knowOpacity, background: '#C77BB5', color: '#fff' }}>GOT IT</motion.span>
      <motion.span className="swipe-hint" style={{ right: 18, opacity: againOpacity, background: 'var(--text)', color: '#fff' }}>AGAIN</motion.span>
      <div className={`fc-inner${flipped ? ' flipped' : ''}`} onClick={onFlip} role="button" tabIndex={0} aria-label={`Flashcard ${card.title}. ${flipped ? 'Showing answer' : 'Tap to flip'}`}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onFlip(); } }}>
        <div className="face">
          <div className="strip" />
          <div className="body">
            <span className="chip sm mono" style={{ alignSelf: 'flex-start', background: bg, color: ink, height: 28, letterSpacing: '0.12em', fontSize: 11 }}>CARD {card.i + 1}</span>
            <div style={{ fontSize: 36, lineHeight: 1.04, fontWeight: 800, letterSpacing: '-0.04em' }}>{card.title}</div>
            <div style={{ fontSize: 18, lineHeight: 1.4, color: '#344054' }}>{card.q}</div>
            <div className="mono" style={{ marginTop: 4, padding: 16, borderRadius: 18, background: bg, color: ink, fontWeight: 700, fontSize: 16, textAlign: 'center', letterSpacing: '0.04em' }}>{card.visual}</div>
            <span className="grow" />
            <div className="row tiny muted" style={{ justifyContent: 'space-between' }}>
              <span className="row gap-6"><RefreshCw size={14} /> Tap to flip</span><span>Reel at {card.at}</span>
            </div>
          </div>
        </div>
        <div className="face back">
          <div className="strip" />
          <div className="body">
            <span className="chip sm" style={{ alignSelf: 'flex-start', background: bg, color: ink, height: 28 }}>USE IT WHEN</span>
            <div style={{ fontSize: 19, lineHeight: 1.42, fontWeight: 700 }}>{card.when}</div>
            <div className="stack gap-8">
              <span className="eyebrow">Try it on</span>
              {card.examples.map((ex) => <div key={ex} className="row gap-10" style={{ fontSize: 15, color: '#1D2939' }}><span style={{ width: 6, height: 6, borderRadius: 3, background: ink, flexShrink: 0 }} />{ex}</div>)}
            </div>
            <span className="grow" />
            <div className="code">{card.template}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Flashcards() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: e, error, reload, setData } = useApi(() => api.entry(id), [id]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dir, setDir] = useState(1);
  const [results, setResults] = useState({});

  useEffect(() => {
    const onKey = (ev) => {
      if (!e || idx >= e.cards.length) return;
      if (ev.key === 'ArrowRight') advance(1);
      if (ev.key === 'ArrowLeft') advance(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!e) return <div style={{ padding: 24 }}><Skeleton h={460} r={30} /></div>;

  const total = e.cards.length;
  const done = idx >= total;
  const known = Object.values(results).filter(Boolean).length;

  function advance(d) {
    if (done) return;
    const card = e.cards[idx];
    setDir(d);
    setResults((r) => ({ ...r, [card.i]: d > 0 }));
    setFlipped(false);
    buzz(d > 0 ? 14 : 6);
    api.markCard(id, card.i, d > 0).then(setData).catch(() => {});
    setIdx((i) => i + 1);
  }

  return (
    <div className="stack" style={{ flex: 1, background: '#F4F6FB', minHeight: '100%' }}>
      <header className="row" style={{ height: 56, padding: '0 8px', flexShrink: 0 }}>
        <button className="icon-btn" aria-label="Close flashcards" onClick={() => nav(`/notebook/${id}`)}><X size={22} strokeWidth={2.2} /></button>
        <div className="stack grow" style={{ alignItems: 'center' }}>
          <b style={{ fontSize: 15 }}>Flashcards</b>
          <span className="tiny muted clamp-1">{e.reel.title}</span>
        </div>
        <span className="chip sm tone-white" style={{ height: 30, minWidth: 44, justifyContent: 'center', fontSize: 13, boxShadow: '0 2px 8px rgba(15,23,42,.06)', marginRight: 6 }}>{Math.min(idx + 1, total)}/{total}</span>
      </header>
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: `repeat(${total}, 1fr)`, gap: 6 }}>
        {e.cards.map((c, i) => (
          <span key={c.i} style={{ height: 5, borderRadius: 3, background: i < idx ? (results[c.i] ? '#C77BB5' : '#98A2B3') : i === idx ? 'var(--primary)' : '#DDE1EA', transition: 'background .3s' }} />
        ))}
      </div>

      {!done ? (
        <>
          <div className="deck">
            <span className="ghost" style={{ inset: '-8px 18px 26px', background: '#E6E9F5' }} />
            <span className="ghost" style={{ inset: '-2px 9px 14px', background: '#EEF0F8', border: '1px solid #E4E7EC' }} />
            <AnimatePresence custom={dir} initial={false}>
              <Card key={e.cards[idx].i} card={e.cards[idx]} flipped={flipped} dir={dir} onFlip={() => setFlipped((f) => !f)} onSwipe={advance} />
            </AnimatePresence>
          </div>
          <div className="row tiny muted" style={{ justifyContent: 'center', gap: 14, height: 40 }}>
            <span>← swipe: again</span><span style={{ width: 4, height: 4, borderRadius: 2, background: '#98A2B3' }} /><span>swipe: got it →</span>
          </div>
          <div style={{ padding: '6px 20px 22px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <button className="btn btn-outline" onClick={() => advance(-1)}><RotateCcw size={18} /> Again</button>
            <button className="btn btn-primary" onClick={() => advance(1)}><Check size={18} strokeWidth={2.8} /> Got it</button>
          </div>
        </>
      ) : (
        <motion.div className="stack gap-20" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, textAlign: 'center' }} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <Confetti fire={known} />
          <Ring size={150} stroke={14} pct={(known / total) * 100} track="#E4E7EC">
            <b style={{ fontSize: 36, letterSpacing: '-0.04em' }}>{known}/{total}</b>
            <span className="tiny muted">cards known</span>
          </Ring>
          <div className="stack gap-6">
            <h1 className="title-lg">{known === total ? 'Every card. Nailed it.' : 'Nice round.'}</h1>
            <span className="muted">{known === total ? 'Your plan moves forward. Spaced review is scheduled.' : `${total - known} card${total - known > 1 ? 's' : ''} will come back in your next review.`}</span>
          </div>
          <div className="stack gap-10" style={{ width: '100%' }}>
            <button className="btn btn-primary btn-block" onClick={() => nav(`/notebook/${id}/begin`)}><SparkIcon size={18} color="#fff" /> Plan a practice session</button>
            <button className="btn btn-outline btn-block" onClick={() => { setIdx(0); setResults({}); setFlipped(false); }}><RotateCcw size={18} /> Go again</button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
