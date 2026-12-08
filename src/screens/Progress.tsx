import { format, parseISO } from 'date-fns';
import { da } from 'date-fns/locale';
import { useState } from 'react';
import { EX_BY_ID } from '../data/exercises';
import { sessionProgress } from '../logic/generator';
import { useStore } from '../store/useStore';
import { IFire } from '../components/Icons';
import { ProgressBar, ProgressRing } from '../components/ui';
import { weekStreak } from './Home';

export default function Progress() {
  const { sessions, history, profile } = useStore();
  const done = sessions.filter((s) => s.completedAt);
  const totalSets = sessions.reduce((a, s) => a + sessionProgress(s).total, 0);
  const doneSets = sessions.reduce((a, s) => a + sessionProgress(s).done, 0);

  const weeks = Array.from({ length: profile?.weeks ?? 0 }, (_, i) => i + 1).map((w) => {
    const ws = sessions.filter((s) => s.week === w);
    return { w, planned: ws.length, done: ws.filter((s) => s.completedAt).length };
  });
  const maxPlanned = Math.max(1, ...weeks.map((w) => w.planned));

  // Vægthistorik pr. øvelse
  const byEx = new Map<string, { date: string; max: number }[]>();
  for (const h of [...history].sort((a, b) => a.date.localeCompare(b.date))) {
    for (const e of h.exercises) {
      const nums = e.weights.map(Number).filter((n) => n > 0);
      if (!nums.length) continue;
      const arr = byEx.get(e.exId) ?? [];
      arr.push({ date: h.date, max: Math.max(...nums) });
      byEx.set(e.exId, arr);
    }
  }
  const exIds = [...byEx.keys()];
  const [selEx, setSelEx] = useState<string | null>(null);
  const shown = selEx && byEx.has(selEx) ? selEx : exIds[0];
  const points = shown ? byEx.get(shown)! : [];
  const maxW = Math.max(1, ...points.map((p) => p.max));

  return (
    <div className="app">
      <h1>
        Dine <span className="hl">fremskridt</span>
      </h1>

      <div className="card row" style={{ gap: 20 }}>
        <ProgressRing value={done.length} max={sessions.length || 1} size={110} label="af programmet" />
        <div className="stack grow">
          <div>
            <div className="muted small">Pas gennemført</div>
            <div style={{ fontWeight: 800, fontSize: '1.176rem' }}>
              {done.length} <span className="muted small">/ {sessions.length}</span>
            </div>
          </div>
          <div>
            <div className="muted small">Sæt udført</div>
            <div style={{ fontWeight: 800, fontSize: '1.176rem' }}>
              {doneSets} <span className="muted small">/ {totalSets}</span>
            </div>
          </div>
          <div>
            <div className="muted small">Uge-streak</div>
            <div className="row" style={{ gap: 4, fontWeight: 800, fontSize: '1.176rem' }}>
              <IFire size={18} /> {weekStreak(sessions)}
            </div>
          </div>
        </div>
      </div>

      <h2>Pas pr. uge</h2>
      <div className="card">
        <div className="bars">
          {weeks.map((w) => (
            <div key={w.w} className="b">
              <div className="small" style={{ fontWeight: 700, fontSize: '0.75rem' }}>
                {w.done}/{w.planned}
              </div>
              <div style={{ position: 'relative', width: '100%', height: `${(w.planned / maxPlanned) * 80}%` }} className="bar plan">
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: `${w.planned ? (w.done / w.planned) * 100 : 0}%`,
                    background: 'var(--accent)',
                    borderRadius: 'inherit',
                  }}
                />
              </div>
              <span>U{w.w}</span>
            </div>
          ))}
        </div>
      </div>

      <h2>Vægtudvikling</h2>
      {exIds.length === 0 ? (
        <div className="card muted small">Skriv kg ind på dine sæt under træning, så kan du følge udviklingen her.</div>
      ) : (
        <>
          <div className="pills" style={{ marginBottom: 12 }}>
            {exIds.map((id) => (
              <button key={id} className={`pill ${id === shown ? 'on' : ''}`} onClick={() => setSelEx(id)}>
                {EX_BY_ID[id]?.name ?? id}
              </button>
            ))}
          </div>
          <div className="card">
            <div className="bars">
              {points.slice(-10).map((p, i) => (
                <div key={i} className="b">
                  <div className="small" style={{ fontWeight: 700, fontSize: '0.75rem' }}>
                    {p.max}
                  </div>
                  <div className="bar" style={{ height: `${(p.max / maxW) * 80}%` }} />
                  <span>{format(parseISO(p.date), 'd/M')}</span>
                </div>
              ))}
            </div>
            <div className="muted small" style={{ marginTop: 8 }}>
              Tungeste sæt (kg) pr. træning
            </div>
          </div>
        </>
      )}

      <h2>Historik</h2>
      {[...history]
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
        .slice(0, 15)
        .map((h) => {
          const setsDone = h.exercises.reduce((a, e) => a + e.setsDone, 0);
          const sets = h.exercises.reduce((a, e) => a + e.sets, 0);
          return (
            <div key={h.sessionId} className="card">
              <div className="row between">
                <div style={{ fontWeight: 700 }}>{h.title}</div>
                <div className="muted small" style={{ textTransform: 'capitalize' }}>
                  {format(parseISO(h.date), 'EEE d. MMM', { locale: da })}
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <ProgressBar value={setsDone} max={sets} />
              </div>
              <div className="muted small" style={{ marginTop: 6 }}>
                {setsDone} / {sets} sæt
              </div>
            </div>
          );
        })}
      {history.length === 0 && <div className="card muted small">Ingen gennemførte pas endnu.</div>}
    </div>
  );
}
