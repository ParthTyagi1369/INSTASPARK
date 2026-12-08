import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, FileDown, Check, Play, Sprout, ChevronRight, Lock, Layers } from 'lucide-react';
import { api } from '../api.js';
import { CoverArt } from '../scenes.jsx';
import { MODES, TONES, TOPIC_TONE, Ring, Segmented, useApi, fmtTime, dueLabel, ago, Skeleton, ErrorState, SparkIcon } from '../ui.jsx';

export default function Entry() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: e, error, reload } = useApi(() => api.entry(id), [id]);
  const [tab, setTab] = useState('plan');

  if (error) return (
    <div className="stack gap-12" style={{ padding: 32, alignItems: 'center', textAlign: 'center', marginTop: 80 }}>
      <SparkIcon size={40} />
      <b>This Spark isn't in your Notebook</b>
      <span className="small muted">It may have been buried.</span>
      <button className="btn btn-primary btn-sm" onClick={() => nav('/notebook')}>Open Notebook</button>
    </div>
  );
  if (!e) return <div className="stack gap-12" style={{ padding: 16 }}><Skeleton h={150} r={20} /><Skeleton h={30} w="70%" /><Skeleton h={70} /><Skeleton h={240} /></div>;

  const m = MODES[e.mode];

  return (
    <>
      <div style={{ position: 'relative' }}>
        <CoverArt scene={e.reel.scene} size="lg" />
        <button className="icon-btn float" aria-label="Back to Notebook" onClick={() => nav('/notebook')} style={{ position: 'absolute', left: 12, top: 10 }}><ChevronLeft size={22} strokeWidth={2.4} /></button>
        <button className="icon-btn float" aria-label="Export" onClick={() => nav(`/notebook/${id}/export`)} style={{ position: 'absolute', right: 12, top: 10 }}><FileDown size={19} /></button>
      </div>

      <div className="stack gap-16" style={{ padding: '16px 20px 130px' }}>
        <div className="stack gap-6">
          <div className="row gap-6">
            <span className={`chip sm tone-${TOPIC_TONE[e.reel.topic]}`}>{e.reel.topic}</span>
            <span className={`chip sm tone-${m.tone}`}><m.Icon size={12} /> {m.label}</span>
          </div>
          <h1 className="title-lg">{e.reel.title}</h1>
          <span className="small muted">Sparked from @{e.reel.creator} · {ago(e.createdAt, ' ago')}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <div className="row gap-8" style={{ padding: 10, borderRadius: 16, background: 'var(--surface)' }}>
            <Ring size={38} stroke={7} pct={e.stats.pct} />
            <span className="stack"><b style={{ fontSize: 15 }}>{e.stats.stepsDone}/{e.stats.stepsTotal}</b><span className="tiny muted">steps</span></span>
          </div>
          <div className="stack" style={{ padding: '10px 12px', borderRadius: 16, background: 'var(--surface)', justifyContent: 'center' }}><b style={{ fontSize: 15 }}>{e.stats.streak} day{e.stats.streak === 1 ? '' : 's'}</b><span className="tiny muted">streak</span></div>
          <button className="stack" onClick={() => nav(`/notebook/${id}/begin`)} style={{ padding: '10px 12px', borderRadius: 16, background: 'var(--surface)', justifyContent: 'center', border: 0, textAlign: 'left' }}>
            <b style={{ fontSize: 15 }}>{fmtTime(e.schedule.time)}</b><span className="tiny muted">{e.schedule.reminder ? 'daily' : 'no reminder'} · {e.schedule.minutes}m</span>
          </button>
        </div>

        <Segmented label="Spark sections" value={tab} onChange={setTab} options={[
          { value: 'summary', label: 'Summary' }, { value: 'cards', label: 'Cards' }, { value: 'plan', label: 'Plan' }, { value: 'community', label: 'Community' }
        ]} />

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            {tab === 'summary' && (
              <div className="stack gap-14">
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: '#344054' }}>{e.summary}</p>
                <div className="row gap-8" style={{ flexWrap: 'wrap' }}>{e.keyIdeas.map((k, i) => <span key={k} className={`chip tone-${TONES[i % 3]}`}>{k}</span>)}</div>
                <button className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => nav(`/notebook/${id}/export`)}><FileDown size={16} /> Export as a doc</button>
              </div>
            )}

            {tab === 'cards' && (
              <div className="stack gap-8">
                {e.cards.map((c) => {
                  const known = e.progress.known.includes(c.i);
                  return (
                    <div key={c.i} className="row gap-12" style={{ padding: '12px 14px', borderRadius: 16, border: '1px solid var(--line)' }}>
                      <span className={`ico-square tone-${TONES[c.i % 3]} mono`} style={{ width: 34, height: 34, borderRadius: 10, fontSize: 12, fontWeight: 700 }}>{c.i + 1}</span>
                      <span className="stack grow" style={{ gap: 1 }}><b className="small">{c.title}</b><span className="tiny muted clamp-1">{c.when}</span></span>
                      {known ? <span className="chip sm tone-pink"><Check size={11} strokeWidth={3} /> Known</span> : <span className="chip sm" style={{ background: 'var(--surface-2)', color: 'var(--text-2)' }}>New</span>}
                    </div>
                  );
                })}
                <button className="btn btn-outline btn-block" onClick={() => nav(`/notebook/${id}/cards`)}><Layers size={18} /> Practise the cards</button>
              </div>
            )}

            {tab === 'plan' && (
              <div className="timeline">
                {e.plan.map((p) => {
                  const now = e.next && e.next.id === p.id;
                  return (
                    <div key={p.id} className={`tl-item${now ? ' current' : ''}`}>
                      <span className={`tl-dot${p.done ? ' done' : now ? ' now' : ''}`}>{p.done && <Check size={13} strokeWidth={3.4} />}</span>
                      <span className="stack grow" style={{ gap: 1 }}>
                        <b style={{ fontSize: now ? 15 : 14, color: p.done ? 'var(--text-2)' : 'var(--text)', textDecoration: p.done ? 'line-through' : 'none' }}>{p.label}</b>
                        <span className="tiny" style={{ color: now ? 'var(--blue-ink)' : 'var(--text-2)', fontWeight: now ? 700 : 500 }}>{p.done ? 'Done' : `${dueLabel(p.due)}${now ? ` · ${fmtTime(e.schedule.time)} · ${e.schedule.minutes} min` : ''}`} · {p.detail}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'community' && (
              e.community.open ? (
                <button className="card row gap-12" onClick={() => nav(`/reel/${e.reelId}/sparked`)} style={{ padding: 16, width: '100%', textAlign: 'left', boxShadow: 'none' }}>
                  <span className="row">{['blue', 'pink', 'lav'].map((t, i) => <span key={t} className={`tone-${t}`} style={{ width: 30, height: 30, borderRadius: 15, border: '2px solid #fff', marginLeft: i ? -10 : 0 }} />)}</span>
                  <span className="stack grow" style={{ gap: 2 }}>
                    <b style={{ fontSize: 15 }}>{e.sparkCount.toLocaleString('en-IN')} people Sparked this</b>
                    <span className="small muted">{e.community.members.toLocaleString('en-IN')} in the community · join anonymously</span>
                  </span>
                  <ChevronRight size={18} color="#98A2B3" />
                </button>
              ) : (
                <div className="stack gap-8" style={{ padding: 18, borderRadius: 20, background: 'var(--surface)', alignItems: 'center', textAlign: 'center' }}>
                  <Lock size={22} color="#475467" />
                  <b>{e.sparkCount.toLocaleString('en-IN')} people Sparked this</b>
                  <span className="small muted">The creator hasn't opened a community yet. You'll see it here when they do.</span>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', padding: '12px 20px 20px', background: 'rgba(255,255,255,.94)', backdropFilter: 'blur(14px)', borderTop: '1px solid #EEF1F6', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
        <button className="btn btn-outline" onClick={() => nav(`/notebook/${id}/bury`)}><Sprout size={18} /> Bury</button>
        <button className="btn btn-primary" onClick={() => nav(`/notebook/${id}/begin`)} disabled={!e.next && false}>
          <Play size={15} fill="#fff" /> {e.next ? 'Begin next step' : 'Review again'}
        </button>
      </div>
    </>
  );
}
