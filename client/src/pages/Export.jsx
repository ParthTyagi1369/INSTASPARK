import { useParams } from 'react-router-dom';
import { Download, Printer, Copy } from 'lucide-react';

const STATIC = import.meta.env.MODE === 'static';
import { api } from '../api.js';
import { exportMarkdown } from '@shared/engine.js';
import { TopBar, MODES, SparkIcon, useApi, useToast, fmtTime, ErrorState, Skeleton } from '../ui.jsx';

export default function Export() {
  const { id } = useParams();
  const toast = useToast();
  const { data: e, error, reload } = useApi(() => api.entry(id), [id]);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!e) return <div style={{ padding: 16 }}><Skeleton h={500} r={20} /></div>;

  const download = () => {
    const blob = new Blob([exportMarkdown(e, e.reel)], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${e.reel.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Markdown downloaded');
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(exportMarkdown(e, e.reel)); toast('Copied. Paste it into Docs or Notion.'); }
    catch { toast('Copy is blocked here. Run the app locally to export.'); }
  };

  return (
    <>
      <TopBar title="Export" sub="PDF or Markdown" back={`/notebook/${id}`} />
      <div style={{ padding: '4px 16px 130px', background: 'var(--surface)', flex: 1 }}>
        <article className="doc card" style={{ padding: '26px 22px', borderRadius: 16 }}>
          <div className="row gap-8" style={{ marginBottom: 14 }}><SparkIcon size={18} /><span className="eyebrow" style={{ color: 'var(--blue-ink)' }}>Spark · {MODES[e.mode].label}</span></div>
          <h1 className="title-lg" style={{ marginBottom: 4 }}>{e.reel.title}</h1>
          <div className="small muted" style={{ marginBottom: 18 }}>From @{e.reel.creator} · daily at {fmtTime(e.schedule.time)} for {e.schedule.minutes} min</div>

          <h2 className="title-md" style={{ margin: '0 0 6px' }}>Summary</h2>
          <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.6, color: '#344054' }}>{e.summary}</p>

          <h2 className="title-md" style={{ margin: '0 0 8px' }}>Flashcards</h2>
          <div className="stack gap-10" style={{ marginBottom: 18 }}>
            {e.cards.map((c) => (
              <div key={c.i} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--line)', breakInside: 'avoid' }}>
                <b style={{ fontSize: 14 }}>{c.i + 1}. {c.title}</b>
                <div className="small" style={{ color: '#344054', margin: '4px 0' }}>{c.when}</div>
                <div className="tiny muted">Try it on: {c.examples.join(' · ')}</div>
                <div className="mono tiny" style={{ marginTop: 6, color: 'var(--pink-ink)', whiteSpace: 'pre-line' }}>{c.template}</div>
              </div>
            ))}
          </div>

          <h2 className="title-md" style={{ margin: '0 0 8px' }}>Plan</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.7 }}>
            {e.plan.map((p) => <li key={p.id} style={{ color: p.done ? 'var(--text-2)' : 'var(--text)' }}>{p.done ? '✓ ' : ''}{p.label} <span className="muted">— {p.detail}</span></li>)}
          </ul>
        </article>
      </div>
      <div className="no-print" style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 'auto', padding: '12px 16px 20px', background: 'rgba(255,255,255,.94)', backdropFilter: 'blur(14px)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {STATIC ? (
          <button className="btn btn-primary" style={{ gridColumn: 'span 2' }} onClick={copy}><Copy size={18} /> Copy as Markdown</button>
        ) : (
          <>
            <button className="btn btn-outline" onClick={download}><Download size={18} /> Markdown</button>
            <button className="btn btn-primary" onClick={() => window.print()}><Printer size={18} /> Save as PDF</button>
          </>
        )}
      </div>
    </>
  );
}
