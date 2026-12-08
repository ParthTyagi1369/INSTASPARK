import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MessageCircle, Send, MoreHorizontal, ChevronDown, Play, Clapperboard, Check, X, Lock, Plus, Loader2 } from 'lucide-react';
import { api } from '../api.js';
import { ReelScene } from '../scenes.jsx';
import { SparkIcon, Avatar, Sheet, CloseButton, MODES, TOPIC_TONE, useApi, useToast, compact, buzz, Skeleton, ErrorState } from '../ui.jsx';

const TIP_KEY = 'spark-tip-seen';
const tipSeen = () => { try { return localStorage.getItem(TIP_KEY) === '1'; } catch { return false; } };
const markTip = () => { try { localStorage.setItem(TIP_KEY, '1'); } catch { /* ignore */ } };

export default function Feed() {
  const { data: reels, error, loading, reload, setData } = useApi(() => api.feed(), []);
  const [sheetFor, setSheetFor] = useState(null);
  const [showTip, setShowTip] = useState(!tipSeen());
  const [params] = useSearchParams();
  const toast = useToast();

  useEffect(() => {
    const id = params.get('reel');
    if (id && reels) document.getElementById(`post-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [params, reels]);

  const dismissTip = () => { setShowTip(false); markTip(); };

  return (
    <>
      <header className="row" style={{ height: 52, padding: '0 8px 0 16px', justifyContent: 'space-between', flexShrink: 0 }}>
        <button className="row gap-4" style={{ border: 0, background: 'none', padding: 0, height: 44 }} onClick={() => toast('Following feed is not part of the MVP')}>
          <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em' }}>For you</span>
          <ChevronDown size={18} strokeWidth={2.6} />
        </button>
        <div className="row">
          <button className="icon-btn" aria-label="Notifications" onClick={() => toast('Your reminders show up here as they fire')}><Heart size={25} strokeWidth={1.9} /></button>
          <button className="icon-btn" aria-label="Messages" onClick={() => toast('Spark never adds chats to your DMs')}><Send size={24} strokeWidth={1.9} /></button>
        </div>
      </header>

      <div className="stories" aria-label="Stories">
        <button className="story" onClick={() => toast('Stories are outside this MVP')}>
          <span style={{ position: 'relative' }}>
            <Avatar initials="O" size={64} />
            <span style={{ position: 'absolute', right: -1, bottom: -1, width: 22, height: 22, borderRadius: 11, background: 'var(--primary)', border: '3px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={11} strokeWidth={4} /></span>
          </span>
          <span className="muted">Your story</span>
        </button>
        {(reels || []).map((r) => (
          <a key={r.id} className="story" href={`#post-${r.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`post-${r.id}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
            <Avatar initials={r.creatorInitials} tone={TOPIC_TONE[r.topic]} size={64} ring />
            <span className="clamp-1">{r.creator}</span>
          </a>
        ))}
      </div>

      {loading && !reels && (
        <div className="stack gap-12" style={{ padding: 16 }}>
          <div className="row gap-10"><Skeleton h={34} w={34} r={17} /><Skeleton h={14} w={140} /></div>
          <Skeleton h={380} r={0} />
          <Skeleton h={16} w={180} />
        </div>
      )}
      {error && <ErrorState error={error} onRetry={reload} />}

      {(reels || []).map((r, i) => (
        <PostCard key={r.id} reel={r} first={i === 0} showTip={i === 0 && showTip} onDismissTip={dismissTip}
          onSpark={() => { setSheetFor(r); dismissTip(); }}
          onLike={(liked) => {
            setData((xs) => xs.map((x) => (x.id === r.id ? { ...x, liked, likes: x.likes + (liked ? 1 : -1) } : x)));
            api.like(r.id, liked).catch(() => {});
          }} />
      ))}

      {reels && (
        <div className="stack gap-6" style={{ alignItems: 'center', padding: '20px 0 30px' }}>
          <SparkIcon size={26} />
          <span className="small muted">You're all caught up. Go start something.</span>
        </div>
      )}

      <SparkSheet reel={sheetFor} onClose={() => setSheetFor(null)} />
    </>
  );
}

