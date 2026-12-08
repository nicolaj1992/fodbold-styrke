import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { EVIDENCE, type Strength } from '../data/evidence';
import { TopBar } from '../components/ui';

const STRENGTH_TEXT: Record<Strength, string> = {
  stærk: 'Stærk evidens',
  moderat: 'Moderat evidens',
  begrænset: 'Begrænset evidens',
};
const STRENGTH_DOTS: Record<Strength, number> = { stærk: 3, moderat: 2, begrænset: 1 };

export default function Why() {
  const { key } = useParams();
  useEffect(() => {
    if (key) document.getElementById(`ev-${key}`)?.scrollIntoView({ block: 'start' });
  }, [key]);

  return (
    <div className="app no-nav">
      <TopBar title="Hvorfor?" />
      <h1>
        Forskningen <span className="hl">bag</span>
      </h1>
      <p className="muted small" style={{ lineHeight: 1.5, marginTop: -6 }}>
        Programmet er bygget af faste regler ud fra sportsvidenskab – ikke tilfældigt. Nogle dele har stærk
        dokumentation fra fodbold, andre bygger på almindelig praksis. Studierne er gengivet kort og afrundet, så
        se dem som en guide – ikke som citater.
      </p>

      {EVIDENCE.map((e) => (
        <div
          key={e.key}
          id={`ev-${e.key}`}
          className="card"
          style={{ scrollMarginTop: 16, outline: key === e.key ? '2px solid var(--accent)' : undefined }}
        >
          <div className="row between">
            <div style={{ fontWeight: 800, fontSize: '1.059rem' }}>
              {e.icon} {e.title}
            </div>
          </div>
          <div className="row" style={{ gap: 6, margin: '8px 0 10px' }}>
            <span className="tag accent" aria-label={STRENGTH_TEXT[e.strength]}>
              {[1, 2, 3].map((i) => (
                <span
                  key={i}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    background: i <= STRENGTH_DOTS[e.strength] ? 'var(--accent-strong)' : 'var(--line)',
                  }}
                />
              ))}
              <span style={{ marginLeft: 4 }}>{STRENGTH_TEXT[e.strength]}</span>
            </span>
          </div>
          <p style={{ margin: '0 0 10px', lineHeight: 1.5 }}>{e.summary}</p>
          {e.studies.length > 0 && (
            <div className="stack" style={{ marginBottom: 10 }}>
              {e.studies.map((s) => (
                <div key={s.ref} style={{ background: 'var(--card-2)', borderRadius: 14, padding: '10px 12px' }}>
                  <div className="small" style={{ fontWeight: 700 }}>
                    {s.ref}
                  </div>
                  <div className="small" style={{ lineHeight: 1.45, marginTop: 2 }}>
                    {s.finding}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="small muted" style={{ lineHeight: 1.45 }}>
            <b style={{ color: 'var(--fg)' }}>I appen: </b>
            {e.inApp}
          </div>
        </div>
      ))}

      <p className="muted small" style={{ lineHeight: 1.5, marginTop: 18 }}>
        Appen erstatter ikke en træner eller fysioterapeut. Har du smerter eller en skade, så få den vurderet først.
      </p>
    </div>
  );
}
