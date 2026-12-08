import logoUrl from '../assets/logo-mark.png';

/** Gorilla-logoet som maske, så farven følger temaet (currentColor). */
export default function Logo({ size = 40, color = 'var(--accent)' }: { size?: number; color?: string }) {
  const mask = `url(${logoUrl}) center / contain no-repeat`;
  return (
    <span
      role="img"
      aria-label="Logo"
      style={{
        display: 'inline-block',
        width: size * (306 / 320),
        height: size,
        background: color,
        WebkitMask: mask,
        mask,
        flexShrink: 0,
      }}
    />
  );
}
