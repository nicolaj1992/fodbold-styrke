import { ALL_EQUIP, CATEGORY_LABEL, EQUIP_LABEL, EX_BY_ID, formatDose, isAvailable, type Exercise } from '../data/exercises';
import { useStore } from '../store/useStore';
import Illustration from './Illustration';
import { ISwap } from './Icons';

export default function ExerciseInfo({
  ex,
  onPickAlternative,
  onOpenAlternative,
}: {
  ex: Exercise;
  onPickAlternative?: (id: string) => void;
  onOpenAlternative?: (id: string) => void;
}) {
  const equipment = useStore((s) => s.profile?.equipment ?? ALL_EQUIP);
  const equipText = [
    ...ex.needs.map((n) => EQUIP_LABEL[n]),
    ...(ex.oneOf ? [ex.oneOf.map((n) => EQUIP_LABEL[n]).join(' eller ')] : []),
  ];
  const alts = ex.alternatives.map((id) => EX_BY_ID[id]).filter(Boolean);

  return (
    <div>
      <div className="hero-ill">
        <Illustration pose={ex.pose} prop={ex.prop} />
      </div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '14px 0 6px' }}>
        <span className="tag accent">{CATEGORY_LABEL[ex.category]}</span>
        <span className="tag">{formatDose(ex.dose)}</span>
        {(equipText.length ? equipText : ['Kropsvægt']).map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>
      <h2 style={{ fontSize: '1.412rem', margin: '10px 0 6px' }}>{ex.name}</h2>
      <div className="muted small" style={{ marginBottom: 10 }}>
        {ex.muscles}
      </div>
      <p style={{ lineHeight: 1.5, margin: '0 0 14px' }}>{ex.description}</p>

      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Teknik</div>
        <ul className="cues">
          {ex.cues.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <div className="card" style={{ background: 'var(--accent-soft)' }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>⚽ Hvorfor for fodbold?</div>
        <div style={{ lineHeight: 1.45 }}>{ex.why}</div>
      </div>

      {alts.length > 0 && (
        <>
          <h2 id="alternativer" style={{ scrollMarginTop: 12 }}>Alternativer</h2>
          {alts.map((a) => {
            const ok = isAvailable(a, equipment);
            return (
              <div key={a.id} className="card row" style={{ opacity: ok ? 1 : 0.5 }}>
                <button className="row grow" style={{ textAlign: 'left' }} onClick={() => onOpenAlternative?.(a.id)}>
                  <div className="ex-thumb">
                    <Illustration pose={a.pose} prop={a.prop} animate={false} />
                  </div>
                  <div className="grow">
                    <div style={{ fontWeight: 700 }}>{a.name}</div>
                    <div className="muted small">{ok ? a.muscles : 'Kræver udstyr du ikke har valgt'}</div>
                  </div>
                </button>
                {onPickAlternative && ok && (
                  <button className="btn ghost" style={{ minHeight: 40, padding: '0 14px' }} onClick={() => onPickAlternative(a.id)}>
                    <ISwap size={16} /> Byt
                  </button>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
