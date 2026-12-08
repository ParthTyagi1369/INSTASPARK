import { useEffect, useRef, useState } from 'react';
import { Routes, Route, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, Search as SearchIcon, Clapperboard, User, BellRing, RotateCcw } from 'lucide-react';
import { api, detectMode } from './api.js';
import { SparkIcon, ToastProvider, ToastHost, useToast, fmtTime } from './ui.jsx';
import Feed from './pages/Feed.jsx';
import Summary from './pages/Summary.jsx';
import Flashcards from './pages/Flashcards.jsx';
import Begin from './pages/Begin.jsx';
import Focus from './pages/Focus.jsx';
import Bury from './pages/Bury.jsx';
import Notebook from './pages/Notebook.jsx';
import Entry from './pages/Entry.jsx';
import Export from './pages/Export.jsx';
import WhoSparked from './pages/WhoSparked.jsx';
import Community from './pages/Community.jsx';
import Creator from './pages/Creator.jsx';
import Search from './pages/Search.jsx';

const TAB_ROUTES = ['/', '/search', '/notebook', '/creator'];

function NotebookIcon({ size = 26, filled }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.9} strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" />
      <path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path d="M12 6.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" fill={filled ? '#fff' : 'currentColor'} stroke="none" />
    </svg>
  );
}

function TabBar({ hasNew }) {
  const { pathname } = useLocation();
  const tab = (to, label, icon) => {
    const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
    return (
      <NavLink to={to} aria-label={label} className={`tab${active ? ' active' : ''}`}>
        {icon(active)}
        {active && <motion.span layoutId="tab-ind" className="indicator" />}
      </NavLink>
    );
  };
  return (
    <nav className="tabbar" aria-label="Main">
      {tab('/', 'Home', (a) => <Home size={26} strokeWidth={a ? 2.4 : 1.9} fill={a ? 'currentColor' : 'none'} />)}
      {tab('/search', 'Search', (a) => <SearchIcon size={26} strokeWidth={a ? 2.6 : 1.9} />)}
      <button className="tab" aria-label="Reels" onClick={() => document.querySelector('.screen')?.scrollTo({ top: 0, behavior: 'smooth' })} style={{ border: 0, background: 'none' }}>
        <Clapperboard size={26} strokeWidth={1.9} />
      </button>
      {tab('/notebook', 'Notebook', (a) => (
        <span style={{ position: 'relative', display: 'flex' }}>
          <NotebookIcon filled={a} />
          {hasNew && !a && <span className="badge" style={{ top: -2, right: -4 }} />}
        </span>
      ))}
      {tab('/creator', 'Profile and creator mode', (a) => (
        <span className="tone-blue" style={{ width: 28, height: 28, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, boxShadow: a ? '0 0 0 2px #fff, 0 0 0 4px #3A5A8C' : 'none' }}>
          <User size={15} strokeWidth={2.4} />
        </span>
      ))}
    </nav>
  );
}

