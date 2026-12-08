// Animated "reel" scenes. The MVP has no video files, so every reel is a
// small live animation that teaches the same idea the reel talks about.
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail } from 'lucide-react';

function useTick(ms, playing, max) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((x) => (max ? (x + 1) % max : x + 1)), ms);
    return () => clearInterval(id);
  }, [ms, playing, max]);
  return t;
}

const Deco = () => (
  <>
    <span className="deco" style={{ width: 220, height: 220, right: -60, top: -60 }} />
    <span className="deco pink" style={{ width: 140, height: 140, right: -20, top: -20 }} />
  </>
);

/* Sliding window: the window really slides and the sum updates */
const ARR = [2, 1, 5, 1, 3, 2, 4];
const K = 3;
function WindowScene({ playing }) {
  const pos = useTick(1100, playing, ARR.length - K + 1);
  const sum = ARR.slice(pos, pos + K).reduce((a, b) => a + b, 0);
  const best = Math.max(...ARR.slice(0, ARR.length - K + 1).map((_, i) => ARR.slice(i, i + K).reduce((a, b) => a + b, 0)).slice(0, pos + 1));
  return (
    <div className="scene">
      <Deco />
      <div className="scene-body">
        <span className="scene-tag">PATTERN 1 / 5</span>
        <div className="scene-title">Sliding<br />Window</div>
        <div className="scene-sub">Stop recomputing every subarray. Slide the range instead.</div>
        <div className="cells">
          {ARR.map((v, i) => <span key={i} className={`cell${i >= pos && i < pos + K ? ' in' : ''}`}>{v}</span>)}
          <motion.span className="win-frame" animate={{ x: pos * 42 - 4 }} style={{ width: K * 42 + 2 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} />
        </div>
        <div className="mono tiny" style={{ color: '#475467', display: 'flex', gap: 14 }}>
          <span>k = 3</span><span>sum = <b style={{ color: '#3A5A8C' }}>{sum}</b></span><span>best = <b style={{ color: '#8A3D7A' }}>{best}</b></span>
        </div>
      </div>
    </div>
  );
}

/* Kerning: the AV pair tightens, tracking breathes */
function KerningScene({ playing }) {
  const t = useTick(1600, playing, 2);
  const tight = t === 1;
  return (
    <div className="scene" style={{ background: 'linear-gradient(150deg, #F1EDF8 0%, #EAF0F9 60%, #F8EAF5 100%)' }}>
      <Deco />
      <div className="scene-body">
        <span className="scene-tag" style={{ color: '#5B4A85' }}>TYPE · 30 SEC</span>
        <div className="scene-title">Kerning,<br />fixed.</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginTop: 4 }}>
          <motion.div animate={{ letterSpacing: tight ? '-0.09em' : '0.12em' }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ fontFamily: 'Georgia, serif', fontSize: 92, lineHeight: 1, color: '#0F172A' }}>AV</motion.div>
          <div className="stack gap-4" style={{ paddingBottom: 12 }}>
            <span className="chip sm" style={{ background: tight ? '#3A5A8C' : '#fff', color: tight ? '#fff' : '#5B4A85', transition: 'all .4s' }}>kern {tight ? '−90' : '+120'}</span>
            <span className="tiny muted">{tight ? 'optical, balanced' : 'metric, gappy'}</span>
          </div>
        </div>
        <motion.div animate={{ letterSpacing: tight ? '0.04em' : '0.32em' }} transition={{ duration: 0.9 }} className="mono" style={{ fontSize: 14, fontWeight: 700, color: '#5B4A85' }}>TRACKING</motion.div>
      </div>
    </div>
  );
}

