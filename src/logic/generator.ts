import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import { EXERCISES, isAvailable, type Category, type Dose, type Equip } from '../data/exercises';

export type Goal = 'explosive' | 'strength' | 'prevention' | 'allround';
export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Season = 'pre' | 'in' | 'off';
export type SessionType = 'power' | 'unilateral' | 'prehab' | 'upper' | 'activation' | 'cardio';
export type CardioMode = 'run' | 'bike';
export type CardioKind = 'intervals' | 'easy' | 'sprints';

export const CARDIO_MODE_LABEL: Record<CardioMode, string> = { run: 'Løb', bike: 'Cykling' };

export interface Profile {
  name: string;
  goal: Goal;
  level: Level;
  season: Season;
  /** 0 = mandag ... 6 = søndag */
  trainingDays: number[];
  matchDay: number | null;
  weeks: number;
  equipment: Equip[];
  startDate: string; // yyyy-MM-dd
  /** Cardio-dage (0 = mandag). Må gerne overlappe styrkedage. */
  cardioDays?: number[];
  cardioModes?: CardioMode[];
}

export interface PlannedExercise {
  exId: string;
  sets: number;
  dose: Dose;
  rest: number;
  done: boolean[];
  weights: string[];
}

export interface Session {
  id: string;
  date: string;
  week: number; // 1-baseret
  type: SessionType;
  title: string;
  light: boolean;
  note: string;
  exercises: PlannedExercise[];
  completedAt?: string;
}

export const GOAL_LABEL: Record<Goal, string> = {
  explosive: 'Eksplosivitet & sprint',
  strength: 'Styrke & duelstyrke',
  prevention: 'Skadesforebyggelse',
  allround: 'Allround sæsonform',
};

export const GOAL_DESC: Record<Goal, string> = {
  explosive: 'Hurtigere første skridt, højere spring og mere power.',
  strength: 'Stærkere ben og krop til dueller og skud.',
  prevention: 'Robuste baglår, lyske og ankler – færre skader.',
  allround: 'Balanceret mix af power, styrke og prehab.',
};

export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Begynder',
  intermediate: 'Øvet',
  advanced: 'Erfaren',
};

export const SEASON_LABEL: Record<Season, string> = {
  pre: 'Opbygning (pre-season)',
  in: 'I sæson',
  off: 'Off-season',
};

export const DAY_SHORT = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];

export const SESSION_META: Record<SessionType, { title: string; slots: [Category, number][]; heavy: boolean }> = {
  power: {
    title: 'Power & ben',
    slots: [['power', 2], ['strength', 1], ['unilateral', 1], ['prehab', 1], ['core', 1]],
    heavy: true,
  },
  unilateral: {
    title: 'Et-bens styrke',
    slots: [['power', 1], ['unilateral', 2], ['strength', 1], ['prehab', 1], ['core', 1]],
    heavy: true,
  },
  prehab: {
    title: 'Prehab & core',
    slots: [['prehab', 3], ['unilateral', 1], ['core', 2]],
    heavy: false,
  },
  upper: {
    title: 'Overkrop & rotation',
    slots: [['upper', 4], ['core', 2]],
    heavy: false,
  },
  activation: {
    title: 'Kampforberedelse (let)',
    slots: [['power', 1], ['prehab', 2], ['core', 1]],
    heavy: false,
  },
  cardio: {
    title: 'Cardio',
    slots: [],
    heavy: false,
  },
};

const GOAL_ORDER: Record<Goal, SessionType[]> = {
  explosive: ['power', 'upper', 'unilateral', 'prehab', 'power'],
  strength: ['unilateral', 'upper', 'power', 'prehab', 'unilateral'],
  prevention: ['prehab', 'unilateral', 'upper', 'power', 'prehab'],
  allround: ['power', 'upper', 'unilateral', 'prehab', 'upper'],
};

