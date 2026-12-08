import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { IBack, ICal, ICheck, IChart, IDumbbell, IHome } from './Icons';

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="pbar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressRing({ value, max, size = 120, stroke = 12, label }: { value: number; max: number; size?: number; stroke?: number; label?: string }) {
  const pct = max ? value / max : 0;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--card-2)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--accent)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 0.5s' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <div>
          <div style={{ fontSize: size / 4.4, fontWeight: 800 }}>{Math.round(pct * 100)}%</div>
          {label && <div className="muted" style={{ fontSize: 11 }}>{label}</div>}
        </div>
      </div>
    </div>
  );
}

export function Check({ on, onClick, sm, label }: { on: boolean; onClick?: () => void; sm?: boolean; label: string }) {
  return (
    <button className={`check ${on ? 'on' : ''} ${sm ? 'sm' : ''}`} onClick={onClick} aria-pressed={on} aria-label={label}>
      <ICheck size={sm ? 16 : 18} />
    </button>
  );
}

/** Bundark med greb, swipe-ned for at lukke, Escape og klik udenfor. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const [dy, setDy] = useState(0);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose}>
      <div
        ref={ref}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          start.current = (ref.current?.scrollTop ?? 0) <= 0 ? e.touches[0].clientY : null;
        }}
        onTouchMove={(e) => {
          if (start.current === null) return;
          setDy(Math.max(0, e.touches[0].clientY - start.current));
        }}
        onTouchEnd={() => {
          if (dy > 110) onClose();
          setDy(0);
          start.current = null;
        }}
      >
        <div className="grabber" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

export function TopBar({ title, right }: { title?: string; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <div className="topbar">
      <button className="icon-btn" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} aria-label="Tilbage">
        <IBack />
      </button>
      <div className="title">{title}</div>
      <div style={{ width: 44 }}>{right}</div>
    </div>
  );
}

export function BottomNav() {
  return (
    <nav className="nav">
      <NavLink to="/" end><IHome />Hjem</NavLink>
      <NavLink to="/kalender"><ICal />Kalender</NavLink>
      <NavLink to="/oevelser"><IDumbbell />Øvelser</NavLink>
      <NavLink to="/fremskridt"><IChart />Fremskridt</NavLink>
    </nav>
  );
}
