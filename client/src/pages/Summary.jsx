import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Timer, FileDown, Map, ChevronRight, Check, Share2 } from 'lucide-react';
import { api } from '../api.js';
import { SparkIcon, TopBar, MODES, TONES, useApi, Confetti, stagger, rise, fmtTime, dueLabel, Skeleton, ErrorState, useToast } from '../ui.jsx';

const STEPS = ['Watching the reel', 'Pulling out the key ideas', 'Shaping your path'];

function Generating({ onDone }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => s + 1), 520);
    return () => clearInterval(id);
  }, []);
  const done = useRef(false);
  useEffect(() => { if (step > STEPS.length && !done.current) { done.current = true; onDone(); } }, [step, onDone]);
  return (
    <motion.div className="stack" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28, padding: 32 }} exit={{ opacity: 0, scale: 0.98 }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} style={{ width: 120, height: 120, borderRadius: '50%', background: 'conic-gradient(from 0deg, #B5CAE6, #E6B5DC, #D9CDEE, #B5CAE6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.span animate={{ rotate: -360, scale: [1, 1.12, 1] }} transition={{ rotate: { duration: 6, repeat: Infinity, ease: 'linear' }, scale: { duration: 1.2, repeat: Infinity } }} style={{ width: 96, height: 96, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <SparkIcon size={44} />
        </motion.span>
      </motion.div>
      <div className="stack gap-4" style={{ alignItems: 'center' }}>
        <span className="eyebrow" style={{ color: 'var(--blue-ink)' }}>Spark AI · runs on-device</span>
        <b style={{ fontSize: 20 }}>Building your plan…</b>
      </div>
      <div className="stack gap-10" style={{ width: 240 }}>
        {STEPS.map((s, i) => (
          <motion.div key={s} className="row gap-10" initial={{ opacity: 0.35 }} animate={{ opacity: step >= i ? 1 : 0.35 }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', background: step > i ? 'var(--primary)' : 'var(--surface-2)', color: '#fff', transition: 'background .3s' }}>
              {step > i ? <Check size={12} strokeWidth={4} /> : step === i ? <span className="spin" style={{ width: 10, height: 10, borderRadius: 5, border: '2px solid #7B98C9', borderTopColor: 'transparent' }} /> : null}
            </span>
            <span className="small" style={{ fontWeight: 600 }}>{s}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default function Summary() {
  const { id } = useParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const toast = useToast();
  const { data: e, error, reload } = useApi(() => api.entry(id), [id]);
  const [generating, setGenerating] = useState(!!state?.fresh);
  const [party, setParty] = useState(0);

  const finish = () => {
    setGenerating(false);
    setParty((p) => p + 1);
    toast('Sparked! It’s in your Notebook.');
  };

  if (error) return <><TopBar title="Sparked" back="/" /><ErrorState error={error} onRetry={reload} /></>;

  const m = e ? MODES[e.mode] : null;
  const tools = e ? e.tools.map((t) => ({
    cards: { Icon: Layers, tone: 'blue', title: `${e.cards.length} flashcards`, sub: 'When to use each, plus a cheat line', to: `/notebook/${id}/cards` },
    slot: { Icon: Timer, tone: 'pink', title: `${e.schedule.minutes}-min ${e.mode === 'try' ? 'practice' : 'study'} slot`, sub: `${dueLabel(e.next?.due || Date.now())}, ${fmtTime(e.schedule.time)}`, to: `/notebook/${id}/begin`, badge: 'TONIGHT' },
    export: { Icon: FileDown, tone: 'lav', title: 'Export as a doc', sub: 'Summary, cards and plan as PDF or Markdown', to: `/notebook/${id}/export` },
    roadmap: { Icon: Map, tone: 'blue', title: `${e.plan.length}-step roadmap`, sub: e.plan.map((p) => p.label.split(' ')[0]).join(' → '), to: `/notebook/${id}` }
  }[t])) : [];

  return (
    <>
      <TopBar title={<span className="row gap-6" style={{ justifyContent: 'center' }}><SparkIcon size={18} /> Sparked</span>} back="/" line
        right={<button className="icon-btn" aria-label="Export" onClick={() => nav(`/notebook/${id}/export`)}><Share2 size={21} /></button>} />
      <AnimatePresence mode="wait">
        {(generating || !e) ? (
          e ? <Generating key="gen" onDone={finish} /> : (
            <div key="sk" className="stack gap-12" style={{ padding: 16 }}><Skeleton h={190} r={24} /><Skeleton h={80} /><Skeleton h={220} r={22} /></div>
          )
        ) : (
          <motion.div key="content" className="stack gap-16" style={{ padding: '16px 16px 150px', background: 'var(--surface)', flex: 1 }} variants={stagger} initial="hidden" animate="show">
            <motion.section variants={rise} style={{ borderRadius: 24, padding: 18, background: 'var(--grad-wash)', position: 'relative', overflow: 'hidden' }} className="stack gap-12">
              <span aria-hidden="true" style={{ position: 'absolute', right: -40, top: -40, width: 140, height: 140, borderRadius: 70, border: '1.5px dashed #B5CAE6' }} />
              <div className="row gap-6">
                <span className="chip sm" style={{ background: 'var(--primary)', color: '#fff', height: 26, fontSize: 12 }}><m.Icon size={13} /> {m.label}</span>
                <span className="chip sm tone-white" style={{ height: 26, fontSize: 12 }}>From a 0:{String(e.reel.duration).padStart(2, '0')} reel · @{e.reel.creator}</span>
              </div>
              <h1 className="title-lg">{e.reel.title}</h1>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: '#344054' }}>{e.summary}</p>
              <span className="row gap-6 tiny" style={{ color: 'var(--blue-ink)', fontWeight: 700 }}><SparkIcon size={13} /> Summarised by Spark AI, offline</span>
            </motion.section>

            <motion.section variants={rise} className="stack gap-10">
              <span className="eyebrow">Key ideas</span>
              <div className="row gap-8" style={{ flexWrap: 'wrap' }}>
                {e.keyIdeas.map((k, i) => <span key={k} className={`chip tone-${TONES[i % 3]}`}>{k}</span>)}
              </div>
            </motion.section>

            <motion.section variants={rise} className="stack gap-10">
              <span className="eyebrow">Your path · {m.label}</span>
              <div className="card" style={{ overflow: 'hidden' }}>
                {tools.map((t) => (
                  <button key={t.title} className="list-row" onClick={() => nav(t.to)}>
                    <span className={`ico-square tone-${t.tone}`}><t.Icon size={22} strokeWidth={1.9} /></span>
                    <span className="stack grow" style={{ gap: 2 }}>
                      <b style={{ fontSize: 15 }}>{t.title}</b>
                      <span className="small muted clamp-1">{t.sub}</span>
                    </span>
                    {t.badge ? <span className="chip sm tone-pink">{t.badge}</span> : <ChevronRight size={18} color="#98A2B3" />}
                  </button>
                ))}
              </div>
            </motion.section>

            <motion.section variants={rise} className="stack gap-10">
              <span className="eyebrow">Coming up</span>
              <div className="stack gap-8">
                {e.plan.slice(0, 3).map((p, i) => (
                  <div key={p.id} className="row gap-12" style={{ padding: '10px 12px', borderRadius: 16, background: '#fff', border: '1px solid var(--line)' }}>
                    <span className="mono tiny" style={{ width: 28, height: 28, borderRadius: 9, background: i === 0 ? 'var(--primary)' : 'var(--surface-2)', color: i === 0 ? '#fff' : 'var(--text-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{i + 1}</span>
                    <span className="stack grow" style={{ gap: 1 }}><b className="small clamp-1">{p.label}</b><span className="tiny muted">{dueLabel(p.due)} · {p.detail}</span></span>
                  </div>
                ))}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      {e && !generating && (
        <motion.div initial={{ y: 80 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.3 }}
          className="stack gap-4" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', padding: '12px 16px 20px', background: 'rgba(255,255,255,.94)', backdropFilter: 'blur(14px)', borderTop: '1px solid #EEF1F6' }}>
          <button className="btn btn-primary btn-block" onClick={() => nav(`/notebook/${id}`)}><SparkIcon size={18} color="#fff" /> Open in Notebook</button>
          <button className="btn btn-ghost btn-block" onClick={() => nav(`/notebook/${id}/bury`)}>Not for me, bury it</button>
        </motion.div>
      )}
      <Confetti fire={party} />
    </>
  );
}
