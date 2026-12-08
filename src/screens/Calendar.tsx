import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from 'date-fns';
import { da } from 'date-fns/locale';
import { useState } from 'react';
import { todayStr } from '../logic/date';
import { DAY_SHORT } from '../logic/generator';
import { useStore } from '../store/useStore';
import { IBack, IMove, INext } from '../components/Icons';
import { SessionCard } from './Home';

export default function Calendar() {
  const { sessions, profile, moveSession } = useStore();
  const today = todayStr();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [sel, setSel] = useState(today);
  const [moving, setMoving] = useState(false);

  const gridStart = startOfWeek(month, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) days.push(d);

  const byDate = new Map(sessions.map((s) => [s.date, s]));
  const selSession = byDate.get(sel);
  const selDate = parseISO(sel);
  const isMatch = (d: Date) => profile?.matchDay !== null && profile?.matchDay === (d.getDay() + 6) % 7;

  const onDay = (ds: string) => {
    if (moving && selSession) {
      moveSession(selSession.id, ds);
      setMoving(false);
    }
    setSel(ds);
  };

  return (
    <div className="app">
      <h1>
        Min <span className="hl">kalender</span>
      </h1>

      <div className="card">
        <div className="row between" style={{ marginBottom: 14 }}>
          <button className="icon-btn" style={{ background: 'var(--card-2)' }} onClick={() => setMonth(addMonths(month, -1))} aria-label="Forrige måned">
            <IBack />
          </button>
          <div style={{ fontWeight: 700, textTransform: 'capitalize' }}>{format(month, 'MMMM yyyy', { locale: da })}</div>
          <button className="icon-btn" style={{ background: 'var(--card-2)' }} onClick={() => setMonth(addMonths(month, 1))} aria-label="Næste måned">
            <INext />
          </button>
        </div>
        <div className="cal-grid">
          {DAY_SHORT.map((d) => (
            <div key={d} className="cal-head">
              {d}
            </div>
          ))}
          {days.map((d) => {
            const ds = format(d, 'yyyy-MM-dd');
            const s = byDate.get(ds);
            const cls = [
              'cal-day',
              !isSameMonth(d, month) && 'out',
              ds === sel && 'sel',
              ds === today && 'today',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button key={ds} className={cls} onClick={() => onDay(ds)}>
                {format(d, 'd')}
                {isMatch(d) && <span className="ball">⚽</span>}
                {s && <span className={`dot ${s.completedAt ? 'done' : ''}`} />}
              </button>
            );
          })}
        </div>
        <div className="row small muted" style={{ gap: 14, marginTop: 14, justifyContent: 'center' }}>
          <span className="row" style={{ gap: 6 }}>
            <span className="cal-legend" style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--fg-2)' }} /> Planlagt
          </span>
          <span className="row" style={{ gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--accent)' }} /> Gennemført
          </span>
          <span>⚽ Kamp</span>
        </div>
      </div>

      <h2 style={{ textTransform: 'capitalize' }}>{format(selDate, 'EEEE d. MMMM', { locale: da })}</h2>
      {moving && (
        <div className="card" style={{ marginBottom: 12, background: 'var(--accent-soft)' }}>
          <div style={{ fontWeight: 700 }}>Vælg en ny dag i kalenderen</div>
          <div className="muted small">Hvis dagen allerede har et pas, bytter de plads.</div>
          <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setMoving(false)}>
            Annuller
          </button>
        </div>
      )}
      {selSession ? (
        <>
          <SessionCard s={selSession} big />
          {!selSession.completedAt && !moving && (
            <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setMoving(true)}>
              <IMove size={18} /> Flyt pas til en anden dag
            </button>
          )}
        </>
      ) : (
        <div className="card">
          <div style={{ fontWeight: 700 }}>{isMatch(selDate) ? 'Kampdag ⚽' : 'Hviledag / fodbold'}</div>
          <div className="muted small">Ingen styrketræning planlagt.</div>
        </div>
      )}
    </div>
  );
}
