import { format, parseISO } from 'date-fns';
import { da } from 'date-fns/locale';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EX_BY_ID, formatDose } from '../data/exercises';
import { EVIDENCE_BY_KEY, evidenceKeyFor } from '../data/evidence';
import { sessionProgress } from '../logic/generator';
import { useStore } from '../store/useStore';
import ExerciseInfo from '../components/ExerciseInfo';
import Illustration from '../components/Illustration';
import { IBack, ICheck, IClock, IInfo, ISwap } from '../components/Icons';
import { Check, ProgressBar, Sheet } from '../components/ui';

function RestTimer({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(Date.now() + seconds * 1000);
  useEffect(() => {
    end.current = Date.now() + seconds * 1000;
    setLeft(seconds);
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((end.current - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(t);
        if ('vibrate' in navigator) navigator.vibrate?.(300);
      }
    }, 250);
    return () => clearInterval(t);
  }, [seconds]);
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="rest-timer" role="timer">
      <IClock />
      <div className="grow">
        <div className="small" style={{ opacity: 0.75 }} aria-live="polite">
          {left === 0 ? 'Klar til næste sæt!' : 'Pause'}
        </div>
        <div className="time">
          {mm}:{ss}
        </div>
      </div>
      {left > 0 && (
        <button onClick={() => (end.current += 15000)} aria-label="Læg 15 sekunder til">
          +15
        </button>
      )}
      <button onClick={onDone}>{left === 0 ? 'OK' : 'Spring over'}</button>
    </div>
  );
}

