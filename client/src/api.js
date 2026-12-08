// API client. Talks to the Express backend; if it is not running (or this is the
// static build), it runs the very same service in the browser with localStorage.
import { createService } from '@shared/service.js';

const KEY = 'spark-db-v1';
const localStore = {
  load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage blocked: keep in memory */ } }
};

let local = null;
const getLocal = () => (local ||= createService(localStore));

let modePromise = null;
export function detectMode() {
  if (import.meta.env.MODE === 'static') return Promise.resolve('offline');
  if (!modePromise) {
    modePromise = (async () => {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1500);
        const res = await fetch('/api/health', { signal: ctrl.signal });
        clearTimeout(t);
        if (!res.ok) throw new Error('down');
        const body = await res.json();
        return body.ok ? 'server' : 'offline';
      } catch {
        return 'offline';
      }
    })();
  }
  return modePromise;
}

async function call(method, path, body, localFn) {
  const mode = await detectMode();
  if (mode === 'offline') {
    try {
      return structuredClone(localFn(getLocal()));
    } catch (e) {
      throw new Error(e.message || 'Something went wrong');
    }
  }
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  me: () => call('GET', '/me', null, (s) => s.me()),
  setReveal: (revealed) => call('PATCH', '/me', { revealed }, (s) => s.setReveal(revealed)),

  feed: () => call('GET', '/feed', null, (s) => s.feed()),
  like: (id, liked) => call('POST', `/reels/${id}/like`, { liked }, (s) => s.like(id, liked)),
  spark: (id, mode) => call('POST', `/reels/${id}/spark`, { mode }, (s) => s.spark(id, mode)),

  notebook: () => call('GET', '/notebook', null, (s) => s.notebook()),
  entry: (id) => call('GET', `/notebook/${id}`, null, (s) => s.entry(id)),
  schedule: (id, patch) => call('PATCH', `/notebook/${id}/schedule`, patch, (s) => s.schedule(id, patch)),
  markCard: (id, i, known) => call('POST', `/notebook/${id}/cards/${i}`, { known }, (s) => s.markCard(id, i, known)),
  completeSession: (id, minutes) => call('POST', `/notebook/${id}/sessions`, { minutes }, (s) => s.completeSession(id, minutes)),
  bury: (id) => call('DELETE', `/notebook/${id}`, null, (s) => s.bury(id)),

  community: (reelId) => call('GET', `/communities/${reelId}`, null, (s) => s.community(reelId)),
  join: (reelId) => call('POST', `/communities/${reelId}/join`, {}, (s) => s.join(reelId)),
  post: (reelId, text, kind) => call('POST', `/communities/${reelId}/posts`, { text, kind }, (s) => s.post(reelId, text, kind)),
  cheer: (reelId, postId) => call('POST', `/communities/${reelId}/posts/${postId}/cheer`, {}, (s) => s.cheer(reelId, postId)),
  report: (reelId, postId) => call('POST', `/communities/${reelId}/posts/${postId}/report`, {}, (s) => s.report(reelId, postId)),
  logSolve: (reelId) => call('POST', `/communities/${reelId}/solves`, {}, (s) => s.logSolve(reelId)),

  creatorReels: () => call('GET', '/creator/reels', null, (s) => s.creatorReels()),
  insights: (reelId) => call('GET', `/creator/insights/${reelId}`, null, (s) => s.insights(reelId)),
  openCommunity: (reelId, settings) => call('POST', `/creator/insights/${reelId}/community`, settings, (s) => s.openCommunity(reelId, settings)),
  communitySettings: (reelId, settings) => call('PATCH', `/creator/insights/${reelId}/community`, settings, (s) => s.communitySettings(reelId, settings)),

  reset: () => call('POST', '/reset', {}, (s) => s.reset())
};
