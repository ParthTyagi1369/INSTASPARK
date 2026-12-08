// Spark API — Express + a JSON file. Free, no external services.
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createService, HttpError } from '../shared/service.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(here, 'data', 'db.json');
const DIST = path.join(here, '..', 'dist');
const PORT = Number(process.env.PORT) || 4000;

const store = {
  load() {
    try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch { return null; }
  },
  save(db) {
    fs.mkdirSync(path.dirname(DATA), { recursive: true });
    fs.writeFileSync(DATA, JSON.stringify(db, null, 2));
  }
};

const svc = createService(store);
const app = express();
app.use(cors());
app.use(express.json({ limit: '50kb' }));

// tiny helper: run a service call and send JSON, with clean errors
const h = (fn) => (req, res) => {
  try {
    res.json(fn(req));
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: err.message || 'Something went wrong' });
  }
};

const api = express.Router();
api.get('/health', h(() => ({ ok: true, engine: 'spark-offline-v1' })));

api.get('/me', h(() => svc.me()));
api.patch('/me', h((r) => svc.setReveal(r.body.revealed)));

api.get('/feed', h(() => svc.feed()));
api.post('/reels/:id/like', h((r) => svc.like(r.params.id, r.body.liked)));
api.post('/reels/:id/spark', h((r) => svc.spark(r.params.id, r.body.mode)));

api.get('/notebook', h(() => svc.notebook()));
api.get('/notebook/:id', h((r) => svc.entry(r.params.id)));
api.patch('/notebook/:id/schedule', h((r) => svc.schedule(r.params.id, r.body || {})));
api.post('/notebook/:id/cards/:index', h((r) => svc.markCard(r.params.id, Number(r.params.index), r.body.known)));
api.post('/notebook/:id/sessions', h((r) => svc.completeSession(r.params.id, r.body.minutes)));
api.delete('/notebook/:id', h((r) => svc.bury(r.params.id)));

api.get('/communities/:reelId', h((r) => svc.community(r.params.reelId)));
api.post('/communities/:reelId/join', h((r) => svc.join(r.params.reelId)));
api.post('/communities/:reelId/posts', h((r) => svc.post(r.params.reelId, r.body.text, r.body.kind)));
api.post('/communities/:reelId/posts/:postId/cheer', h((r) => svc.cheer(r.params.reelId, r.params.postId)));
api.post('/communities/:reelId/posts/:postId/report', h((r) => svc.report(r.params.reelId, r.params.postId)));
api.post('/communities/:reelId/solves', h((r) => svc.logSolve(r.params.reelId)));

api.get('/creator/reels', h(() => svc.creatorReels()));
api.get('/creator/insights/:reelId', h((r) => svc.insights(r.params.reelId)));
api.post('/creator/insights/:reelId/community', h((r) => svc.openCommunity(r.params.reelId, r.body || {})));
api.patch('/creator/insights/:reelId/community', h((r) => svc.communitySettings(r.params.reelId, r.body || {})));

api.post('/reset', h(() => svc.reset()));

app.use('/api', api);

// In production (`npm start`) the built frontend is served from /dist.
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

app.listen(PORT, () => console.log(`Spark API on http://localhost:${PORT}/api`));
