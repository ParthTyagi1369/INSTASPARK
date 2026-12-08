// Seed content for the Spark MVP.
// Every reel carries a transcript plus structured "knowledge" that the offline
// Spark engine (shared/engine.js) turns into summaries, flashcards and plans.
// No paid API is involved anywhere.

export const REELS = [
  {
    id: 'dsa-patterns',
    title: '5 DSA patterns that finally clicked',
    creator: 'codewithmeera',
    creatorInitials: 'CM',
    topic: 'DSA',
    scene: 'window',
    duration: 20,
    likes: 48213,
    comments: 612,
    caption: '5 DSA patterns that finally clicked for me. Don\'t save this, Spark it.',
    tags: ['#dsa', '#leetcode', '#placements'],
    base: { sparks: 3147, lastHour: 45, modes: { learn: 0.61, try: 0.27, build: 0.12 } },
    transcript: [
      'Most array and linked list questions are really one of five patterns in disguise.',
      'Sliding window handles any contiguous subarray or substring that has to meet a condition.',
      'Two pointers works on sorted arrays when you need a pair or a partition.',
      'Fast and slow pointers find cycles and middles in linked lists without extra memory.',
      'Prefix sums turn repeated range-sum questions into constant time lookups.',
      'A monotonic stack answers next greater or next smaller element in one pass.',
      'Spot the shape of the question first, then reach for the matching pattern instead of brute force.'
    ],
    keywords: ['pattern', 'window', 'pointers', 'prefix', 'stack', 'array', 'shape'],
    concepts: [
      { name: 'Sliding Window', visual: '2 1 [5 1 3] 2', q: 'When do you reach for it?',
        when: 'The problem asks about a contiguous subarray or substring that must meet a condition.',
        examples: ['Max sum of any k-length subarray', 'Longest substring without repeating characters'],
        template: 'grow right; while the rule breaks: shrink left', at: '0:03' },
      { name: 'Two Pointers', visual: 'L → 1 3 5 8 ← R', q: 'What shape of input gives it away?',
        when: 'A sorted array, or two ends moving toward each other to find a pair or partition.',
        examples: ['Pair with target sum in a sorted array', 'Container with most water'],
        template: 'l = 0, r = n - 1; move the side that helps', at: '0:07' },
      { name: 'Fast and Slow Pointers', visual: 'slow ·   fast ··', q: 'Which problems is it built for?',
        when: 'Linked lists or sequences where you need a cycle, a middle, or a meeting point.',
        examples: ['Detect a cycle in a linked list', 'Find the middle node'],
        template: 'slow = slow.next\nfast = fast.next.next', at: '0:11' },
      { name: 'Prefix Sums', visual: '0 2 3 8 9 12', q: 'What repeated work does it remove?',
        when: 'Many range-sum questions on the same array, or counting subarrays with a given sum.',
        examples: ['Range sum query', 'Subarray sum equals k'],
        template: 'sum(l..r) = pre[r + 1] - pre[l]', at: '0:14' },
      { name: 'Monotonic Stack', visual: '[9 7 4] ← 6', q: 'What question does it answer fast?',
        when: 'For each element, find the next or previous greater or smaller element.',
        examples: ['Next greater element', 'Daily temperatures'],
        template: 'while stack and top < x: pop\npush x', at: '0:17' }
    ]
  },
  {
    id: 'kerning',
    title: 'Kerning in 30 seconds',
    creator: 'design.dose',
    creatorInitials: 'DD',
    topic: 'Design',
    scene: 'kerning',
    duration: 30,
    likes: 21877,
    comments: 288,
    caption: 'Your logo looks "off" because of four letter pairs. Fix them in 30 seconds.',
    tags: ['#typography', '#design'],
    base: { sparks: 1204, lastHour: 12, modes: { learn: 0.38, try: 0.49, build: 0.13 } },
    transcript: [
      'Kerning is the space between one specific pair of letters, not the whole word.',
      'Tracking is the uniform spacing across a full word or line.',
      'Pairs like A V, T o and L Y almost always need tightening.',
      'Optical kerning lets the software judge spacing by shape instead of the font\'s built-in numbers.',
      'Flip your word upside down or squint, and uneven gaps jump out immediately.',
      'Kern the worst pair first, then balance everything around it.'
    ],
    keywords: ['kerning', 'pair', 'spacing', 'tracking', 'optical', 'gaps'],
    concepts: [
      { name: 'Kerning', visual: 'A V → AV', q: 'What exactly does it change?',
        when: 'Space between one specific pair of letters, adjusted pair by pair.',
        examples: ['Tighten "AV" in a logo', 'Fix "To" in a headline'],
        template: 'Fix the worst pair first, then balance the rest', at: '0:04' },
      { name: 'Tracking', visual: 'S P A C E D', q: 'How is it different from kerning?',
        when: 'Uniform spacing applied across a whole word or line.',
        examples: ['Open up all-caps labels', 'Tighten large display text'],
        template: 'Caps: track out. Big headlines: track in.', at: '0:10' },
      { name: 'Optical Kerning', visual: 'metric → optical', q: 'When should you switch it on?',
        when: 'Mixed fonts or awkward pairs where the font\'s built-in metrics look uneven.',
        examples: ['Logos mixing two typefaces', 'Headlines with odd pairs'],
        template: 'Character panel → Kerning → Optical', at: '0:18' },
      { name: 'The Squint Test', visual: 'ɐ ʌ ǝ → flip it', q: 'How do you spot bad spacing fast?',
        when: 'Flip the word upside down or blur your eyes so shapes beat meaning.',
        examples: ['Check a wordmark before export', 'Review a poster headline'],
        template: 'Upside down, squint, then fix the biggest gap', at: '0:24' }
    ]
  },
  {
    id: 'cold-emails',
    title: 'Cold emails that get internship replies',
    creator: 'riya.builds',
    creatorInitials: 'RB',
    topic: 'Career',
    scene: 'typing',
    duration: 25,
    likes: 30542,
    comments: 904,
    caption: 'I sent 40 cold emails and got 9 replies. Here is the exact structure.',
    tags: ['#internships', '#career'],
    base: { sparks: 2290, lastHour: 31, modes: { learn: 0.22, try: 0.31, build: 0.47 } },
    transcript: [
      'A cold email gets opened because of a specific subject line, not a clever one.',
      'Open with one line that shows you know their work.',
      'Add proof of work: a link to something you actually built.',
      'Make one small ask, like a fifteen minute call, never "any opportunity".',
      'Follow up once on day four with a single new detail.',
      'Short, specific and easy to say yes to wins every time.'
    ],
    keywords: ['email', 'specific', 'proof', 'ask', 'follow', 'subject'],
    concepts: [
      { name: 'Specific Subject Line', visual: 'Re: your RAG demo', q: 'What gets the email opened?',
        when: 'Name their product, post or project so it reads like a reply, not a pitch.',
        examples: ['"Loved your talk on vector search"', '"Small fix for your onboarding flow"'],
        template: 'Subject = their thing + your angle', at: '0:03' },
      { name: 'One-line Hook', visual: '1 line · 0 fluff', q: 'How should the email open?',
        when: 'First line proves you looked at their work. No life story.',
        examples: ['Reference a recent launch', 'Quote one line from their blog'],
        template: 'I saw X, and it made me try Y', at: '0:08' },
      { name: 'Proof of Work', visual: 'github.com/you/…', q: 'What replaces a long CV?',
        when: 'One link to something you built that relates to their work.',
        examples: ['A mini clone of their feature', 'A 1-page teardown'],
        template: 'Show, then tell, in one link', at: '0:13' },
      { name: 'Small Ask', visual: '15 min?', q: 'What should you ask for?',
        when: 'A small, specific next step that is easy to accept.',
        examples: ['15-minute call next week', 'Feedback on one project'],
        template: 'One ask. Specific. Easy yes.', at: '0:18' },
      { name: 'Day-4 Follow-up', visual: 'day 0 → day 4', q: 'When and how do you follow up?',
        when: 'Once, on day four, adding one new detail instead of "just checking in".',
        examples: ['Share a new commit', 'Add a quick result or metric'],
        template: 'Follow up once, with something new', at: '0:22' }
    ]
  },
  {
    id: 'mobility',
    title: '10-minute morning mobility',
    creator: 'fit.kabir',
    creatorInitials: 'FK',
    topic: 'Fitness',
    scene: 'breathe',
    duration: 30,
    likes: 15403,
    comments: 197,
    caption: 'Sit all day? Do these five every morning for two weeks.',
    tags: ['#mobility', '#deskjob'],
    base: { sparks: 980, lastHour: 9, modes: { learn: 0.18, try: 0.7, build: 0.12 } },
    transcript: [
      'Ten minutes every morning undoes a surprising amount of sitting.',
      'Start with cat cow to wake up the spine.',
      'The ninety ninety hip switch opens both hips in every direction.',
      'The world\'s greatest stretch hits hips, hamstrings and upper back at once.',
      'Thoracic rotations fix the rounded desk posture.',
      'Finish with a deep squat hold and slow breathing.'
    ],
    keywords: ['minutes', 'spine', 'hips', 'stretch', 'posture', 'breathing'],
    concepts: [
      { name: 'Cat-Cow', visual: '8 slow reps', q: 'What does it wake up?',
        when: 'Spine warm-up: alternate arching and rounding with your breath.',
        examples: ['8 slow reps', 'Breathe in on arch, out on round'],
        template: 'Move with the breath, not faster', at: '0:05' },
      { name: '90/90 Hip Switch', visual: '90° · 90°', q: 'What does it open?',
        when: 'Hip rotation both ways, seated with both knees at 90 degrees.',
        examples: ['10 switches', 'Hands behind for support'],
        template: 'Knees fall side to side, chest tall', at: '0:10' },
      { name: 'World\'s Greatest Stretch', visual: 'lunge + twist', q: 'Why is it called that?',
        when: 'One move for hips, hamstrings and upper back.',
        examples: ['5 per side', 'Elbow to instep, then rotate up'],
        template: 'Lunge, elbow down, twist up', at: '0:16' },
      { name: 'Thoracic Rotation', visual: '↻ upper back', q: 'Which desk problem does it fix?',
        when: 'Rounded upper back from screens and laptops.',
        examples: ['8 per side', 'Side-lying open book'],
        template: 'Rotate from the ribs, not the lower back', at: '0:21' },
      { name: 'Deep Squat Hold', visual: '60 sec', q: 'How do you finish?',
        when: 'A long, relaxed squat with slow nasal breathing.',
        examples: ['Hold 60 seconds', 'Hold a door frame if needed'],
        template: 'Heels down, chest up, breathe slow', at: '0:27' }
    ]
  }
];

