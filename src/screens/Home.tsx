import { addDays, endOfWeek, format, parseISO, startOfWeek } from 'date-fns';
import { da } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { EX_BY_ID, formatDose } from '../data/exercises';
import { todayStr } from '../logic/date';
import { GOAL_LABEL, sessionProgress, type Session } from '../logic/generator';
import { useStore } from '../store/useStore';
import { IClock, IDumbbell, IFire, IGear, IPlay } from '../components/Icons';
import { ProgressBar, ProgressRing } from '../components/ui';
import Illustration from '../components/Illustration';
import Logo from '../components/Logo';

export function estMinutes(s: Session) {
  const sec = s.exercises.reduce((a, e) => {
    if (e.dose.unit === 'min') return a + e.sets * e.dose.amount * 60 + (e.sets - 1) * e.rest + (s.type === 'cardio' ? 900 : 0);
    if (s.type === 'cardio') return a + e.sets * (e.dose.amount + e.rest) + 900;
    return a + e.sets * (e.rest + 45);
  }, 0);
  return Math.round(sec / 60 / 5) * 5;
}

export function weekStreak(sessions: Session[]): number {
  let streak = 0;
  let wk = startOfWeek(new Date(), { weekStartsOn: 1 });
  // denne uge tæller kun med hvis der er gennemført noget
  for (let i = 0; i < 60; i++) {
    const from = format(wk, 'yyyy-MM-dd');
    const to = format(endOfWeek(wk, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    const any = sessions.some((s) => s.completedAt && s.date >= from && s.date <= to);
    if (any) streak++;
    else if (i > 0) break;
    wk = addDays(wk, -7);
  }
  return streak;
}

export function SessionCard({ s, big }: { s: Session; big?: boolean }) {
  const { done, total } = sessionProgress(s);
  const first = EX_BY_ID[s.exercises[0]?.exId];
  const d = parseISO(s.date);
  return (
    <Link to={`/pas/${s.id}`} className="card row" style={{ display: 'flex' }}>
      {first && (
        <div className="ex-thumb" style={big ? { width: 76, height: 76 } : undefined}>
          <Illustration pose={first.pose} prop={first.prop} animate={false} />
        </div>
      )}
      <div className="grow">
        <div className="muted small" style={{ textTransform: 'capitalize' }}>
          {format(d, 'EEEE d. MMM', { locale: da })}
        </div>
        <div style={{ fontWeight: 700, fontSize: big ? '1.059rem' : '0.941rem', margin: '2px 0 4px' }}>{s.title}</div>
        <div className="row small muted" style={{ gap: 10 }}>
          <span className="row" style={{ gap: 4 }}>
            <IClock size={14} /> {estMinutes(s)} min
          </span>
          <span className="row" style={{ gap: 4 }}>
            <IDumbbell size={14} />
            {s.type === 'cardio'
              ? s.exercises[0] && (s.exercises[0].sets > 1 ? `${s.exercises[0].sets} × ${formatDose(s.exercises[0].dose)}` : formatDose(s.exercises[0].dose))
              : `${s.exercises.length} øvelser`}
          </span>
        </div>
        {done > 0 && !s.completedAt && (
          <div style={{ marginTop: 8 }}>
            <ProgressBar value={done} max={total} />
          </div>
        )}
      </div>
      {s.completedAt ? (
        <span className="tag accent">✓ Færdig</span>
      ) : (
        <span className="play" aria-hidden="true">
          <IPlay />
        </span>
      )}
    </Link>
  );
}

export default function Home() {
  const { profile, sessions } = useStore();
  const today = todayStr();
  const wkStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const wkEnd = format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const thisWeek = sessions.filter((s) => s.date >= wkStart && s.date <= wkEnd);
  const wkDone = thisWeek.filter((s) => s.completedAt).length;
  const wkSets = thisWeek.reduce(
    (a, s) => {
      const p = sessionProgress(s);
      return { d: a.d + p.done, t: a.t + p.total };
    },
    { d: 0, t: 0 },
  );
  const allDone = sessions.filter((s) => s.completedAt).length;
  const todays = sessions.filter((s) => s.date === today);
  const future = sessions.filter((s) => s.date > today && !s.completedAt);
  const nextDate = future[0]?.date;
  const next = todays.length ? [] : future.filter((s) => s.date === nextDate);
  const upcoming = future.filter((s) => !next.includes(s)).slice(0, 3);
  const missed = sessions.filter((s) => s.date < today && !s.completedAt && s.date >= wkStart);
  const isMatchDay = profile?.matchDay !== null && profile?.matchDay === (new Date().getDay() + 6) % 7;
  const currentWeek = sessions.find((s) => s.date >= today)?.week ?? profile?.weeks ?? 1;
  const streak = weekStreak(sessions);

  return (
    <div className="app">
      <div className="row between logo-tint">
        <Logo size={44} color="var(--logo)" />
        <div className="grow">
          <div className="muted small">Hej{profile?.name ? ` ${profile.name}` : ''} 👋</div>
          <div style={{ fontWeight: 700 }}>{profile && GOAL_LABEL[profile.goal]}</div>
          <Link to="/hvorfor" className="small" style={{ color: 'var(--fg-2)', textDecoration: 'underline' }}>
            Hvorfor dette program?
          </Link>
        </div>
        <Link to="/indstillinger" className="icon-btn" aria-label="Indstillinger">
          <IGear />
        </Link>
      </div>

      <h1>
        Stærkere
        <br />
        <span className="hl">på banen</span>
      </h1>

      <div className="card">
        <div className="row between" style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700 }}>Denne uge</div>
          <Link to="/fremskridt" className="small link">
            Se alt
          </Link>
        </div>
        <div className="row" style={{ gap: 20 }}>
          <ProgressRing value={wkSets.d} max={wkSets.t || 1} label="sæt udført" />
          <div className="stack grow">
            <div>
              <div className="muted small">Træningspas</div>
              <div style={{ fontWeight: 800, fontSize: '1.176rem' }}>
                {wkDone} <span className="muted small">/ {thisWeek.length}</span>
              </div>
            </div>
            <div>
              <div className="muted small">Uge-streak</div>
              <div className="row" style={{ gap: 4, fontWeight: 800, fontSize: '1.176rem' }}>
                <IFire size={18} /> {streak}
              </div>
            </div>
            <div>
              <div className="muted small">Gennemført i alt</div>
              <div style={{ fontWeight: 800, fontSize: '1.176rem' }}>{allDone}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="row between small" style={{ marginBottom: 10 }}>
          <span style={{ fontWeight: 700 }}>
            Uge {Math.min(currentWeek, profile?.weeks ?? 1)} af {profile?.weeks}
          </span>
          <span className="muted">
            {allDone} / {sessions.length} pas
          </span>
        </div>
        <ProgressBar value={allDone} max={sessions.length} />
      </div>

      <h2>{todays.length ? 'Dagens træning' : isMatchDay ? 'Kampdag ⚽' : 'Næste træning'}</h2>
      {isMatchDay && !todays.length && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 700 }}>Ingen styrketræning i dag</div>
          <div className="muted small">Fokus på kampen. Held og lykke! 🙌</div>
        </div>
      )}
      {todays.length || next.length ? (
        (todays.length ? todays : next).map((s) => <SessionCard key={s.id} s={s} big />)
      ) : (
        <div className="card">
          <div style={{ fontWeight: 700 }}>Programmet er gennemført 🎉</div>
          <Link to="/maal" className="btn block" style={{ marginTop: 14 }}>
            Lav et nyt program
          </Link>
        </div>
      )}

      {missed.length > 0 && (
        <>
          <h2>Ikke nået denne uge</h2>
          {missed.map((s) => (
            <SessionCard key={s.id} s={s} />
          ))}
        </>
      )}

      {upcoming.length > 0 && (
        <h2>
          Kommende <Link to="/kalender">Kalender</Link>
        </h2>
      )}
      {upcoming.map((s) => (
        <SessionCard key={s.id} s={s} />
      ))}
    </div>
  );
}