function PostCard({ reel, showTip, onDismissTip, onSpark, onLike }) {
  const nav = useNavigate();
  const toast = useToast();
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [burst, setBurst] = useState(0);
  const lastTap = useRef(0);
  const tapTimer = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio > 0.55), { threshold: [0, 0.55, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const playing = visible && !paused;

  const onMediaTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      clearTimeout(tapTimer.current);
      if (!reel.liked) onLike(true);
      setBurst((b) => b + 1);
      buzz(10);
    } else {
      tapTimer.current = setTimeout(() => setPaused((p) => !p), 280);
    }
    lastTap.current = now;
  };

  const share = async () => {
    const url = `${location.origin}${location.pathname}#post-${reel.id}`;
    try {
      if (navigator.share) await navigator.share({ title: reel.title, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch { /* cancelled */ }
  };

  return (
    <article className="post" id={`post-${reel.id}`} style={{ scrollMarginTop: 0 }}>
      <div className="post-head">
        <Avatar initials={reel.creatorInitials} tone={TOPIC_TONE[reel.topic]} size={34} ring />
        <div className="stack grow" style={{ gap: 1 }}>
          <b style={{ fontSize: 14 }}>{reel.creator}</b>
          <span className="tiny muted">Original audio · {reel.topic}</span>
        </div>
        <button className="icon-btn" aria-label="More options" onClick={() => toast('Not interested, report and more live here')}><MoreHorizontal size={20} /></button>
      </div>

      <div ref={ref} className="media" onClick={onMediaTap} role="button" aria-label={`${reel.title}. Tap to ${playing ? 'pause' : 'play'}, double tap to like`}>
        <ReelScene scene={reel.scene} playing={playing} />
        <span className="overlay-ico"><Clapperboard size={16} /></span>
        <AnimatePresence>
          {paused && (
            <motion.div className="paused" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }}>
              <span><Play size={28} fill="#fff" /></span>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {burst > 0 && (
            <motion.span key={burst} className="big-heart" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.25, 1], opacity: [0, 1, 1] }} exit={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.5 }} onAnimationComplete={() => setTimeout(() => setBurst(0), 250)}>
              <Heart size={100} fill="#fff" strokeWidth={0} />
            </motion.span>
          )}
        </AnimatePresence>
        <div className="pbar"><i style={{ animationDuration: `${reel.duration}s`, animationPlayState: playing ? 'running' : 'paused' }} /></div>
      </div>

      <div className="actions">
        <motion.button whileTap={{ scale: 0.8 }} className="icon-btn" aria-label={reel.liked ? 'Unlike' : 'Like'} aria-pressed={reel.liked} onClick={() => { onLike(!reel.liked); buzz(8); }} style={{ color: reel.liked ? '#F0335A' : 'var(--text)' }}>
          <motion.span key={String(reel.liked)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 15 }} style={{ display: 'flex' }}>
            <Heart size={26} strokeWidth={1.9} fill={reel.liked ? '#F0335A' : 'none'} />
          </motion.span>
        </motion.button>
        <button className="icon-btn" aria-label="Comment" onClick={() => toast('Comments are outside this MVP')}><MessageCircle size={25} strokeWidth={1.9} /></button>
        <button className="icon-btn" aria-label="Share" onClick={share}><Send size={24} strokeWidth={1.9} /></button>
        <span className="grow" />
        {reel.sparkedEntryId ? (
          <motion.button className="spark-pill done" initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={() => nav(`/notebook/${reel.sparkedEntryId}`)} aria-label="Sparked. Open in Notebook">
            <span><Check size={16} strokeWidth={3} /> Sparked</span>
          </motion.button>
        ) : (
          <motion.button whileTap={{ scale: 0.92 }} className="spark-pill" onClick={onSpark} aria-label="Spark this reel">
            <span><SparkIcon size={20} /> Spark</span>
          </motion.button>
        )}

        <AnimatePresence>
          {showTip && !reel.sparkedEntryId && (
            <motion.div className="coach" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: [0, -4, 0] }} exit={{ opacity: 0, y: 6 }}
              transition={{ y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.3 } }}>
              <button className="x" aria-label="Dismiss tip" onClick={onDismissTip}><X size={14} /></button>
              <div className="row gap-6" style={{ fontSize: 13, fontWeight: 800, marginBottom: 3 }}><span className="new-tag">NEW</span> Save is now Spark</div>
              <div style={{ fontSize: 12, lineHeight: 1.4, color: '#D0D5DD', paddingRight: 10 }}>Don't store this reel. Start it, with a plan made for you.</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="stack gap-6 pad">
        <b style={{ fontSize: 14 }}>{reel.likes.toLocaleString('en-IN')} likes</b>
        <div style={{ fontSize: 14, lineHeight: 1.45 }}><b>{reel.creator}</b> {reel.caption} <span style={{ color: 'var(--blue-ink)' }}>{reel.tags.join(' ')}</span></div>
        <button onClick={() => nav(`/reel/${reel.id}/sparked`)} className="row gap-8" style={{ border: 0, background: 'none', padding: 0, height: 32, textAlign: 'left' }}>
          <span className="row">
            {['blue', 'pink', 'lav'].map((t, i) => <span key={t} className={`tone-${t}`} style={{ width: 20, height: 20, borderRadius: 10, border: '2px solid #fff', marginLeft: i ? -7 : 0 }} />)}
          </span>
          <span className="small" style={{ color: '#344054' }}><b style={{ color: 'var(--blue-ink)' }}>{reel.sparks.toLocaleString('en-IN')} Sparked</b> this · {reel.communityOpen ? 'see the community' : 'see who'}</span>
        </button>
        <span className="small muted">View all {reel.comments} comments</span>
      </div>
    </article>
  );
}

