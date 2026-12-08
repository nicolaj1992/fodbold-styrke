import { getFrames, POSES, type Joint, type PoseKey, type PropKind, type Pt } from '../data/poses';

const SEGMENTS: [Joint, Joint, number][] = [
  // [fra, til, tykkelse]
  ['hp', 'k2', 7], ['k2', 'f2', 6], ['f2', 't2', 5],
  ['n', 'e2', 6], ['e2', 'w2', 5],
  ['n', 'hp', 10],
  ['hp', 'k1', 7], ['k1', 'f1', 6], ['f1', 't1', 5],
  ['n', 'e1', 6], ['e1', 'w1', 5],
];

const DUR = '2.8s';

function Anim({ attr, a, b, on }: { attr: string; a: number; b: number; on: boolean }) {
  if (!on || a === b) return null;
  return (
    <animate
      attributeName={attr}
      values={`${a};${b};${a}`}
      keyTimes="0;0.5;1"
      calcMode="spline"
      keySplines="0.45 0 0.55 1;0.45 0 0.55 1"
      dur={DUR}
      repeatCount="indefinite"
    />
  );
}

function ALine({ p, q, pb, qb, w, color, on, back }: { p: Pt; q: Pt; pb: Pt; qb: Pt; w: number; color: string; on: boolean; back?: boolean }) {
  return (
    <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={back ? 0.45 : 1}>
      <Anim attr="x1" a={p[0]} b={pb[0]} on={on} />
      <Anim attr="y1" a={p[1]} b={pb[1]} on={on} />
      <Anim attr="x2" a={q[0]} b={qb[0]} on={on} />
      <Anim attr="y2" a={q[1]} b={qb[1]} on={on} />
    </line>
  );
}

function ACircle({ c, cb, r, fill, on, stroke }: { c: Pt; cb: Pt; r: number; fill: string; on: boolean; stroke?: string }) {
  return (
    <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={stroke} strokeWidth={stroke ? 3 : 0}>
      <Anim attr="cx" a={c[0]} b={cb[0]} on={on} />
      <Anim attr="cy" a={c[1]} b={cb[1]} on={on} />
    </circle>
  );
}

export default function Illustration({
  pose,
  prop,
  animate = true,
  className,
  frame = 'a',
}: {
  pose: PoseKey;
  prop?: PropKind;
  animate?: boolean;
  className?: string;
  frame?: 'a' | 'b';
}) {
  const def = POSES[pose];
  const [fa, fb] = getFrames(pose);
  const A = frame === 'b' ? fb : fa;
  const B = frame === 'b' ? fa : fb;
  const fg = 'var(--fg)';
  const accent = 'var(--accent)';
  const muted = 'var(--line)';

  return (
    <svg viewBox="0 -30 200 190" className={className} role="img" aria-label="Øvelsesillustration">
      <line x1={0} y1={152} x2={200} y2={152} stroke={muted} strokeWidth={2} />
      {def.wall !== undefined && <rect x={def.wall - 6} y={-30} width={6} height={182} fill={muted} />}
      {def.benches?.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={7} rx={3} fill="var(--bench)" />
          <rect x={x + 4} y={y + 7} width={5} height={h - 7} fill="var(--bench)" />
          <rect x={x + w - 9} y={y + 7} width={5} height={h - 7} fill="var(--bench)" />
        </g>
      ))}
      {prop === 'cable' && def.cable && (
        <>
          <rect
            x={def.cable.anchor[0] < 100 ? 0 : 192}
            y={-30}
            width={8}
            height={182}
            rx={2}
            fill="var(--bench)"
          />
          <ALine
            p={def.cable.anchor}
            q={A[def.cable.to]}
            pb={def.cable.anchor}
            qb={B[def.cable.to]}
            w={2}
            color={accent}
            on={animate}
          />
        </>
      )}
      {SEGMENTS.map(([j1, j2, w], i) => (
        <ALine key={i} p={A[j1]} q={A[j2]} pb={B[j1]} qb={B[j2]} w={w} color={fg} on={animate} back={i < 5} />
      ))}
      <ACircle c={A.h} cb={B.h} r={10} fill={fg} on={animate} />
      {prop === 'db' && (
        <>
          <ACircle c={A.w2} cb={B.w2} r={5} fill={accent} on={animate} />
          <ACircle c={A.w1} cb={B.w1} r={6} fill={accent} on={animate} />
        </>
      )}
      {prop === 'kb' && <ACircle c={A.w1} cb={B.w1} r={8} fill={accent} on={animate} />}
    </svg>
  );
}
