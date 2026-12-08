import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EQUIP_LABEL } from '../data/exercises';
import { CARDIO_MODE_LABEL, DAY_SHORT, GOAL_LABEL, LEVEL_LABEL, SEASON_LABEL } from '../logic/generator';
import { useStore, type ThemePref } from '../store/useStore';
import { INext } from '../components/Icons';
import { TopBar } from '../components/ui';

export default function Settings() {
  const { profile, theme, setTheme, resetAll, importData } = useStore();
  const nav = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const exportData = () => {
    const { profile, sessions, history, theme } = useStore.getState();
    const blob = new Blob([JSON.stringify({ profile, sessions, history, theme }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `fodbold-styrke-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="app no-nav">
      <TopBar title="Indstillinger" />

      <h2>Tema</h2>
      <div className="seg">
        {(
          [
            ['dark', 'Mørkt'],
            ['light', 'Lyst'],
            ['system', 'System'],
          ] as [ThemePref, string][]
        ).map(([k, l]) => (
          <button key={k} className={theme === k ? 'on' : ''} onClick={() => setTheme(k)}>
            {l}
          </button>
        ))}
      </div>

      {profile && (
        <>
          <h2>Mit mål & program</h2>
          <div className="card">
            <div className="stack small">
              <div className="row between"><span className="muted">Mål</span><b>{GOAL_LABEL[profile.goal]}</b></div>
              <div className="row between"><span className="muted">Niveau</span><b>{LEVEL_LABEL[profile.level]}</b></div>
              <div className="row between"><span className="muted">Sæson</span><b>{SEASON_LABEL[profile.season]}</b></div>
              <div className="row between"><span className="muted">Træningsdage</span><b>{profile.trainingDays.map((d) => DAY_SHORT[d]).join(', ')}</b></div>
              <div className="row between"><span className="muted">Cardio</span><b>{(profile.cardioDays ?? []).length ? `${(profile.cardioModes ?? []).map((m) => CARDIO_MODE_LABEL[m]).join(' / ')} · ${(profile.cardioDays ?? []).map((d) => DAY_SHORT[d]).join(', ')}` : 'Ingen'}</b></div>
              <div className="row between"><span className="muted">Kampdag</span><b>{profile.matchDay === null ? 'Ingen' : DAY_SHORT[profile.matchDay]}</b></div>
              <div className="row between"><span className="muted">Længde</span><b>{profile.weeks} uger</b></div>
              <div className="row between"><span className="muted">Udstyr</span><b>{profile.equipment.map((e) => EQUIP_LABEL[e]).join(', ') || 'Kropsvægt'}</b></div>
            </div>
            <Link to="/maal" className="btn block" style={{ marginTop: 16 }}>
              Rediger mål & lav nyt program
            </Link>
          </div>
        </>
      )}

      <h2>Om programmet</h2>
      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        <Link to="/hvorfor" className="list-btn">
          Forskningen bag programmet <INext />
        </Link>
      </div>

      <h2>Data</h2>
      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        <button className="list-btn" onClick={exportData}>
          Eksporter backup (JSON) <INext />
        </button>
        <button className="list-btn" onClick={() => fileRef.current?.click()}>
          Importer backup <INext />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setMsg(importData(await f.text()) ? 'Backup indlæst ✓' : 'Kunne ikke læse filen');
          }}
        />
      </div>
      {msg && <p className="small">{msg}</p>}
      <p className="muted small">Alle data gemmes kun lokalt på denne telefon.</p>

      <div style={{ marginTop: 24 }}>
        {confirmReset ? (
          <div className="card">
            <div style={{ fontWeight: 700 }}>Slet alt?</div>
            <p className="muted small">Mål, program og historik slettes permanent fra telefonen.</p>
            <div className="row">
              <button className="btn ghost grow" onClick={() => setConfirmReset(false)}>Annuller</button>
              <button
                className="btn danger grow"
                onClick={() => {
                  resetAll();
                  nav('/maal', { replace: true });
                }}
              >
                Slet
              </button>
            </div>
          </div>
        ) : (
          <button className="btn danger block" onClick={() => setConfirmReset(true)}>
            Nulstil alle data
          </button>
        )}
      </div>
    </div>
  );
}
