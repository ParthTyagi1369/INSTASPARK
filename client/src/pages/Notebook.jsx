import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Play, Users } from 'lucide-react';
import { api } from '../api.js';
import { CoverArt } from '../scenes.jsx';
import { MODES, Ring, SparkIcon, useApi, fmtTime, dueLabel, Skeleton, ErrorState, stagger, rise } from '../ui.jsx';
import { Plant } from './Bury.jsx';

export default function Notebook() {
  const nav = useNavigate();
  const { data: list, error, reload } = useApi(() => api.notebook(), []);
  const [topic, setTopic] = useState('All');
  const topics = useMemo(() => ['All', ...new Set((list || []).map((e) => e.reel.topic))], [list]);
  const shown = (list || []).filter((e) => topic === 'All' || e.reel.topic === topic);
  const upNext = (list || []).filter((e) => e.next).sort((a, b) => a.next.due - b.next.due)[0];

  return (
    <>
      <header className="row" style={{ padding: '12px 8px 0 20px', justifyContent: 'space-between', flexShrink: 0 }}>
        <div className="stack" style={{ gap: 1 }}>
          <h1 className="title-xl">Notebook</h1>
          <span className="small muted">{list ? `${list.length} Spark${list.length === 1 ? '' : 's'} in progress` : 'Loading…'}</span>
        </div>
        <button className="icon-btn" aria-label="Search" onClick={() => nav('/search')}><Search size={23} /></button>
      </header>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!list && !error && <div className="stack gap-12" style={{ padding: 16 }}><Skeleton h={100} r={24} /><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}><Skeleton h={200} r={22} /><Skeleton h={200} r={22} /></div></div>}

      {list && list.length === 0 && (
        <motion.div className="stack gap-14" style={{ alignItems: 'center', textAlign: 'center', padding: '50px 32px' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ width: 170, height: 170, borderRadius: 85, background: 'var(--grad-wash)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <SparkIcon size={64} />
          </div>
          <h2 className="title-lg">Nothing Sparked yet</h2>
          <p className="muted" style={{ margin: 0 }}>Find a reel worth doing, tap Spark, and it lands here with a plan.</p>
          <button className="btn btn-primary" onClick={() => nav('/')}>Find a reel</button>
        </motion.div>
      )}

      {list && list.length > 0 && (
        <motion.div className="stack gap-16" style={{ padding: '14px 16px 24px' }} variants={stagger} initial="hidden" animate="show">
          {upNext && (
            <motion.div variants={rise} className="hero-deep">
              <span className="deco" style={{ width: 150, height: 150, right: -30, top: -50 }} />
              <Ring size={60} stroke={6} pct={upNext.stats.pct} track="rgba(255,255,255,.22)" light>
                <b style={{ fontSize: 13 }}>{upNext.stats.stepsDone}/{upNext.stats.stepsTotal}</b>
              </Ring>
              <div className="stack grow" style={{ gap: 3 }}>
                <span className="tiny" style={{ fontWeight: 800, letterSpacing: '0.1em', color: '#F3DDEE' }}>UP NEXT · {dueLabel(upNext.next.due).toUpperCase()}, {fmtTime(upNext.schedule.time)}</span>
                <b style={{ fontSize: 16 }} className="clamp-1">{upNext.reel.title}</b>
                <span className="small clamp-1" style={{ color: '#F1F5FB' }}>{upNext.schedule.minutes} min · {upNext.next.label}</span>
              </div>
              <button className="btn btn-white" onClick={() => nav(`/notebook/${upNext.id}/begin`)} style={{ position: 'relative' }}><Play size={12} fill="currentColor" /> Begin</button>
            </motion.div>
          )}

          <motion.div variants={rise} className="row gap-8" style={{ overflowX: 'auto', scrollbarWidth: 'none' }}>
            {topics.map((t) => (
              <button key={t} className={`chip filter${topic === t ? ' on' : ''}`} onClick={() => setTopic(t)}>
                {t}{t !== 'All' && ` · ${(list || []).filter((e) => e.reel.topic === t).length}`}
              </button>
            ))}
          </motion.div>

          <motion.div layout style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <AnimatePresence>
              {shown.map((e) => {
                const m = MODES[e.mode];
                return (
                  <motion.button layout key={e.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="tile" onClick={() => nav(`/notebook/${e.id}`)} whileTap={{ scale: 0.97 }} exit={{ opacity: 0, scale: 0.9 }}>
                    <span style={{ position: 'relative', display: 'block' }}>
                      <CoverArt scene={e.reel.scene} />
                      <span className={`chip sm tone-white`} style={{ position: 'absolute', left: 10, top: 10, color: `var(--${m.tone}-ink)` }}>{m.short}</span>
                      {e.community.open && <span className="chip sm tone-white" style={{ position: 'absolute', right: 10, top: 10 }}><Users size={11} /> {e.community.members >= 1000 ? `${(e.community.members / 1000).toFixed(1)}K` : e.community.members}</span>}
                    </span>
                    <span className="stack gap-6" style={{ padding: 12 }}>
                      <b style={{ fontSize: 14, lineHeight: 1.25, minHeight: 35 }}>{e.reel.title}</b>
                      <span className="tiny muted">{e.stats.stepsDone}/{e.stats.stepsTotal} steps{e.stats.streak ? ` · ${e.stats.streak}-day streak` : ''}</span>
                      <span className="progress"><i style={{ width: `${Math.max(e.stats.pct, 3)}%` }} /></span>
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>

          <motion.div variants={rise} className="row gap-12" style={{ padding: 14, borderRadius: 20, background: 'var(--surface)' }}>
            <span style={{ width: 54, height: 54, flexShrink: 0, display: 'flex' }}><span style={{ transform: 'scale(.27)', transformOrigin: 'top left', width: 200, height: 200 }}><Plant /></span></span>
            <span className="small muted">Not feeling one anymore? Open it and tap <b style={{ color: 'var(--text)' }}>Bury</b>. Your Notebook stays a library, not a pile.</span>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