/* Cold email: the email types itself */
const EMAIL = [
  { k: 'Subject', v: 'Re: your RAG demo, a small idea' },
  { k: '', v: 'Loved how your demo handled long PDFs.' },
  { k: '', v: 'I built a tiny re-ranker for it: github.com/you/rerank' },
  { k: '', v: 'Open to a 15-min call next week?' }
];
function TypingScene({ playing }) {
  const total = EMAIL.reduce((a, l) => a + l.v.length, 0) + 30;
  const n = useTick(55, playing, total);
  let left = n;
  return (
    <div className="scene" style={{ background: 'linear-gradient(150deg, #F8EAF5 0%, #F2EEF8 55%, #EAF0F9 100%)' }}>
      <Deco />
      <div className="scene-body">
        <span className="scene-tag" style={{ color: '#8A3D7A' }}>9 REPLIES / 40 EMAILS</span>
        <div className="scene-title" style={{ fontSize: 38 }}>Cold emails<br />that get replies</div>
        <div style={{ background: '#fff', borderRadius: 18, padding: 14, boxShadow: '0 10px 24px rgba(15,23,42,.08)', display: 'flex', flexDirection: 'column', gap: 8, minHeight: 150 }}>
          <div className="row gap-8 tiny muted"><Mail size={14} /> to: founder@startup.dev</div>
          {EMAIL.map((l, i) => {
            const shown = l.v.slice(0, Math.max(0, left));
            const typing = left > 0 && left < l.v.length;
            left -= l.v.length;
            return (
              <div key={i} style={{ fontSize: i === 0 ? 14 : 13, fontWeight: i === 0 ? 800 : 500, color: i === 0 ? '#0F172A' : '#344054', minHeight: 18 }}>
                {l.k && <span className="muted" style={{ fontWeight: 600 }}>{l.k}: </span>}{shown}{typing && <span style={{ borderRight: '2px solid #8A3D7A', marginLeft: 1 }} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* Mobility: breathe in, breathe out, move through the five */
const MOVES = ['Cat-Cow · 8 reps', '90/90 Hip Switch · 10', "World's Greatest · 5/side", 'Thoracic Rotation · 8/side', 'Deep Squat Hold · 60s'];
function BreatheScene({ playing }) {
  const t = useTick(4000, playing, MOVES.length * 2);
  const inhale = t % 2 === 0;
  const move = Math.floor(t / 2);
  return (
    <div className="scene" style={{ background: 'linear-gradient(150deg, #EAF0F9 0%, #EEF3FA 50%, #F8EAF5 100%)' }}>
      <Deco />
      <div className="scene-body">
        <span className="scene-tag">10 MIN · MORNINGS</span>
        <div className="scene-title" style={{ fontSize: 40 }}>Undo the<br />desk.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 6 }}>
          <div style={{ width: 120, height: 120, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.span animate={{ scale: inhale ? 1 : 0.62 }} transition={{ duration: 3.8, ease: 'easeInOut' }}
              style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'linear-gradient(135deg,#B5CAE6,#E6B5DC)', opacity: 0.85 }} />
            <span style={{ position: 'relative', fontWeight: 800, fontSize: 14, color: '#23324D' }}>{inhale ? 'breathe in' : 'breathe out'}</span>
          </div>
          <div className="stack gap-6" style={{ minWidth: 0 }}>
            <span className="tiny muted">Move {move + 1} of 5</span>
            <AnimatePresence mode="wait">
              <motion.b key={move} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={{ fontSize: 16 }}>{MOVES[move]}</motion.b>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

const SCENES = { window: WindowScene, kerning: KerningScene, typing: TypingScene, breathe: BreatheScene };
export function ReelScene({ scene, playing = true }) {
  const S = SCENES[scene] || WindowScene;
  return <S playing={playing} />;
}

/* Small static cover art for Notebook tiles and lists */
export function CoverArt({ scene, size = 'md' }) {
  const big = size === 'lg';
  if (scene === 'window') {
    return (
      <div className="cover" style={{ background: 'var(--grad-wash)', height: big ? 150 : undefined }}>
        <div className="row gap-4">
          {[0, 1, 1, 1, 0].map((on, i) => <span key={i} style={{ width: big ? 28 : 22, height: big ? 32 : 26, borderRadius: 7, background: on ? '#3A5A8C' : '#fff', border: on ? 0 : '1px solid #C9D7EC' }} />)}
        </div>
      </div>
    );
  }
  if (scene === 'kerning') return <div className="cover" style={{ background: 'linear-gradient(150deg,#F1EDF8,#EAF0F9)', height: big ? 150 : undefined, fontFamily: 'Georgia, serif', fontSize: big ? 64 : 46, letterSpacing: '-0.08em', color: '#5B4A85' }}>AV</div>;
  if (scene === 'typing') return <div className="cover" style={{ background: 'linear-gradient(150deg,#F8EAF5,#F4EEF8)', height: big ? 150 : undefined, color: '#8A3D7A' }}><Mail size={big ? 56 : 44} strokeWidth={1.5} /></div>;
  return (
    <div className="cover" style={{ background: 'linear-gradient(150deg,#EAF0F9,#F8EAF5)', height: big ? 150 : undefined }}>
      <span style={{ width: big ? 70 : 54, height: big ? 70 : 54, borderRadius: '50%', background: 'var(--grad)' }} />
    </div>
  );
}