const BASE_SETS: Record<Category, number> = { power: 3, strength: 3, unilateral: 3, prehab: 2, core: 2, upper: 3, cardio: 1 };
const REST: Record<Category, number> = { power: 90, strength: 120, unilateral: 90, prehab: 60, core: 45, upper: 75, cardio: 120 };
const GOAL_BONUS: Record<Goal, Category[]> = {
  explosive: ['power'],
  strength: ['strength', 'unilateral'],
  prevention: ['prehab'],
  allround: [],
};

/** Hvor mange dage til næste kamp (1 = dagen før). null hvis ingen kamp. */
export function daysBeforeMatch(day: number, matchDay: number | null): number | null {
  if (matchDay === null) return null;
  return (matchDay - day + 7) % 7;
}
export function daysAfterMatch(day: number, matchDay: number | null): number | null {
  if (matchDay === null) return null;
  return (day - matchDay + 7) % 7;
}

/** Fordel sessionstyper på ugedage, med hensyn til kampdag. */
export function assignWeek(profile: Pick<Profile, 'goal' | 'trainingDays' | 'matchDay'>): Map<number, SessionType> {
  const days = [...profile.trainingDays].filter((d) => d !== profile.matchDay).sort((a, b) => a - b);
  const result = new Map<number, SessionType>();
  const md1 = days.filter((d) => daysBeforeMatch(d, profile.matchDay) === 1);
  md1.forEach((d) => result.set(d, 'activation'));
  const rest = days.filter((d) => !md1.includes(d));
  const types = GOAL_ORDER[profile.goal].slice(0, rest.length);
  const heavy = types.filter((t) => SESSION_META[t].heavy);
  const light = types.filter((t) => !SESSION_META[t].heavy);

  // Afstand til kamp: tunge pas så langt fra kamp som muligt (min. af før/efter, MD+1 straffes)
  const score = (d: number) => {
    if (profile.matchDay === null) return 0;
    const before = daysBeforeMatch(d, profile.matchDay)!;
    const after = daysAfterMatch(d, profile.matchDay)!;
    if (after === 1) return -1;
    return Math.min(before, after);
  };
  // Uden kamp: spred tunge pas jævnt ved at tage hver anden dag først
  const ordered =
    profile.matchDay === null
      ? [...rest.filter((_, i) => i % 2 === 0), ...rest.filter((_, i) => i % 2 === 1)]
      : [...rest].sort((a, b) => score(b) - score(a) || a - b);

  const heavyDays = ordered.slice(0, heavy.length).sort((a, b) => a - b);
  const lightDays = ordered.slice(heavy.length).sort((a, b) => a - b);
  heavyDays.forEach((d, i) => result.set(d, heavy[i]));
  // MD+1 får helst prehab
  const lightSorted = [...light].sort((a, b) => (a === 'prehab' ? -1 : 0) - (b === 'prehab' ? -1 : 0));
  const md1after = lightDays.find((d) => daysAfterMatch(d, profile.matchDay) === 1);
  if (md1after !== undefined && lightSorted.length) {
    result.set(md1after, lightSorted.shift()!);
  }
  lightDays.filter((d) => d !== md1after).forEach((d, i) => result.set(d, lightSorted[i]));
  return result;
}

export function weekPhase(week: number, total: number): { label: string; rpe: string } {
  if (total >= 4 && week === total) return { label: 'Deload', rpe: 'RPE 6 – let og frisk' };
  const half = Math.ceil(total / 2);
  if (week <= 2 && week <= half) return { label: 'Tilvænning', rpe: 'RPE 7 – 3 reps i reserve' };
  if (week < total - 1 || total < 4) return { label: 'Opbygning', rpe: 'RPE 8 – 2 reps i reserve' };
  return { label: 'Peak', rpe: 'RPE 8-9 – 1-2 reps i reserve' };
}

