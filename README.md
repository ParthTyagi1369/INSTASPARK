# INSTASPARK

*Spark — Don't Save the Reel. Start It.*

**ProdVerse · Tech Unbound · Theme 02: Social Media, Build Inside the City**

Spark turns educational short-form content into something users can actively learn, try, or build. Instead of simply bookmarking a reel, users can create a learning path, review flashcards, plan focus sessions, track progress in a Notebook, and participate in topic-based communities.

> **Project status:** MVP / prototype. The current learning engine is deterministic and works without paid AI APIs. Authentication, multi-user data isolation, production persistence, and background notifications are not yet implemented.

## Features

- **Spark workflow:** turn a reel into a Learn, Try, or Build activity.
- **Learning summaries and paths:** generate structured next steps from seeded transcripts and concepts.
- **Flashcards:** review concepts with interactive cards.
- **Focus sessions:** track practice sessions and progress.
- **Notebook:** organize Sparks and revisit learning activities.
- **Community:** sample anonymous posts, cheers, challenges, and reporting workflows.
- **Creator view:** display aggregate demo insights.
- **Offline fallback:** when the API is unavailable, the browser can use the shared service layer with local storage.

## Tech stack

- React 19, React Router, Vite
- Framer Motion and Lucide React
- Node.js and Express 5
- Shared JavaScript engine and service layer
- JSON-file persistence for the local demo; browser `localStorage` fallback

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000/api

To demo on a phone, run `npm run dev` and open `http://<your-laptop-IP>:5173` on the same Wi-Fi.

Useful scripts:

| Command                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Run the API server and Vite development server together |
| `npm run build`        | Build the frontend                                      |
| `npm run build:static` | Build the backend-free version                          |
| `npm start`            | Build the frontend and serve the app through Express    |
| `npm run reset`        | Reset local demo data                                   |

## Deploy to Vercel

Import this repository into Vercel or deploy it with the Vercel CLI. The included `vercel.json` builds the backend-free static version. App data is stored in each visitor's browser and is not shared with the local Express API.

## Project structure

```text
client/
  index.html
  src/
    pages/       Feed, Notebook, Flashcards, Community, Creator, etc.
    App.jsx
    api.js
    main.jsx
    scenes.jsx
    styles.css
    ui.jsx
server/
  index.js       Express API
  reset.js       Local demo data reset
shared/
  engine.js      Deterministic learning content engine
  seed.js        Demo content and sample data
  service.js     Shared application/business logic
package.json
package-lock.json
vite.config.js
```

## Current limitations

This repository contains an MVP, not a production-ready multi-user service:

- The learning engine uses deterministic transcript scoring and predefined concepts; it does not currently call an LLM.
- The server uses a local JSON data file. It is intended for a single-user demo, not concurrent production traffic.
- Authentication and per-user authorization are not implemented.
- Community moderation is a prototype workflow and needs abuse prevention and human review.
- Reminders depend on the app being open; reliable background push delivery is not implemented.
- Seed content and metrics are demonstration data, not live platform analytics.
- The API's demo reset route must be disabled or protected before public deployment.

## Before deploying publicly

1. Add authentication and enforce user-level authorization on every personal resource.
2. Replace JSON-file persistence with a managed database such as PostgreSQL.
3. Restrict CORS, validate request bodies, rate-limit endpoints, and protect administrative routes.
4. Add moderation controls and audit trails for community reports.
5. Implement reliable scheduled notifications if background reminders are required.
6. Review privacy, terms, accessibility, and content licensing requirements.

## Contributing

Issues and pull requests are welcome. For substantial changes, open an issue first to discuss the proposed implementation.

## License

No license has been specified. All rights remain with the repository owner unless a license is added.

## What you can do

| Feature (from the pitch)                               | Where in the app                                                                               |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| **Spark it**: one question (Learn / Try / Build)       | Feed → Spark button → bottom sheet                                                             |
| **Smart summary**: explains the reel and shapes a path | Generated plan screen with summary, key ideas and path                                         |
| **Flashcards**                                         | Swipeable 3D flip cards (swipe right = got it, left = again, or use ← → keys)                  |
| **Timer + reminders**                                  | Begin screen with a dial and daily reminder, then a live focus timer                           |
| **Export as a doc**                                    | Export screen: download Markdown or Save as PDF                                                |
| **The Notebook**                                       | A library grouped by topic, with progress, streaks and an "Up next" card                       |
| **Begin or Bury**                                      | Bury shows a wilting plant (one tap, never blocks)                                             |
| **See who else Sparked**                               | Spark count → community preview                                                                |
| **Community**                                          | Anonymous by default, reveal toggle, weekly challenge, posts, cheers, reporting with auto-hide |
| **Creator view**                                       | Profile tab: counts only (never identities), unlocks at 1,000 Sparks, moderation settings      |

Every reel is a small live animation that teaches the same idea (the sliding window actually slides, the kerning tightens, the email types itself), so the demo needs no video files.

---

## Architecture

