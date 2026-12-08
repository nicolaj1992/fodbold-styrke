import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ALL_EQUIP, CATEGORY_LABEL, EXERCISES, EX_BY_ID, isAvailable, type Category } from '../data/exercises';
import { useStore } from '../store/useStore';
import ExerciseInfo from '../components/ExerciseInfo';
import Illustration from '../components/Illustration';
import { INext, ISearch } from '../components/Icons';
import { TopBar } from '../components/ui';

export default function Library() {
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [q, setQ] = useState('');
  const equipment = useStore((s) => s.profile?.equipment ?? ALL_EQUIP);
  const list = EXERCISES.filter(
    (e) =>
      (cat === 'all' || e.category === cat) &&
      (!q || (e.name + ' ' + e.muscles).toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="app">
      <h1>
        Øvelses<span className="hl">bibliotek</span>
      </h1>
      <div className="row card" style={{ padding: '4px 16px', marginBottom: 12 }}>
        <ISearch size={18} />
        <input
          className="grow"
          style={{ background: 'none', border: 'none', outline: 'none', padding: '12px 0', fontSize: '0.941rem' }}
          placeholder="Søg øvelse eller muskel"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="pills" style={{ marginBottom: 14 }}>
        <button className={`pill ${cat === 'all' ? 'on' : ''}`} onClick={() => setCat('all')}>
          Alle
        </button>
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
          <button key={c} className={`pill ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      {list.map((e) => (
        <Link key={e.id} to={`/oevelse/${e.id}`} className="card row" style={{ opacity: isAvailable(e, equipment) ? 1 : 0.5 }}>
          <div className="ex-thumb">
            <Illustration pose={e.pose} prop={e.prop} animate={false} />
          </div>
          <div className="grow">
            <div style={{ fontWeight: 700 }}>{e.name}</div>
            <div className="muted small">{e.muscles}</div>
            <span className="tag" style={{ marginTop: 6 }}>
              {CATEGORY_LABEL[e.category]}
            </span>
          </div>
          <INext />
        </Link>
      ))}
      {!list.length && <p className="muted">Ingen øvelser fundet.</p>}
    </div>
  );
}

export function ExerciseDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const ex = id ? EX_BY_ID[id] : undefined;
  if (!ex) return <div className="app">Øvelsen findes ikke.</div>;
  return (
    <div className="app no-nav">
      <TopBar title="Øvelse" />
      <ExerciseInfo ex={ex} onOpenAlternative={(a) => nav(`/oevelse/${a}`)} />
    </div>
  );
}