export default function Workout() {
  const { id } = useParams();
  const nav = useNavigate();
  const session = useStore((s) => s.sessions.find((x) => x.id === id));
  const { toggleSet, toggleExercise, setWeight, swapExercise, finishSession, reopenSession } = useStore();
  const [open, setOpen] = useState<number | null>(0);
  const [info, setInfo] = useState<{ ei: number; exId: string } | null>(null);
  const [swapAsk, setSwapAsk] = useState<{ ei: number; newId: string } | null>(null);
  const [rest, setRest] = useState<{ sec: number; key: number } | null>(null);
  const [congrats, setCongrats] = useState(false);

  if (!session) {
    return (
      <div className="app no-nav">
        <p>Træningspasset findes ikke.</p>
        <button className="btn" onClick={() => nav('/')}>Til forsiden</button>
      </div>
    );
  }

  const { done, total } = sessionProgress(session);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const finished = !!session.completedAt;
  const isCardio = session.type === 'cardio';
  const unitWord = (pe: (typeof session.exercises)[number]) =>
    !isCardio ? 'Sæt' : pe.sets === 1 ? 'Tur' : pe.dose.unit === 'sek' ? 'Sprint' : 'Interval';

  const onSet = (ei: number, si: number) => {
    const e = session.exercises[ei];
    const wasOn = e.done[si];
    toggleSet(session.id, ei, si);
    if (!wasOn) {
      const nowDone = e.done.filter(Boolean).length + 1;
      if (nowDone >= e.sets) {
        setRest(null);
        const nextOpen = session.exercises.findIndex((x, i) => i > ei && !x.done.every(Boolean));
        setOpen(nextOpen >= 0 ? nextOpen : null);
      } else {
        setRest({ sec: e.rest, key: Date.now() });
      }
    }
  };

  const finish = () => {
    finishSession(session.id);
    setRest(null);
    setCongrats(true);
  };

  return (
    <div className="app no-nav">
      <div className="sticky-progress">
        <div className="topbar">
          <button className="icon-btn" onClick={() => nav(-1)} aria-label="Tilbage">
            <IBack />
          </button>
          <div className="grow" style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700 }}>{session.title}</div>
            <div className="muted small" style={{ textTransform: 'capitalize' }}>
              {format(parseISO(session.date), 'EEEE d. MMM', { locale: da })} · Uge {session.week}
            </div>
          </div>
          <div style={{ width: 42, textAlign: 'right', fontWeight: 800 }}>{pct}%</div>
        </div>
        <ProgressBar value={done} max={total} />
        <div className="muted small" style={{ marginTop: 6 }}>
          {done} af {total} {isCardio ? 'dele' : 'sæt'} udført
        </div>
      </div>

      <div className="card" style={{ marginTop: 8, background: 'var(--accent-soft)' }}>
        <div style={{ fontWeight: 700 }}>{session.note}</div>
        <div className="small" style={{ marginTop: 4, lineHeight: 1.45 }}>
          {isCardio
            ? 'Husk 10 min rolig opvarmning og 5–10 min rolig nedkøling.'
            : 'Opvarm 8–10 min: let jog, leg swings, hoftecirkler og et par accelerationer.'}
        </div>
        {(() => {
          const k = evidenceKeyFor(session.type, session.exercises[0]?.exId);
          return (
            <Link to={`/hvorfor/${k}`} className="row small" style={{ marginTop: 10, fontWeight: 700, gap: 6 }}>
              <IInfo size={16} /> Hvorfor dette pas? {EVIDENCE_BY_KEY[k].title} ›
            </Link>
          );
        })()}
      </div>

      <h2>{isCardio ? 'Pas' : 'Øvelser'}</h2>
      {session.exercises.map((pe, ei) => {
        const ex = EX_BY_ID[pe.exId];
        if (!ex) return null;
        const allDone = pe.done.every(Boolean);
        const isOpen = open === ei;
        return (
          <div key={ei} className={`card ${allDone && !isOpen ? 'ex-done' : ''}`}>
            <div className="row">
              <button className="row grow" style={{ textAlign: 'left' }} onClick={() => setOpen(isOpen ? null : ei)}>
                <div className="ex-thumb">
                  <Illustration pose={ex.pose} prop={ex.prop} animate={isOpen} />
                </div>
                <div className="grow">
                  <div style={{ fontWeight: 700 }}>{ex.name}</div>
                  <div className="muted small">
                    {pe.sets} × {formatDose(pe.dose)}
                  </div>
                  {pe.rest > 0 && <div className="muted small">Pause {pe.rest} sek</div>}
                </div>
              </button>
              <Check on={allDone} onClick={() => toggleExercise(session.id, ei)} label={`Marker ${ex.name} som færdig`} />
            </div>
            {isOpen && (
              <div style={{ marginTop: 12 }}>
                <div className="muted small" style={{ lineHeight: 1.45, marginBottom: 10 }}>
                  {ex.description}
                </div>
                {pe.done.map((d, si) => (
                  <div key={si} className="set-row">
                    <div className="grow" style={{ fontWeight: 600 }}>
                      {unitWord(pe)} {si + 1}
                      <span className="muted small" style={{ fontWeight: 400 }}>
                        {' '}
                        · {formatDose(pe.dose)}
                      </span>
                    </div>
                    {!isCardio && <input
                      className="kg"
                      inputMode="decimal"
                      placeholder="kg"
                      value={pe.weights[si] ?? ''}
                      onChange={(e) => setWeight(session.id, ei, si, e.target.value.replace(',', '.'))}
                      aria-label={`Vægt sæt ${si + 1}`}
                    />}
                    <Check sm on={d} onClick={() => onSet(ei, si)} label={`${unitWord(pe)} ${si + 1} færdigt`} />
                  </div>
                ))}
                <div className="row" style={{ marginTop: 10 }}>
                  <button className="btn ghost grow" style={{ minHeight: 44 }} onClick={() => setInfo({ ei, exId: pe.exId })}>
                    <IInfo size={18} /> Vejledning
                  </button>
                  <button
                    className="btn ghost grow"
                    style={{ minHeight: 44 }}
                    onClick={() => {
                      setInfo({ ei, exId: pe.exId });
                      setTimeout(() => document.getElementById('alternativer')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 80);
                    }}
                  >
                    <ISwap size={18} /> Byt
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      <div style={{ marginTop: 22, marginBottom: rest ? 90 : 0 }}>
        {finished ? (
          <>
            <div className="card row" style={{ justifyContent: 'center', fontWeight: 700 }}>
              <ICheck /> Gennemført
            </div>
            <button className="btn ghost block" style={{ marginTop: 10 }} onClick={() => reopenSession(session.id)}>
              Genåbn pas
            </button>
          </>
        ) : (
          <button className="btn block" onClick={finish} disabled={done === 0}>
            {done === total ? 'Afslut træning 🎉' : `Afslut træning (${pct}%)`}
          </button>
        )}
      </div>

      {rest && <RestTimer key={rest.key} seconds={rest.sec} onDone={() => setRest(null)} />}

      {info && (
        <Sheet label="Øvelse" onClose={() => setInfo(null)}>
            <div className="row between" style={{ marginBottom: 12 }}>
              <span className="muted small">Øvelse</span>
              <button className="btn ghost" style={{ minHeight: 44, padding: '0 16px' }} onClick={() => setInfo(null)}>
                Luk
              </button>
            </div>
            <ExerciseInfo
              ex={EX_BY_ID[info.exId]}
              onOpenAlternative={(aid) => setInfo({ ...info, exId: aid })}
              onPickAlternative={(aid) => setSwapAsk({ ei: info.ei, newId: aid })}
            />
            {info.exId !== session.exercises[info.ei].exId && (
              <button className="btn block" style={{ marginTop: 16 }} onClick={() => setSwapAsk({ ei: info.ei, newId: info.exId })}>
                <ISwap size={18} /> Brug denne øvelse i stedet
              </button>
            )}
        </Sheet>
      )}

      {swapAsk && (
        <div className="overlay" style={{ alignItems: 'center' }} onClick={() => setSwapAsk(null)}>
          <div className="sheet" role="alertdialog" aria-modal="true" aria-label="Byt øvelse" style={{ borderRadius: 28, margin: 18 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontWeight: 700, fontSize: '1.059rem' }}>Byt til {EX_BY_ID[swapAsk.newId].name}?</div>
            <p className="muted small">Vil du kun bytte i dag, eller i alle kommende pas?</p>
            <div className="stack">
              {(
                [
                  [false, 'Kun i dag'],
                  [true, 'I hele programmet'],
                ] as const
              ).map(([everywhere, label]) => (
                <button
                  key={label}
                  className={`btn block ${everywhere ? '' : 'ghost'}`}
                  onClick={() => {
                    swapExercise(session.id, swapAsk.ei, swapAsk.newId, everywhere);
                    setSwapAsk(null);
                    setInfo(null);
                  }}
                >
                  {label}
                </button>
              ))}
              <button className="btn block" style={{ background: 'transparent', color: 'var(--fg-2)' }} onClick={() => setSwapAsk(null)}>
                Annuller
              </button>
            </div>
          </div>
        </div>
      )}

      {congrats && (
        <div className="overlay" style={{ alignItems: 'center' }}>
          <div className="congrats" role="dialog" aria-modal="true" aria-label="Træning gennemført">
            <div className="badge">
              <div>
                <ICheck size={44} />
              </div>
            </div>
            <div style={{ fontSize: '1.647rem', fontWeight: 800 }}>Godt gået!</div>
            <p style={{ margin: '8px 0 22px', lineHeight: 1.45 }}>
              {session.title} er gennemført
              <br />
              {done} af {total} {isCardio ? 'dele' : 'sæt'} · {pct}%
            </p>
            <button className="btn block" onClick={() => nav('/', { replace: true })}>
              Luk
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
