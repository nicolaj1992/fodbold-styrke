import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EQUIP_LABEL, type Equip } from '../data/exercises';
import { todayStr } from '../logic/date';
import {
  DAY_SHORT,
  GOAL_DESC,
  GOAL_LABEL,
  LEVEL_LABEL,
  SEASON_LABEL,
  type Goal,
  type Level,
  type Profile,
  type Season,
} from '../logic/generator';
import { useStore } from '../store/useStore';
import { ICheck } from '../components/Icons';

const GOAL_ICON: Record<Goal, string> = { explosive: '⚡', strength: '💪', prevention: '🛡️', allround: '⚽' };

export default function Onboarding() {
  const existing = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(
    existing ?? {
      name: '',
      goal: 'allround',
      level: 'intermediate',
      season: 'in',
      trainingDays: [0, 2, 4],
      matchDay: 5,
      weeks: 6,
      equipment: ['db', 'kb', 'bench', 'cable'],
      startDate: todayStr(),
    },
  );
  const up = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));

  const toggleDay = (d: number) => {
    if (d === p.matchDay) return;
    const has = p.trainingDays.includes(d);
    if (!has && p.trainingDays.length >= 5) return;
    up({ trainingDays: has ? p.trainingDays.filter((x) => x !== d) : [...p.trainingDays, d].sort() });
  };
  const toggleEquip = (e: Equip) =>
    up({ equipment: p.equipment.includes(e) ? p.equipment.filter((x) => x !== e) : [...p.equipment, e] });

  const steps = 4;
  const canNext = step !== 2 || p.trainingDays.length >= 2;

  const finish = () => {
    setProfile({ ...p, startDate: todayStr() });
    nav('/', { replace: true });
  };

  return (
    <div className="app no-nav">
      <div className="steps">
        {Array.from({ length: steps }, (_, i) => (
          <div key={i} className={i <= step ? 'on' : ''} />
        ))}
      </div>
      <div className="muted small">Trin {step + 1} af {steps}</div>

      {step === 0 && (
        <>
          <h1>
            Sæt dit <span className="hl">mål</span>
          </h1>
          <input
            className="text-input"
            placeholder="Dit navn"
            value={p.name}
            onChange={(e) => up({ name: e.target.value })}
            style={{ marginBottom: 18 }}
          />
          {(Object.keys(GOAL_LABEL) as Goal[]).map((g) => (
            <button key={g} className={`choice ${p.goal === g ? 'on' : ''}`} onClick={() => up({ goal: g })}>
              <span style={{ fontSize: 26 }}>{GOAL_ICON[g]}</span>
              <div className="grow">
                <div className="t">{GOAL_LABEL[g]}</div>
                <div className="d">{GOAL_DESC[g]}</div>
              </div>
            </button>
          ))}
        </>
      )}

      {step === 1 && (
        <>
          <h1>
            Dit <span className="hl">niveau</span>
          </h1>
          <h2>Erfaring med styrketræning</h2>
          {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => (
            <button key={l} className={`choice ${p.level === l ? 'on' : ''}`} onClick={() => up({ level: l })}>
              <div className="t">{LEVEL_LABEL[l]}</div>
            </button>
          ))}
          <h2>Hvor er du i sæsonen?</h2>
          {(Object.keys(SEASON_LABEL) as Season[]).map((s) => (
            <button key={s} className={`choice ${p.season === s ? 'on' : ''}`} onClick={() => up({ season: s })}>
              <div className="grow">
                <div className="t">{SEASON_LABEL[s]}</div>
                <div className="d">
                  {s === 'in' && 'Max 3 sæt pr. øvelse – friske ben til kamp.'}
                  {s === 'pre' && 'Mere volumen for at bygge styrke og power.'}
                  {s === 'off' && 'Fokus på at bygge et stærkt fundament.'}
                </div>
              </div>
            </button>
          ))}
        </>
      )}

      {step === 2 && (
        <>
          <h1>
            Din <span className="hl">uge</span>
          </h1>
          <h2>Kampdag</h2>
          <div className="daygrid">
            {DAY_SHORT.map((d, i) => (
              <button
                key={d}
                className={`daybtn ${p.matchDay === i ? 'match' : ''}`}
                onClick={() =>
                  up({
                    matchDay: p.matchDay === i ? null : i,
                    trainingDays: p.trainingDays.filter((x) => x !== i),
                  })
                }
              >
                {d}
              </button>
            ))}
          </div>
          <p className="muted small">{p.matchDay === null ? 'Ingen fast kampdag valgt.' : '⚽ Tryk igen for at fjerne.'}</p>
          <h2>
            Styrketræningsdage <span className="muted small">{p.trainingDays.length} valgt (2–5)</span>
          </h2>
          <div className="daygrid">
            {DAY_SHORT.map((d, i) => (
              <button
                key={d}
                className={`daybtn ${p.trainingDays.includes(i) ? 'on' : ''}`}
                disabled={i === p.matchDay}
                onClick={() => toggleDay(i)}
              >
                {d}
              </button>
            ))}
          </div>
          <p className="muted small">
            Dagen før kamp bliver automatisk et let aktiveringspas, og tunge benpas lægges længst væk fra kampen.
          </p>
        </>
      )}

      {step === 3 && (
        <>
          <h1>
            Dit <span className="hl">program</span>
          </h1>
          <h2>Programlængde</h2>
          <div className="seg">
            {[4, 6, 8].map((w) => (
              <button key={w} className={p.weeks === w ? 'on' : ''} onClick={() => up({ weeks: w })}>
                {w} uger
              </button>
            ))}
          </div>
          <h2>Udstyr</h2>
          {(Object.keys(EQUIP_LABEL) as Equip[]).map((e) => (
            <button key={e} className={`choice ${p.equipment.includes(e) ? 'on' : ''}`} onClick={() => toggleEquip(e)}>
              <div className="grow t">{EQUIP_LABEL[e]}</div>
              <span className={`check sm ${p.equipment.includes(e) ? 'on' : ''}`}>
                <ICheck size={16} />
              </span>
            </button>
          ))}
          {existing && (
            <p className="muted small">Gennemførte pas bevares. Kommende pas erstattes af det nye program.</p>
          )}
        </>
      )}

      <div className="row" style={{ marginTop: 28 }}>
        {step > 0 ? (
          <button className="btn ghost" onClick={() => setStep(step - 1)}>
            Tilbage
          </button>
        ) : existing ? (
          <button className="btn ghost" onClick={() => nav(-1)}>
            Annuller
          </button>
        ) : null}
        <button
          className="btn grow"
          disabled={!canNext}
          onClick={() => (step < steps - 1 ? setStep(step + 1) : finish())}
        >
          {step < steps - 1 ? 'Næste' : existing ? 'Opdater mit program' : 'Lav mit program'}
        </button>
      </div>
    </div>
  );
}