```
spark-app/
├─ shared/          ← used by BOTH the server and the browser
│  ├─ seed.js       reels, transcripts, concepts, seeded communities
│  ├─ engine.js     Spark AI (offline): summary + flashcards + plan
│  └─ service.js    all business logic (spark, notebook, sessions, community, creator)
├─ server/
│  ├─ index.js      Express REST API, persists to server/data/db.json
│  └─ reset.js
└─ client/          React 19 + Vite + Framer Motion + React Router
   └─ src/
      ├─ api.js     calls the API; falls back to running shared/service.js in the browser
      ├─ ui.jsx     design system pieces (SparkIcon, Sheet, Ring, Toggle, toasts, confetti…)
      ├─ scenes.jsx animated reel scenes + cover art
      └─ pages/     Feed, Summary, Flashcards, Begin, Focus, Bury, Notebook, Entry,
                    Export, WhoSparked, Community, Creator, Search
```

**Offline fallback.** If the backend isn't running, the frontend runs the same `shared/service.js` in the browser with `localStorage`. The demo never breaks on stage. The sidebar shows which mode is active.

### Spark AI without a paid API

`shared/engine.js` is a small, deterministic engine:

1. **Extractive summary.** It scores each transcript sentence by word frequency, reel keywords and position (hook and takeaway lines get a boost), then keeps the best two in reading order.
2. **Path builder.** It turns the reel's concepts into a plan that depends on the choice:
   - **Learn it**: flashcards in pairs → mixed review → spaced review (+3 days)
   - **Try it**: one hands-on task per day → share your result
   - **Build on it**: understand → apply → ship → get feedback
3. **Progress.** Knowing a card completes the plan steps it belongs to. A focus session completes the next step and updates your streak.

_Upgrade path, still free:_ swap `summarize()` for a local model through [Ollama](https://ollama.com) or Transformers.js. The rest of the app stays the same.

### Reminders

Reminders fire while the app is open, as an in-app toast with a **Begin** button. If notifications are allowed, they also show as a browser notification. No push server or paid service is needed. A service worker would make them work in the background.

---

## API

| Method     | Path                                            | Purpose                                                           |
| ---------- | ----------------------------------------------- | ----------------------------------------------------------------- |
| GET        | `/api/feed`                                     | Reels with Spark counts and your Spark status                     |
| POST       | `/api/reels/:id/like`                           | `{ liked }`                                                       |
| POST       | `/api/reels/:id/spark`                          | `{ mode: learn \| try \| build }` → creates a Notebook entry      |
| GET        | `/api/notebook`                                 | Your Sparks with stats and the next step                          |
| GET        | `/api/notebook/:id`                             | One Spark                                                         |
| PATCH      | `/api/notebook/:id/schedule`                    | `{ minutes, time, reminder }`                                     |
| POST       | `/api/notebook/:id/cards/:index`                | `{ known }`                                                       |
| POST       | `/api/notebook/:id/sessions`                    | `{ minutes }` → completes next step, updates streak               |
| DELETE     | `/api/notebook/:id`                             | Bury                                                              |
| GET        | `/api/communities/:reelId`                      | Community (posts with 3+ reports are hidden when auto-hide is on) |
| POST       | `/api/communities/:reelId/join`                 | Join anonymously                                                  |
| POST       | `/api/communities/:reelId/posts`                | `{ text, kind: progress \| question \| win }`                     |
| POST       | `/api/communities/:reelId/posts/:postId/cheer`  | Toggle cheer                                                      |
| POST       | `/api/communities/:reelId/posts/:postId/report` | Report                                                            |
| POST       | `/api/communities/:reelId/solves`               | Log a challenge solve                                             |
| GET/PATCH  | `/api/me`                                       | Reveal or hide your profile                                       |
| GET        | `/api/creator/insights/:reelId`                 | Counts and choice breakdown only, never identities                |
| POST/PATCH | `/api/creator/insights/:reelId/community`       | Open a community / change settings                                |
| POST       | `/api/reset`                                    | Reset demo data                                                   |

---

## Rules we hold ourselves to (built in)

- Everything is opt-in. Sparking is private and lands only in your Notebook.
- Anonymity is the default (`Spark #2048`). Revealing yourself is a toggle you control.
- Creators see counts, not identities. The insights endpoint never returns users.
- Reminders are set by you and can be switched off per Spark.
- Communities have reporting. Three reports auto-hide a post until it is reviewed.
- Nothing ever lands in your DMs.

## 90-second demo script

1. Feed → tap **Spark** on the sliding-window reel → pick **Learn it**.
2. Watch the plan get built → open **5 flashcards** → swipe through.
3. **Plan a practice session** → **Begin now** → tap _Demo: jump to the last 3 seconds_ → streak.
4. In the Spark, open **Community** → **Join anonymously** → post progress, toggle reveal.
5. Notebook → open a Spark → **Bury** (the plant).
6. Profile tab → creator mode → switch to `@riya.builds` → **Open community** at 2,290 Sparks.
