import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Users, TrendingUp } from 'lucide-react';
import { api } from '../api.js';
import { CoverArt } from '../scenes.jsx';
import { Toggle, CountUp, Confetti, MODES, useApi, useToast, Skeleton, ErrorState } from '../ui.jsx';

export default function Creator() {
  const nav = useNavigate();
  const toast = useToast();
  const { data: reels } = useApi(() => api.creatorReels(), []);
  const [reelId, setReelId] = useState('dsa-patterns');
  const { data: ins, error, reload, setData } = useApi(() => api.insights(reelId), [reelId]);
  const [settings, setSettings] = useState({ weekly: true, autoHide: true });
  const [party, setParty] = useState(0);

  const update = async (patch) => {
    const next = { ...(ins.community.open ? ins.community.settings : settings), ...patch };
    setSettings(next);
    if (ins.community.open) setData(await api.communitySettings(reelId, patch));
  };
  const open = async () => {
    try {
      setData(await api.openCommunity(reelId, settings));
      setParty((p) => p + 1);
      toast('Community open. Members join anonymously.');
    } catch (err) { toast(err.message); }
  };

  const s = ins ? (ins.community.open ? ins.community.settings : settings) : settings;

  return (
    <div style={{ background: 'var(--surface)', flex: 1, minHeight: '100%' }}>
      <header className="stack" style={{ padding: '14px 20px 10px', gap: 2 }}>
        <span className="eyebrow" style={{ color: 'var(--pink-ink)' }}>Creator mode · demo</span>
        <h1 className="title-xl">Reel insights</h1>
      </header>

      <div className="row gap-8" style={{ padding: '0 16px 12px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {(reels || []).map((r) => (
          <button key={r.id} className={`chip filter${r.id === reelId ? ' on' : ''}`} onClick={() => setReelId(r.id)}>@{r.creator}</button>
        ))}
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!ins && !error && <div className="stack gap-12" style={{ padding: 16 }}><Skeleton h={220} r={24} /><Skeleton h={60} /><Skeleton h={220} r={24} /></div>}

      {ins && (
        <motion.div key={reelId} className="stack gap-12" style={{ padding: '0 16px 24px' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card stack gap-14" style={{ padding: 16 }}>
            <div className="row gap-12">
              <span style={{ width: 48, height: 60, borderRadius: 12, overflow: 'hidden', flexShrink: 0 }}><span style={{ display: 'block', transform: 'scale(.45)', transformOrigin: 'top left', width: 107 }}><CoverArt scene={ins.reel.scene} /></span></span>
              <span className="stack grow" style={{ gap: 2 }}><b className="small">{ins.reel.title}</b><span className="tiny muted">@{ins.reel.creator} · {ins.reel.topic}</span></span>
            </div>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <span className="stack" style={{ gap: 2 }}>
                <span className="eyebrow">Total Sparks</span>
                <span className="grad-text" style={{ fontSize: 48, lineHeight: 1, fontWeight: 800, letterSpacing: '-0.05em' }}><CountUp value={ins.total} /></span>
              </span>
              <span className="chip sm" style={{ background: '#DCFAE6', color: '#067647', height: 28, fontSize: 12 }}><TrendingUp size={13} /> {ins.lastHour} this hour</span>
            </div>
            <div className="stack gap-8">
              <div className="row" style={{ height: 12, borderRadius: 6, overflow: 'hidden', gap: 3 }}>
                {Object.entries(ins.modes).map(([k, v]) => (
                  <motion.span key={k} initial={{ width: 0 }} animate={{ width: `${v.pct}%` }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} style={{ height: '100%', background: MODES[k].color }} />
                ))}
              </div>
              <div className="row tiny" style={{ justifyContent: 'space-between', color: '#344054' }}>
                {Object.entries(ins.modes).map(([k, v]) => (
                  <span key={k} className="row gap-6"><span style={{ width: 8, height: 8, borderRadius: 4, background: MODES[k].color }} />{MODES[k].short} {v.pct}%</span>
                ))}
              </div>
            </div>
          </div>

          <div className="row gap-10" style={{ padding: '12px 14px', borderRadius: 18, background: 'var(--blue-50)' }}>
            <Lock size={18} color="#34507D" style={{ flexShrink: 0 }} />
            <span className="small" style={{ color: '#23324D', lineHeight: 1.4 }}>You see counts, never who Sparked. Members stay anonymous unless they reveal themselves.</span>
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="row gap-12" style={{ padding: 16, borderBottom: '1px solid #F2F4F7' }}>
              <span className="ico-square" style={{ background: 'var(--grad)', color: '#23324D' }}><Users size={22} /></span>
              <span className="stack" style={{ gap: 2 }}>
                <b style={{ fontSize: 16 }}>{ins.community.open ? 'Your community' : 'Open a community'}</b>
                <span className="small muted">
                  {ins.community.open ? `${ins.community.members.toLocaleString('en-IN')} members inside their Notebooks.` : ins.community.eligible ? `You passed ${ins.community.threshold.toLocaleString('en-IN')} Sparks. Give them one place to keep going.` : `Unlocks at ${ins.community.threshold.toLocaleString('en-IN')} Sparks.`}
                </span>
              </span>
            </div>
            {!ins.community.open && !ins.community.eligible ? (
              <div className="stack gap-8" style={{ padding: 16 }}>
                <div className="progress" style={{ height: 8 }}><i style={{ width: `${(ins.total / ins.community.threshold) * 100}%` }} /></div>
                <span className="tiny muted">{ins.total.toLocaleString('en-IN')} / {ins.community.threshold.toLocaleString('en-IN')} Sparks</span>
              </div>
            ) : (
              <>
                <div className="list-row" style={{ cursor: 'default' }}>
                  <label htmlFor="weekly" className="stack grow" style={{ gap: 1 }}><b style={{ fontSize: 14 }}>Weekly challenges</b><span className="tiny muted">Posted every Monday</span></label>
                  <Toggle id="weekly" label="Weekly challenges" checked={s.weekly} onChange={(v) => update({ weekly: v })} />
                </div>
                <div className="list-row" style={{ cursor: 'default' }}>
                  <label htmlFor="autohide" className="stack grow" style={{ gap: 1 }}><b style={{ fontSize: 14 }}>Auto-hide reported posts</b><span className="tiny muted">After 3 reports, until you review</span></label>
                  <Toggle id="autohide" label="Auto-hide reported posts" checked={s.autoHide} onChange={(v) => update({ autoHide: v })} />
                </div>
                <div className="list-row" style={{ cursor: 'default' }}>
                  <span className="stack grow" style={{ gap: 1 }}><b style={{ fontSize: 14 }}>Anonymous by default</b><span className="tiny muted">Always on in every Spark community</span></span>
                  <span className="chip sm" style={{ background: 'var(--surface-2)', color: '#344054' }}><Lock size={11} /> LOCKED</span>
                </div>
              </>
            )}
          </div>

          {ins.community.open
            ? <button className="btn btn-outline btn-block" onClick={() => nav(`/community/${reelId}`)}>View community</button>
            : <button className="btn btn-primary btn-block" onClick={open} disabled={!ins.community.eligible}>{ins.community.eligible ? 'Open community' : 'Keep going'}</button>}
        </motion.div>
      )}
      <Confetti fire={party} />
    </div>
  );
}
