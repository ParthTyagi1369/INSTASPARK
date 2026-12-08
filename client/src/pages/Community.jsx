import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Flag, ArrowUp, Lock, MessageCircle } from 'lucide-react';
import { api } from '../api.js';
import { TopBar, Toggle, SparkIcon, Confetti, useApi, useToast, ago, buzz, Skeleton, ErrorState, Sheet } from '../ui.jsx';

const KINDS = [
  { value: 'all', label: 'All' },
  { value: 'progress', label: 'Progress' },
  { value: 'question', label: 'Questions' },
  { value: 'win', label: 'Wins' }
];
const BADGE_TONE = { Question: 'tone-lav', Win: 'tone-pink' };

export default function Community() {
  const { reelId } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data: c, error, reload, setData } = useApi(() => api.community(reelId), [reelId]);
  const [filter, setFilter] = useState('all');
  const [text, setText] = useState('');
  const [kind, setKind] = useState('progress');
  const [party, setParty] = useState(0);
  const [rules, setRules] = useState(false);

  if (error) return <><TopBar title="Community" /><ErrorState error={error} onRetry={reload} /></>;
  if (!c) return <><TopBar title="Community" /><div className="stack gap-12" style={{ padding: 16 }}><Skeleton h={60} /><Skeleton h={150} r={22} /><Skeleton h={90} /><Skeleton h={90} /></div></>;

  if (!c.open) return (
    <>
      <TopBar title={c.reel.title} sub="Community" />
      <div className="stack gap-12" style={{ alignItems: 'center', textAlign: 'center', padding: '60px 32px' }}>
        <Lock size={30} color="#475467" />
        <h2 className="title-lg">Not open yet</h2>
        <p className="muted" style={{ margin: 0 }}>{c.sparks.toLocaleString('en-IN')} people Sparked this. The creator can open a community once it passes 1,000 Sparks.</p>
      </div>
    </>
  );

  const run = (p) => p.then(setData).catch((err) => toast(err.message));
  const posts = c.posts.filter((p) => filter === 'all' || p.kind === filter);
  const ch = c.challenge;
  const complete = ch.mine >= ch.goal;

  const send = async (ev) => {
    ev.preventDefault();
    if (!text.trim()) return;
    buzz(10);
    await run(api.post(reelId, text, kind));
    setText('');
    setFilter('all');
  };
  const solve = async () => {
    const next = await api.logSolve(reelId);
    setData(next);
    buzz(14);
    if (next.challenge.mine >= next.challenge.goal) { setParty((p) => p + 1); toast('Challenge complete. That counts.'); }
  };
  const report = async (p) => {
    const next = await api.report(reelId, p.id);
    setData(next);
    toast(next.posts.some((x) => x.id === p.id) ? 'Reported. Thanks for keeping it useful.' : 'Reported. That post is now hidden for review.', { icon: <Flag size={15} /> });
  };

  return (
    <>
      <TopBar title={c.reel.title} sub={`${c.members.toLocaleString('en-IN')} members · lives in your Notebook`}
        right={<button className="icon-btn" aria-label="Community rules" onClick={() => setRules(true)}><Info size={22} /></button>} />

      <div className="stack gap-14" style={{ padding: '4px 16px 110px' }}>
        <div className="row gap-10" style={{ padding: '10px 12px', borderRadius: 16, background: '#F1F5FB' }}>
          <motion.span key={c.me.name} initial={{ scale: 0.6 }} animate={{ scale: 1 }}
            style={{ width: 36, height: 36, borderRadius: 18, background: c.me.revealed ? 'var(--primary)' : '#DCE6F4', color: c.me.revealed ? '#fff' : 'var(--blue-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
            {c.me.revealed ? c.me.name[0].toUpperCase() : '#'}
          </motion.span>
          <label htmlFor="reveal" className="stack grow" style={{ gap: 1 }}>
            <b style={{ fontSize: 13 }}>You're {c.me.name}</b>
            <span className="tiny muted">{c.me.revealed ? 'Profile visible to members. Switch off any time.' : 'Anonymous. Turn on to reveal your profile.'}</span>
          </label>
          <Toggle id="reveal" label="Reveal my profile" checked={c.me.revealed} onChange={(v) => run(api.setReveal(v).then(() => api.community(reelId)))} />
        </div>

        {c.settings.weekly && (
          <div className="hero-deep stack gap-10" style={{ alignItems: 'stretch', display: 'flex', flexDirection: 'column' }}>
            <span className="deco" style={{ width: 160, height: 160, right: -40, bottom: -60 }} />
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="tiny" style={{ fontWeight: 800, letterSpacing: '0.1em', color: '#F3DDEE' }}>WEEK {ch.week} CHALLENGE</span>
              <span className="chip sm" style={{ background: 'rgba(255,255,255,.16)', color: '#fff' }}>{ch.daysLeft} days left</span>
            </div>
            <b style={{ fontSize: 18, lineHeight: 1.25 }}>{ch.title}</b>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ch.goal}, 1fr)`, gap: 6 }}>
              {Array.from({ length: ch.goal }, (_, i) => (
                <span key={i} style={{ height: 6, borderRadius: 3, background: i < ch.mine ? '#E6B5DC' : 'rgba(255,255,255,.25)', transition: 'background .4s' }} />
              ))}
            </div>
            <div className="row" style={{ justifyContent: 'space-between', position: 'relative' }}>
              <span className="small" style={{ color: '#F1F5FB' }}>You {ch.mine}/{ch.goal} · {ch.finished.toLocaleString('en-IN')} finished</span>
              <motion.button whileTap={{ scale: 0.94 }} className="btn btn-white" style={{ height: 36 }} onClick={solve} disabled={complete}>{complete ? 'Done ✓' : 'Log a solve'}</motion.button>
            </div>
          </div>
        )}

        <div className="row gap-8" role="tablist" aria-label="Filter posts" style={{ overflowX: 'auto', scrollbarWidth: 'none' }}>
          {KINDS.map((k) => <button key={k.value} role="tab" aria-selected={filter === k.value} className={`chip filter${filter === k.value ? ' on' : ''}`} onClick={() => setFilter(k.value)}>{k.label}</button>)}
        </div>

        <div className="stack">
          <AnimatePresence initial={false}>
            {posts.map((p) => (
              <motion.article key={p.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, x: 40 }}
                className="row gap-10" style={{ alignItems: 'flex-start', padding: '12px 0', borderTop: '1px solid #F2F4F7' }}>
                <span className={p.revealed ? 'ring-av' : ''} style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 19, display: 'inline-flex' }}>
                  <span className={p.revealed ? 'tone-pink' : 'tone-blue'} style={{ width: '100%', height: '100%', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: p.revealed ? 'inherit' : 'var(--mono)', fontSize: p.revealed ? 13 : 10, fontWeight: 800, border: p.revealed ? '2px solid #fff' : 0 }}>
                    {p.revealed ? p.alias.slice(0, 2).toUpperCase() : p.alias.replace('Spark ', '')}
                  </span>
                </span>
                <div className="stack grow gap-6">
                  <div className="row gap-6 small" style={{ flexWrap: 'wrap' }}>
                    <b>{p.alias}{p.mine ? ' (you)' : ''}</b>
                    <span className={`chip sm ${BADGE_TONE[p.badge] || 'tone-blue'}`} style={{ height: 20, fontSize: 10.5 }}>{p.revealed && p.badge !== 'Question' && p.badge !== 'Win' ? 'Revealed' : p.badge}</span>
                    <span className="muted tiny">{p.createdAt ? ago(p.createdAt) : ago(Date.now() - p.minutesAgo * 60000)}</span>
                  </div>
                  <div style={{ fontSize: 14, lineHeight: 1.5, color: '#1D2939' }}>{p.text}</div>
                  <div className="row gap-4">
                    <motion.button whileTap={{ scale: 0.85 }} onClick={() => { buzz(8); run(api.cheer(reelId, p.id)); }} aria-pressed={p.cheered}
                      className="chip sm" style={{ height: 32, borderRadius: 16, padding: '0 11px', fontSize: 12, background: p.cheered ? 'var(--primary)' : '#F1F5FB', color: p.cheered ? '#fff' : 'var(--blue-ink)', border: 0 }}>
                      <SparkIcon size={13} color={p.cheered ? '#fff' : 'currentColor'} /> {p.cheers}
                    </motion.button>
                    {p.kind === 'question'
                      ? <button className="chip sm tone-lav" style={{ height: 32, borderRadius: 16, padding: '0 11px', fontSize: 12, border: 0 }} onClick={() => toast('Answer threads are next on the roadmap')}><MessageCircle size={13} /> {p.answers} answers</button>
                      : <button className="btn btn-ghost" style={{ height: 32, fontSize: 12, padding: '0 10px' }} onClick={() => { setText(`@${p.alias} `); document.getElementById('composer')?.focus(); }}>Reply</button>}
                    <span className="grow" />
                    {!p.mine && <button className="icon-btn" style={{ width: 34, height: 34 }} aria-label="Report post" onClick={() => report(p)}><Flag size={15} color="#475467" /></button>}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
          {posts.length === 0 && <div className="small muted" style={{ textAlign: 'center', padding: 24 }}>Nothing here yet. Be the first.</div>}
        </div>
      </div>

      <form onSubmit={send} className="stack gap-8" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', padding: '10px 14px 18px', background: 'rgba(255,255,255,.96)', backdropFilter: 'blur(14px)', borderTop: '1px solid #EEF1F6' }}>
        <div className="row gap-6">
          {KINDS.slice(1).map((k) => (
            <button type="button" key={k.value} onClick={() => setKind(k.value)} className={`chip sm ${kind === k.value ? 'tone-dark' : ''}`} style={{ height: 26, background: kind === k.value ? undefined : 'var(--surface-2)', border: 0 }}>{k.label.replace(/s$/, '')}</button>
          ))}
          <span className="tiny muted" style={{ marginLeft: 'auto' }}>as {c.me.name}</span>
        </div>
        <div className="row gap-10">
          <label htmlFor="composer" className="sr-only">Write a post</label>
          <input id="composer" value={text} onChange={(e) => setText(e.target.value)} maxLength={400} placeholder={kind === 'question' ? 'Ask the community…' : kind === 'win' ? 'Share a win…' : 'Share your progress…'}
            style={{ flex: 1, minWidth: 0, height: 46, borderRadius: 23, border: '1px solid #E4E7EC', background: 'var(--surface)', padding: '0 18px', fontSize: 14 }} />
          <motion.button whileTap={{ scale: 0.9 }} type="submit" aria-label="Post" disabled={!text.trim()}
            style={{ width: 46, height: 46, borderRadius: 23, border: 0, background: text.trim() ? 'var(--primary)' : 'var(--line-2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: text.trim() ? 'var(--shadow-btn)' : 'none', transition: 'background .2s' }}>
            <ArrowUp size={20} strokeWidth={2.6} />
          </motion.button>
        </div>
      </form>

      <Sheet open={rules} onClose={() => setRules(false)} label="Community rules">
        <div className="stack gap-12" style={{ paddingBottom: 6 }}>
          <h2 className="title-lg">How this community works</h2>
          {['Everything is opt-in. You joined; you can leave any time.', 'Anonymous by default. Revealing yourself is always your choice.', `The creator, @${c.reel.creator}, sees counts, never identities.`, `Posts with 3 reports are ${c.settings.autoHide ? 'hidden automatically' : 'flagged'} until reviewed.`, 'Nothing here ever lands in your DMs.'].map((r) => (
            <div key={r} className="row gap-10" style={{ alignItems: 'flex-start' }}><SparkIcon size={16} /><span className="small" style={{ lineHeight: 1.5 }}>{r}</span></div>
          ))}
          <button className="btn btn-primary btn-block" onClick={() => setRules(false)}>Got it</button>
          <button className="btn btn-ghost btn-block" onClick={() => nav('/notebook')}>Back to Notebook</button>
        </div>
      </Sheet>
      <Confetti fire={party} />
    </>
  );
}
