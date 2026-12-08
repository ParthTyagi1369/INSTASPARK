import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EyeOff, BookOpen, Trophy, Lock } from 'lucide-react';
import { api } from '../api.js';
import { ReelScene } from '../scenes.jsx';
import { SparkIcon, CountUp, CloseButton, useApi, useToast, ErrorState } from '../ui.jsx';

export default function WhoSparked() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data: c, error, reload } = useApi(() => api.community(id), [id]);
  const { data: feed } = useApi(() => api.feed(), []);
  const reel = feed?.find((r) => r.id === id);

  const join = async () => {
    try {
      if (!c.joined) await api.join(id);
      nav(`/community/${id}`, { replace: true });
      if (!c.joined) toast(`Welcome! You're ${c.me.name} here.`);
    } catch (err) { toast(err.message); }
  };

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: '100%', overflow: 'hidden' }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 70, height: 380, filter: 'blur(2px)' }}>
        {reel && <ReelScene scene={reel.scene} playing={false} />}
      </div>
      <motion.div style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,.42)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => nav(-1)} />

      <motion.div role="dialog" aria-label="People who Sparked this reel" className="sheet" style={{ position: 'absolute' }}
        initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 340, damping: 34 }}>
        <div className="handle" />
        {error && <ErrorState error={error} onRetry={reload} />}
        {c && (
          <div className="stack gap-18" style={{ gap: 18 }}>
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: -6 }}><CloseButton onClick={() => nav(-1)} /></div>
            <div className="stack gap-8" style={{ alignItems: 'center', textAlign: 'center', marginTop: -30 }}>
              <div className="row">
                {[['#17', 'blue'], ['#94', 'pink'], [null, 'grad'], ['#2K', 'lav']].map(([t, tone], i) => (
                  <motion.span key={i} initial={{ scale: 0, y: 10 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.07, type: 'spring', stiffness: 400, damping: 18 }}
                    className={tone === 'grad' ? '' : `tone-${tone}`}
                    style={{ width: 46, height: 46, borderRadius: 23, border: '3px solid #fff', marginLeft: i ? -12 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 700, background: tone === 'grad' ? 'var(--grad)' : undefined }}>
                    {t || <SparkIcon size={18} color="#23324D" />}
                  </motion.span>
                ))}
              </div>
              <div className="grad-text" style={{ fontSize: 58, lineHeight: 1, fontWeight: 800, letterSpacing: '-0.05em' }}><CountUp value={c.sparks} /></div>
              <span style={{ fontSize: 16, fontWeight: 600, color: '#344054' }}>people Sparked this reel</span>
              <span className="chip" style={{ background: 'var(--surface-2)', color: '#344054' }}>
                <span className="dot" style={{ background: c.open ? '#12B76A' : '#98A2B3' }} />
                {c.open ? `${c.reel.creator} opened a community` : 'No community yet'}
              </span>
            </div>

            {c.open ? (
              <>
                <div className="stack gap-10">
                  {[
                    [EyeOff, 'blue', `You join as ${c.me.name}`, 'Anonymous by default. Reveal only if you want.'],
                    [BookOpen, 'pink', 'Lives in your Notebook', 'Not a group chat. Nothing new in your DMs.'],
                    [Trophy, 'lav', 'Same plan, weekly challenges', `${c.members.toLocaleString('en-IN')} members keeping each other going.`]
                  ].map(([Icon, tone, t, s], i) => (
                    <motion.div key={t} className="row gap-12" style={{ padding: 12, borderRadius: 18, background: 'var(--surface)' }} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }}>
                      <span className={`ico-square tone-${tone}`} style={{ width: 40, height: 40, borderRadius: 12 }}><Icon size={20} /></span>
                      <span className="stack" style={{ gap: 1 }}><b style={{ fontSize: 14 }}>{t}</b><span className="small muted">{s}</span></span>
                    </motion.div>
                  ))}
                </div>
                <div className="stack gap-4">
                  <button className="btn btn-primary btn-block" onClick={join}>{c.joined ? 'Open community' : 'Join anonymously'}</button>
                  <button className="btn btn-ghost btn-block" onClick={() => nav(-1)}>Not now</button>
                </div>
              </>
            ) : (
              <div className="stack gap-12" style={{ alignItems: 'center', textAlign: 'center', padding: '6px 10px 10px' }}>
                <Lock size={22} color="#475467" />
                <span className="muted small">When a reel gets enough Sparks, its creator can open a community. Creators only ever see counts, never who Sparked.</span>
                <button className="btn btn-outline btn-block" onClick={() => nav(-1)}>Got it</button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