const ago = (min) => min;

export const COMMUNITIES = {
  'dsa-patterns': {
    open: true,
    baseMembers: 3112,
    settings: { weekly: true, autoHide: true },
    challenge: { week: 3, title: 'Solve 3 sliding-window problems by Sunday', goal: 3, finished: 412, daysLeft: 5 },
    posts: [
      { id: 'p1', alias: 'Spark #117', revealed: false, badge: 'Card 4/5', kind: 'progress', text: 'Prefix sums finally make sense. Range-sum queries went from time limit exceeded to accepted.', minutesAgo: ago(120), cheers: 24, answers: 0, reports: 0 },
      { id: 'p2', alias: 'riya.builds', revealed: true, badge: 'Question', kind: 'question', text: 'In fast and slow pointers, why does moving one pointer back to the head find the start of the cycle?', minutesAgo: ago(300), cheers: 9, answers: 14, reports: 0 },
      { id: 'p3', alias: 'Spark #903', revealed: false, badge: 'Card 2/5', kind: 'progress', text: 'Day 4. Doing my 20 minutes on the metro every morning.', minutesAgo: ago(480), cheers: 31, answers: 0, reports: 0 },
      { id: 'p4', alias: 'Spark #1440', revealed: false, badge: 'Win', kind: 'win', text: 'Got "longest substring without repeats" in an interview today. Sliding window, first try.', minutesAgo: ago(1440), cheers: 88, answers: 0, reports: 0 },
      { id: 'p5', alias: 'Spark #66', revealed: false, badge: 'Promo', kind: 'progress', text: 'DM me for paid leetcode answers, cheap!!!', minutesAgo: ago(60), cheers: 0, answers: 0, reports: 2 }
    ]
  },
  'kerning': {
    open: true,
    baseMembers: 1188,
    settings: { weekly: true, autoHide: true },
    challenge: { week: 1, title: 'Re-kern one logo you love and post the before/after', goal: 1, finished: 96, daysLeft: 6 },
    posts: [
      { id: 'k1', alias: 'Spark #42', revealed: false, badge: 'Win', kind: 'win', text: 'Fixed the AV in our club logo. It finally looks expensive.', minutesAgo: ago(90), cheers: 17, answers: 0, reports: 0 }
    ]
  },
  'cold-emails': {
    open: false,
    baseMembers: 0,
    settings: { weekly: true, autoHide: true },
    challenge: { week: 1, title: 'Send 3 specific cold emails this week', goal: 3, finished: 0, daysLeft: 7 },
    posts: []
  },
  'mobility': {
    open: false,
    baseMembers: 0,
    settings: { weekly: true, autoHide: true },
    challenge: { week: 1, title: 'Seven mornings in a row', goal: 7, finished: 0, daysLeft: 7 },
    posts: []
  }
};

export const CREATOR_DEMO = 'codewithmeera';
