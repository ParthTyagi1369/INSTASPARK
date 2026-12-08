import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search as SearchIcon, X } from 'lucide-react';
import { api } from '../api.js';
import { CoverArt } from '../scenes.jsx';
import { SparkIcon, TOPIC_TONE, useApi, compact } from '../ui.jsx';

export default function Search() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const { data: reels } = useApi(() => api.feed(), []);
  const ql = q.trim().toLowerCase();
  const results = (reels || []).filter((r) => !ql || [r.title, r.creator, r.topic, r.caption, ...r.tags].join(' ').toLowerCase().includes(ql));

  return (
    <div className="stack gap-14" style={{ padding: '14px 16px 24px' }}>
      <h1 className="title-xl">Search</h1>
      <label className="row gap-8" style={{ height: 46, borderRadius: 14, background: 'var(--surface-2)', padding: '0 12px' }}>
        <SearchIcon size={18} color="#475467" />
        <span className="sr-only">Search reels</span>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reels, creators, topics" style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 15 }} />
        {q && <button className="icon-btn" style={{ width: 30, height: 30 }} aria-label="Clear" onClick={() => setQ('')}><X size={16} /></button>}
      </label>
      <div className="row gap-8" style={{ flexWrap: 'wrap' }}>
        {['DSA', 'Design', 'Career', 'Fitness'].map((t) => <button key={t} className={`chip tone-${TOPIC_TONE[t]}`} style={{ border: 0 }} onClick={() => setQ(t)}>{t}</button>)}
      </div>
      <div className="stack gap-10">
        {results.map((r, i) => (
          <motion.button key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card row gap-12" style={{ padding: 10, textAlign: 'left', boxShadow: 'none' }} onClick={() => nav(`/?reel=${r.id}`)}>
            <span style={{ width: 64, height: 64, borderRadius: 14, overflow: 'hidden', flexShrink: 0 }}><span style={{ display: 'block', transform: 'scale(.6)', transformOrigin: 'top left', width: 107 }}><CoverArt scene={r.scene} /></span></span>
            <span className="stack grow" style={{ gap: 3 }}>
              <b className="small">{r.title}</b>
              <span className="tiny muted">@{r.creator} · {r.topic}</span>
              <span className="row gap-4 tiny" style={{ color: 'var(--blue-ink)', fontWeight: 700 }}><SparkIcon size={12} /> {compact(r.sparks)} Sparks{r.sparkedEntryId ? ' · in your Notebook' : ''}</span>
            </span>
          </motion.button>
        ))}
        {reels && results.length === 0 && <span className="small muted" style={{ textAlign: 'center', padding: 20 }}>No reels match “{q}”.</span>}
      </div>
    </div>
  );
}
