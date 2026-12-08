// Spark service — all business logic in one place.
// The Express server and the browser's offline mode both run this same code,
// each with its own storage (a JSON file on the server, localStorage in the browser).

import { REELS, COMMUNITIES, CREATOR_DEMO } from './seed.js';
import { generateSpark } from './engine.js';

const HOUR = 3600000;
const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
const clone = (x) => JSON.parse(JSON.stringify(x));

export function freshDb() {
  return {
    version: 1,
    me: { handle: 'oshnik', alias: `Spark #${2000 + Math.floor(Math.random() * 900)}`, revealed: false },
    likes: { 'dsa-patterns': true },
    entries: [],
    sparkLog: [],
    joined: {},
    solves: {},
    communities: clone(COMMUNITIES)
  };
}

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function createService(store) {
  let db = store.load() || freshDb();
  const save = () => store.save(db);
  const reel = (id) => {
    const r = REELS.find((x) => x.id === id);
    if (!r) throw new HttpError(404, 'Reel not found');
    return r;
  };
  const entry = (id) => {
    const e = db.entries.find((x) => x.id === id);
    if (!e) throw new HttpError(404, 'Spark not found');
    return e;
  };
  const sparkCount = (id) => reel(id).base.sparks + db.sparkLog.filter((l) => l.reelId === id).length;
  const memberCount = (id) => {
    const c = db.communities[id];
    return (c.baseMembers || 0) + (db.joined[id] ? 1 : 0);
  };

  const decorate = (e) => {
    const r = reel(e.reelId);
    const done = e.plan.filter((p) => p.done).length;
    const next = e.plan.find((p) => !p.done) || null;
    return {
      ...e,
      reel: { id: r.id, title: r.title, creator: r.creator, creatorInitials: r.creatorInitials, topic: r.topic, scene: r.scene, duration: r.duration },
      stats: {
        cardsKnown: e.progress.known.length,
        cardsTotal: e.cards.length,
        stepsDone: done,
        stepsTotal: e.plan.length,
        pct: Math.round((done / e.plan.length) * 100),
        streak: e.progress.streak,
        minutes: e.progress.minutes,
        sessions: e.progress.sessions
      },
      next,
      sparkCount: sparkCount(e.reelId),
      community: { open: db.communities[e.reelId].open, members: memberCount(e.reelId) }
    };
  };

  const visiblePosts = (id) => {
    const c = db.communities[id];
    return c.posts
      .filter((p) => !(c.settings.autoHide && p.reports >= 3))
      .map((p) => ({ ...p, cheered: !!(db.cheered && db.cheered[p.id]), mine: p.alias === db.me.alias || p.alias === db.me.handle }));
  };

  return {
    reset() { db = freshDb(); save(); return { ok: true }; },

    me() { return db.me; },
    setReveal(revealed) {
      const before = db.me.revealed ? db.me.handle : db.me.alias;
      db.me.revealed = !!revealed;
      const after = db.me.revealed ? db.me.handle : db.me.alias;
      Object.values(db.communities).forEach((c) => c.posts.forEach((p) => {
        if (p.alias === before && p.mine) { p.alias = after; p.revealed = db.me.revealed; }
      }));
      save();
      return db.me;
    },

    feed() {
      return REELS.map((r) => {
        const mine = db.entries.find((e) => e.reelId === r.id);
        return {
          id: r.id, title: r.title, creator: r.creator, creatorInitials: r.creatorInitials, topic: r.topic, scene: r.scene,
          duration: r.duration, caption: r.caption, tags: r.tags, comments: r.comments,
          likes: r.likes + (db.likes[r.id] ? 1 : 0), liked: !!db.likes[r.id],
          sparks: sparkCount(r.id), sparkedEntryId: mine ? mine.id : null,
          communityOpen: db.communities[r.id].open
        };
      });
    },

    like(reelId, liked) { reel(reelId); db.likes[reelId] = !!liked; save(); return { liked: !!liked }; },

    spark(reelId, mode) {
      const r = reel(reelId);
      if (!['learn', 'try', 'build'].includes(mode)) throw new HttpError(400, 'mode must be learn, try or build');
      const existing = db.entries.find((e) => e.reelId === reelId);
      if (existing) return decorate(existing);
      const e = { id: uid('spk'), ...generateSpark(r, mode) };
      db.entries.unshift(e);
      db.sparkLog.push({ reelId, mode, at: Date.now() });
      save();
      return decorate(e);
    },

    notebook() { return db.entries.map(decorate); },
    entry(id) { return decorate(entry(id)); },
    reelFull(id) { return reel(id); },

    schedule(id, patch) {
      const e = entry(id);
      const s = e.schedule;
      if (patch.minutes != null) s.minutes = Math.max(5, Math.min(120, Number(patch.minutes) || s.minutes));
      if (typeof patch.time === 'string' && /^\d{2}:\d{2}$/.test(patch.time)) s.time = patch.time;
      if (patch.reminder != null) s.reminder = !!patch.reminder;
      save();
      return decorate(e);
    },

    markCard(id, index, known) {
      const e = entry(id);
      const set = new Set(e.progress.known);
      if (known) set.add(index); else set.delete(index);
      e.progress.known = [...set].sort((a, b) => a - b);
      // a plan step whose cards are all known is done
      // review steps (all cards, or none) only complete through a real session
      e.plan.forEach((p) => { if (p.cards.length && p.cards.length < e.cards.length && p.cards.every((c) => set.has(c))) p.done = true; });
      save();
      return decorate(e);
    },

    completeSession(id, minutes) {
      const e = entry(id);
      const now = Date.now();
      const today = dayKey(now);
      const yesterday = dayKey(now - 86400000);
      const p = e.progress;
      if (p.lastSessionDay !== today) p.streak = p.lastSessionDay === yesterday ? p.streak + 1 : 1;
      p.lastSessionDay = today;
      p.sessions += 1;
      p.minutes += Math.max(1, Math.round(Number(minutes) || e.schedule.minutes));
      const next = e.plan.find((x) => !x.done);
      if (next) {
        next.done = true;
        next.cards.forEach((c) => { if (!p.known.includes(c)) p.known.push(c); });
      }
      save();
      return decorate(e);
    },

    bury(id) {
      const e = entry(id);
      db.entries = db.entries.filter((x) => x.id !== id);
      const i = db.sparkLog.map((l) => l.reelId).lastIndexOf(e.reelId);
      if (i >= 0) db.sparkLog.splice(i, 1);
      save();
      return { ok: true, reelId: e.reelId };
    },

    community(reelId) {
      const r = reel(reelId);
      const c = db.communities[reelId];
      const solves = db.solves[reelId] || 0;
      return {
        reel: { id: r.id, title: r.title, creator: r.creator, topic: r.topic },
        open: c.open,
        members: memberCount(reelId),
        sparks: sparkCount(reelId),
        joined: !!db.joined[reelId],
        me: { name: db.me.revealed ? db.me.handle : db.me.alias, revealed: db.me.revealed },
        settings: c.settings,
        challenge: { ...c.challenge, mine: solves, finished: c.challenge.finished + (solves >= c.challenge.goal ? 1 : 0) },
        posts: visiblePosts(reelId)
      };
    },

    join(reelId) {
      reel(reelId);
      if (!db.communities[reelId].open) throw new HttpError(409, 'The creator has not opened a community yet');
      db.joined[reelId] = true; save();
      return this.community(reelId);
    },

    post(reelId, text, kind = 'progress') {
      reel(reelId);
      const clean = String(text || '').trim().slice(0, 400);
      if (!clean) throw new HttpError(400, 'Write something first');
      if (!db.joined[reelId]) db.joined[reelId] = true;
      const e = db.entries.find((x) => x.reelId === reelId);
      const badge = kind === 'question' ? 'Question' : kind === 'win' ? 'Win' : e ? `Card ${Math.min(e.progress.known.length + 1, e.cards.length)}/${e.cards.length}` : 'Progress';
      const p = {
        id: uid('post'), alias: db.me.revealed ? db.me.handle : db.me.alias, revealed: db.me.revealed, mine: true,
        badge, kind: ['progress', 'question', 'win'].includes(kind) ? kind : 'progress',
        text: clean, minutesAgo: 0, createdAt: Date.now(), cheers: 0, answers: 0, reports: 0
      };
      db.communities[reelId].posts.unshift(p);
      save();
      return this.community(reelId);
    },

    cheer(reelId, postId) {
      const p = db.communities[reelId]?.posts.find((x) => x.id === postId);
      if (!p) throw new HttpError(404, 'Post not found');
      db.cheered = db.cheered || {};
      if (db.cheered[postId]) { delete db.cheered[postId]; p.cheers -= 1; } else { db.cheered[postId] = true; p.cheers += 1; }
      save();
      return this.community(reelId);
    },

    report(reelId, postId) {
      const p = db.communities[reelId]?.posts.find((x) => x.id === postId);
      if (!p) throw new HttpError(404, 'Post not found');
      db.reported = db.reported || {};
      if (!db.reported[postId]) { db.reported[postId] = true; p.reports += 1; }
      save();
      return this.community(reelId);
    },

    logSolve(reelId) {
      reel(reelId);
      const goal = db.communities[reelId].challenge.goal;
      db.solves[reelId] = Math.min(goal, (db.solves[reelId] || 0) + 1);
      save();
      return this.community(reelId);
    },

    // Creator view: counts only. Never identities.
    insights(reelId = REELS.find((r) => r.creator === CREATOR_DEMO).id) {
      const r = reel(reelId);
      const logs = db.sparkLog.filter((l) => l.reelId === reelId);
      const total = sparkCount(reelId);
      const modes = { learn: 0, try: 0, build: 0 };
      Object.keys(modes).forEach((m) => { modes[m] = Math.round(r.base.sparks * r.base.modes[m]) + logs.filter((l) => l.mode === m).length; });
      const sum = modes.learn + modes.try + modes.build;
      const c = db.communities[reelId];
      return {
        reel: { id: r.id, title: r.title, creator: r.creator, topic: r.topic, scene: r.scene },
        total,
        lastHour: r.base.lastHour + logs.filter((l) => Date.now() - l.at < HOUR).length,
        modes: Object.fromEntries(Object.entries(modes).map(([k, v]) => [k, { count: v, pct: Math.round((v / sum) * 100) }])),
        community: { open: c.open, members: memberCount(reelId), settings: c.settings, threshold: 1000, eligible: total >= 1000 }
      };
    },

    creatorReels() {
      return REELS.map((r) => ({ id: r.id, title: r.title, creator: r.creator, sparks: sparkCount(r.id) }));
    },

    openCommunity(reelId, settings = {}) {
      reel(reelId);
      const c = db.communities[reelId];
      if (sparkCount(reelId) < 1000) throw new HttpError(409, 'Communities unlock at 1,000 Sparks');
      c.open = true;
      if (!c.baseMembers) c.baseMembers = Math.round(sparkCount(reelId) * 0.6);
      Object.assign(c.settings, pick(settings));
      save();
      return this.insights(reelId);
    },

    communitySettings(reelId, settings) {
      reel(reelId);
      Object.assign(db.communities[reelId].settings, pick(settings));
      save();
      return this.insights(reelId);
    }
  };
}

function pick(s) {
  const out = {};
  if (s.weekly != null) out.weekly = !!s.weekly;
  if (s.autoHide != null) out.autoHide = !!s.autoHide;
  return out;
}