function prescribe(cat: Category, baseDose: Dose, profile: Profile, week: number, type: SessionType) {
  let sets = BASE_SETS[cat];
  if (GOAL_BONUS[profile.goal].includes(cat)) sets += 1;
  if (profile.level === 'beginner') sets -= 1;
  if (profile.level === 'advanced' && ['strength', 'unilateral', 'upper'].includes(cat)) sets += 1;

  const total = profile.weeks;
  const deload = total >= 4 && week === total;
  const secondHalf = week > Math.ceil(total / 2);
  if (secondHalf && !deload && ['strength', 'unilateral', 'upper', 'power'].includes(cat)) sets += 1;
  if (deload) sets -= 1;
  if (profile.season === 'in') sets = Math.min(sets, 3);
  if (type === 'activation') sets = 2;
  sets = Math.max(2, Math.min(5, sets));
  if (type === 'activation' || deload) sets = Math.max(1, Math.min(sets, 2));

  const dose: Dose = { ...baseDose };
  const step = Math.floor((week - 1) / 2);
  if (!deload && type !== 'activation') {
    if (dose.unit === 'sek') dose.amount += step * 5;
    else if (dose.unit === 'reps' && (cat === 'prehab' || cat === 'core')) dose.amount += step;
  }
  if (type === 'activation' && cat === 'power') dose.amount = Math.max(3, Math.round(dose.amount * 0.6));
  return { sets, dose, rest: type === 'activation' ? 60 : REST[cat] };
}

export function pickExercises(
  type: SessionType,
  equipment: Equip[],
  counters: Record<string, number>,
): { cat: Category; exId: string }[] {
  const meta = SESSION_META[type];
  const used = new Set<string>();
  const out: { cat: Category; exId: string }[] = [];
  for (const [cat, count] of meta.slots) {
    const pool = EXERCISES.filter((e) => e.category === cat && isAvailable(e, equipment));
    if (!pool.length) continue;
    for (let i = 0; i < count; i++) {
      let tries = 0;
      let ex = pool[(counters[cat] ?? 0) % pool.length];
      while (used.has(ex.id) && tries < pool.length) {
        counters[cat] = (counters[cat] ?? 0) + 1;
        ex = pool[counters[cat] % pool.length];
        tries++;
      }
      if (used.has(ex.id)) continue;
      counters[cat] = (counters[cat] ?? 0) + 1;
      used.add(ex.id);
      out.push({ cat, exId: ex.id });
    }
  }
  return out;
}

const CARDIO_KIND_LABEL: Record<CardioKind, string> = { intervals: 'Intervaller', easy: 'Rolig tur', sprints: 'Sprints' };
const CARDIO_NOTE: Record<CardioKind, string> = {
  intervals: '4×4-modellen: 90–95 % af maks puls i 4 min, 3 min rolig jog/tråd imellem. Varm op 10 min roligt.',
  easy: 'Snakketempo (zone 2) – du skal kunne føre en samtale.',
  sprints: 'Maks fart med fuld pause. Varm grundigt op med accelerationer.',
};

/** Hvilken slags cardio pas nr. i i ugen bliver (afhænger af antal cardio-dage). */
export function cardioPlan(days: number[], modes: CardioMode[]): Map<number, { mode: CardioMode; kind: CardioKind }> {
  const sorted = [...days].sort((a, b) => a - b);
  const kinds: CardioKind[] =
    sorted.length === 1 ? ['intervals'] : sorted.length === 2 ? ['intervals', 'easy'] : ['intervals', 'easy', 'sprints'];
  const m = modes.length ? modes : (['run'] as CardioMode[]);
  const res = new Map<number, { mode: CardioMode; kind: CardioKind }>();
  sorted.forEach((d, i) => res.set(d, { kind: kinds[i % kinds.length], mode: m[i % m.length] }));
  return res;
}