export function SparkSheet({ reel, onClose }) {
  const [mode, setMode] = useState('learn');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  useEffect(() => { if (reel) { setMode('learn'); setBusy(false); } }, [reel]);

  const go = async () => {
    setBusy(true);
    buzz(18);
    try {
      const e = await api.spark(reel.id, mode);
      window.dispatchEvent(new Event('spark:new'));
      onClose();
      nav(`/spark/${e.id}`, { state: { fresh: true } });
    } catch (err) {
      toast(err.message);
      setBusy(false);
    }
  };

  return (
    <Sheet open={!!reel} onClose={onClose} label="Spark this reel">
      {reel && (
        <div className="stack gap-16">
          <div className="row gap-10">
            <span className="ico-square" style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--grad-wash)' }}><SparkIcon size={22} /></span>
            <div className="stack grow" style={{ gap: 1 }}>
              <span className="eyebrow" style={{ color: 'var(--blue-ink)' }}>Spark AI</span>
              <span className="small muted clamp-1">{reel.title} · 0:{String(reel.duration).padStart(2, '0')}</span>
            </div>
            <CloseButton onClick={onClose} />
          </div>
          <div className="stack gap-6">
            <h2 className="title-xl" style={{ fontSize: 28 }}>How do you want to <span className="grad-text">pursue this?</span></h2>
            <span className="small muted" style={{ fontSize: 14 }}>One question. Your plan is shaped around the answer.</span>
          </div>
          <div role="radiogroup" aria-label="Pursue this reel by" className="stack gap-10">
            {Object.entries(MODES).map(([key, m]) => {
              const on = key === mode;
              return (
                <motion.button key={key} type="button" role="radio" aria-checked={on} onClick={() => { setMode(key); buzz(6); }} whileTap={{ scale: 0.98 }}
                  className="row gap-14" style={{ width: '100%', padding: 14, borderRadius: 18, textAlign: 'left', background: on ? '#F7F9FD' : '#fff', border: on ? '2px solid var(--primary)' : '1px solid #E4E7EC', boxShadow: on ? '0 8px 22px rgba(58,90,140,.16)' : 'none', margin: on ? 0 : 1, transition: 'box-shadow .2s, background .2s' }}>
                  <span className={`ico-square tone-${m.tone}`} style={{ width: 46, height: 46 }}><m.Icon size={23} strokeWidth={1.9} /></span>
                  <span className="stack grow" style={{ gap: 3 }}>
                    <b style={{ fontSize: 16 }}>{m.label}</b>
                    <span className="small muted">{m.desc}</span>
                    <span className="tiny" style={{ fontWeight: 700, color: `var(--${m.tone}-ink)` }}>{m.gets}</span>
                  </span>
                  <span style={{ width: 24, height: 24, borderRadius: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? 'var(--primary)' : 'transparent', border: on ? 0 : '2px solid var(--line-2)', color: '#fff' }}>
                    {on && <Check size={13} strokeWidth={4} />}
                  </span>
                </motion.button>
              );
            })}
          </div>
          <button className="btn btn-primary btn-block" onClick={go} disabled={busy}>
            {busy ? <Loader2 size={18} className="spin" /> : <SparkIcon size={18} color="#fff" />}
            {busy ? 'Sparking…' : `Spark it · ${MODES[mode].label}`}
          </button>
          <div className="row gap-6 tiny muted" style={{ justifyContent: 'center' }}><Lock size={13} /> Private to you. It lands in your Notebook.</div>
        </div>
      )}
    </Sheet>
  );
}