// Checks reminders while the app is open: in-app toast + a browser notification if allowed. Free, no push server.
function useReminders() {
  const toast = useToast();
  const nav = useNavigate();
  const fired = useRef(new Set());
  useEffect(() => {
    const check = async () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      let list = [];
      try { list = await api.notebook(); } catch { return; }
      list.filter((e) => e.schedule.reminder && e.schedule.time === hhmm && e.next).forEach((e) => {
        const key = `${e.id}-${now.toDateString()}`;
        if (fired.current.has(key)) return;
        fired.current.add(key);
        const msg = `Your ${e.schedule.minutes}-min slot: ${e.reel.title}`;
        toast(msg, { icon: <BellRing size={16} />, duration: 8000, action: { label: 'Begin', onClick: () => nav(`/focus/${e.id}`) } });
        try { if (Notification?.permission === 'granted') new Notification('Spark', { body: `${msg}. Next: ${e.next.label}` }); } catch { /* unsupported */ }
      });
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [toast, nav]);
}

function Shell() {
  const location = useLocation();
  const showTabs = TAB_ROUTES.includes(location.pathname.replace(/\/$/, '') || '/');
  const [hasNew, setHasNew] = useState(false);
  useReminders();
  useEffect(() => {
    const on = () => setHasNew(true);
    window.addEventListener('spark:new', on);
    return () => window.removeEventListener('spark:new', on);
  }, []);
  useEffect(() => { if (location.pathname.startsWith('/notebook')) setHasNew(false); }, [location.pathname]);
  // a new screen always starts at the top
  useEffect(() => { document.querySelector('.screen')?.scrollTo(0, 0); }, [location.pathname]);

  return (
    <div className="phone">
      <main className="screen">
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => document.querySelector('.screen')?.scrollTo(0, 0)}>
          <motion.div key={location.pathname} className="page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}>
            <Routes location={location}>
              <Route path="/" element={<Feed />} />
              <Route path="/search" element={<Search />} />
              <Route path="/spark/:id" element={<Summary />} />
              <Route path="/notebook" element={<Notebook />} />
              <Route path="/notebook/:id" element={<Entry />} />
              <Route path="/notebook/:id/cards" element={<Flashcards />} />
              <Route path="/notebook/:id/begin" element={<Begin />} />
              <Route path="/notebook/:id/bury" element={<Bury />} />
              <Route path="/notebook/:id/export" element={<Export />} />
              <Route path="/focus/:id" element={<Focus />} />
              <Route path="/reel/:id/sparked" element={<WhoSparked />} />
              <Route path="/community/:reelId" element={<Community />} />
              <Route path="/creator" element={<Creator />} />
              <Route path="*" element={<Feed />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      {showTabs && <TabBar hasNew={hasNew} />}
      <ToastHost />
    </div>
  );
}

function Side() {
  const [mode, setMode] = useState(null);
  const [arm, setArm] = useState(false);
  useEffect(() => { detectMode().then(setMode); }, []);
  const reset = async () => {
    if (!arm) { setArm(true); setTimeout(() => setArm(false), 3000); return; }
    await api.reset();
    try { localStorage.removeItem('spark-tip-seen'); } catch { /* ignore */ }
    location.reload();
  };
  return (
    <aside className="side">
      <div className="brand"><SparkIcon size={28} /> Spark</div>
      <h1>Don't save the reel. <em>Start it.</em></h1>
      <p>Spark replaces the Save button. One tap turns a reel into a plan you actually pursue, with a Notebook, reminders and an anonymous community.</p>
      <ol>
        <li><span className="num">1</span><span>Tap <b>Spark</b> on the sliding-window reel and pick <b>Learn it</b>.</span></li>
        <li><span className="num">2</span><span>Swipe through the <b>flashcards</b>, then <b>Begin</b> a timed session.</span></li>
        <li><span className="num">3</span><span>Open <b>See who Sparked</b> and join the community anonymously.</span></li>
        <li><span className="num">4</span><span>Try <b>Bury</b> on a Spark, and open <b>creator mode</b> from the profile tab.</span></li>
      </ol>
      <div className="status">
        <span className="pill-status"><span className={`dot${mode === 'offline' ? ' off' : ''}`} />{mode === 'server' ? 'Backend connected · Express + JSON' : mode === 'offline' ? 'Offline mode · saved in this browser' : 'Connecting…'}</span>
        <span className="pill-status">Spark AI runs offline · no paid APIs</span>
        <button className="pill-status" onClick={reset} style={{ cursor: 'pointer' }}><RotateCcw size={14} /> {arm ? 'Tap again to reset' : 'Reset demo'}</button>
      </div>
      <p className="tiny muted">Reminders fire at your chosen time (e.g. {fmtTime('21:00')}) while the app is open.</p>
    </aside>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <div className="stage">
        <span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
        <Side />
        <Shell />
      </div>
    </ToastProvider>
  );
}
