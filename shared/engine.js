// Spark AI — an offline, free engine. No paid API, no network.
// 1. Extractive summary: scores transcript sentences by keyword frequency,
//    reel keywords and position, then keeps the best ones in reading order.
// 2. Path builder: turns the reel's concepts into flashcards, tasks or a
//    roadmap depending on how the person wants to pursue it.

const STOP = new Set(('a an and are as at be but by for from has have if in into is it its of on or that the their them then there these this to was were will with you your not one any all every so than like out up when how what which who why can just more most very').split(' '));

const words = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));

export function summarize(sentences, keywords = [], keep = 2) {
  const freq = new Map();
  sentences.forEach((s) => words(s).forEach((w) => freq.set(w, (freq.get(w) || 0) + 1)));
  const kw = keywords.map((k) => k.toLowerCase());
  const scored = sentences.map((s, i) => {
    const ws = words(s);
    let score = ws.reduce((acc, w) => acc + (freq.get(w) || 0), 0) / Math.max(ws.length, 1);
    score += ws.filter((w) => kw.some((k) => w.startsWith(k))).length * 0.9;
    if (i === 0) score += 1.2; // hook sentence
    if (i === sentences.length - 1) score += 1.0; // takeaway sentence
    return { s, i, score };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, keep).sort((a, b) => a.i - b.i).map((x) => x.s).join(' ');
}

const DAY = 86400000;
const chunk = (arr, n) => arr.reduce((acc, x, i) => (i % n ? acc[acc.length - 1].push(x) : acc.push([x]), acc), []);

export function buildPlan(reel, mode) {
  const c = reel.concepts;
  if (mode === 'learn') {
    const groups = chunk(c.map((x, i) => ({ ...x, i })), 2);
    const items = groups.map((g, d) => ({
      label: g.length > 1 ? `Cards ${g[0].i + 1}–${g[g.length - 1].i + 1} · ${g.map((x) => x.name).join(', ')}` : `Card ${g[0].i + 1} · ${g[0].name}`,
      detail: 'Flip, recall, then say it out loud', dayOffset: d, cards: g.map((x) => x.i)
    }));
    items.push({ label: 'Mixed review · all cards', detail: 'Shuffle every card once', dayOffset: groups.length, cards: c.map((_, i) => i) });
    items.push({ label: 'Spaced review', detail: 'Only the cards you missed', dayOffset: groups.length + 3, cards: [] });
    return items;
  }
  if (mode === 'try') {
    const items = c.map((x, i) => ({ label: `Try: ${x.name}`, detail: x.examples[0], dayOffset: i, cards: [i] }));
    items.push({ label: 'Show your result', detail: 'Post a before/after in the community', dayOffset: c.length, cards: [] });
    return items;
  }
  // build
  return [
    { label: 'Understand the core idea', detail: c.slice(0, 2).map((x) => x.name).join(' + '), dayOffset: 0, cards: [0, 1] },
    { label: 'Apply it to your own work', detail: c[2] ? `Use ${c[2].name} on something real` : 'Use it on something real', dayOffset: 2, cards: [2] },
    { label: 'Ship something public', detail: 'A post, repo or demo others can see', dayOffset: 5, cards: [] },
    { label: 'Get feedback', detail: 'Share it in the community', dayOffset: 7, cards: [] }
  ];
}

export function buildCards(reel) {
  return reel.concepts.map((x, i) => ({
    i, title: x.name, q: x.q, visual: x.visual, when: x.when, examples: x.examples, template: x.template, at: x.at
  }));
}

const TOOLS = {
  learn: ['cards', 'slot', 'export'],
  try: ['slot', 'cards', 'export'],
  build: ['roadmap', 'export', 'cards']
};

export function generateSpark(reel, mode, now = Date.now()) {
  const plan = buildPlan(reel, mode).map((p, idx) => ({ id: `s${idx + 1}`, ...p, due: now + p.dayOffset * DAY, done: false }));
  return {
    reelId: reel.id,
    mode,
    createdAt: now,
    summary: summarize(reel.transcript, reel.keywords, 2),
    keyIdeas: reel.concepts.map((x) => x.name),
    cards: buildCards(reel),
    plan,
    tools: TOOLS[mode],
    schedule: { minutes: mode === 'try' ? 10 : 20, time: '21:00', reminder: true },
    progress: { known: [], sessions: 0, minutes: 0, streak: 0, lastSessionDay: null }
  };
}

export function exportMarkdown(entry, reel) {
  const modeName = { learn: 'Learn it', try: 'Try it', build: 'Build on it' }[entry.mode];
  const lines = [
    `# ${reel.title}`,
    `_Sparked from @${reel.creator} · ${modeName}_`,
    '',
    '## Summary',
    entry.summary,
    '',
    '## Key ideas',
    ...entry.keyIdeas.map((k) => `- ${k}`),
    '',
    '## Flashcards',
    ...entry.cards.flatMap((c) => [`### ${c.i + 1}. ${c.title}`, `**${c.q}** ${c.when}`, ...c.examples.map((e) => `- ${e}`), '', '```', c.template, '```', '']),
    '## Plan',
    ...entry.plan.map((p) => `- [${p.done ? 'x' : ' '}] ${p.label} — ${p.detail}`),
    '',
    `Daily at ${entry.schedule.time} for ${entry.schedule.minutes} min.`
  ];
  return lines.join('\n');
}