export function prescribeCardio(kind: CardioKind, mode: CardioMode, week: number, total: number) {
  const deload = total >= 4 && week === total;
  const step = Math.floor((week - 1) / 2);
  if (kind === 'easy') {
    const base = mode === 'bike' ? 40 : 30;
    return { sets: 1, dose: { amount: deload ? base - 5 : Math.min(base + 15, base + step * 5), unit: 'min' as const }, rest: 0 };
  }
  if (kind === 'intervals') {
    // 4×4-modellen (Helgerud m.fl. 2001): 4 × 4 min på 90–95 % af maks puls, 3 min aktiv pause
    return { sets: deload ? 3 : 4, dose: { amount: 4, unit: 'min' as const }, rest: 180 };
  }
  return { sets: deload ? 5 : Math.min(10, 6 + step * 2), dose: { amount: 20, unit: 'sek' as const }, rest: 100 };
}

export function generateProgram(profile: Profile): Session[] {
  const start = parseISO(profile.startDate);
  const weekStart = startOfWeek(start, { weekStartsOn: 1 });
  const assignment = assignWeek(profile);
  const dayOrder = [...assignment.keys()].sort((a, b) => a - b);

  // Samme øvelser hver uge (så progression kan følges) – vælges én gang
  const counters: Record<string, number> = {};
  const picks = new Map<number, { cat: Category; exId: string }[]>();
  for (const d of dayOrder) {
    const t = assignment.get(d)!;
    // Aktivering bruger egne tællere så den ikke "stjæler" fra de tunge pas
    picks.set(d, pickExercises(t, profile.equipment, t === 'activation' ? {} : counters));
  }

  const sessions: Session[] = [];
  for (let w = 1; w <= profile.weeks; w++) {
    const phase = weekPhase(w, profile.weeks);
    for (const d of dayOrder) {
      const date = addDays(weekStart, (w - 1) * 7 + d);
      if (date < start) continue;
      const type = assignment.get(d)!;
      const exercises: PlannedExercise[] = picks.get(d)!.map(({ cat, exId }) => {
        const ex = EXERCISES.find((e) => e.id === exId)!;
        const { sets, dose, rest } = prescribe(cat, ex.dose, profile, w, type);
        return { exId, sets, dose, rest, done: Array(sets).fill(false), weights: Array(sets).fill('') };
      });
      const ds = format(date, 'yyyy-MM-dd');
      sessions.push({
        id: `${ds}-${type}`,
        date: ds,
        week: w,
        type,
        title: SESSION_META[type].title,
        light: type === 'activation' || type === 'prehab' || phase.label === 'Deload',
        note: type === 'activation' ? 'Dagen før kamp: lav volumen, fuld fart, stop før du bliver træt.' : `${phase.label} · ${phase.rpe}`,
        exercises,
      });
    }
    const plan = cardioPlan(profile.cardioDays ?? [], profile.cardioModes ?? []);
    for (const [d, { mode, kind }] of plan) {
      const date = addDays(weekStart, (w - 1) * 7 + d);
      if (date < start) continue;
      const ds = format(date, 'yyyy-MM-dd');
      const { sets, dose, rest } = prescribeCardio(kind, mode, w, profile.weeks);
      sessions.push({
        id: `${ds}-cardio`,
        date: ds,
        week: w,
        type: 'cardio',
        title: `${CARDIO_MODE_LABEL[mode]} · ${CARDIO_KIND_LABEL[kind]}`,
        light: kind === 'easy',
        note: CARDIO_NOTE[kind],
        exercises: [{ exId: `${mode}-${kind}`, sets, dose, rest, done: Array(sets).fill(false), weights: Array(sets).fill('') }],
      });
    }
  }
  return sessions.sort((a, b) => a.date.localeCompare(b.date) || (a.type === 'cardio' ? 1 : -1));
}

export function sessionProgress(s: Session): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const e of s.exercises) {
    total += e.sets;
    done += e.done.filter(Boolean).length;
  }
  return { done, total };
}
