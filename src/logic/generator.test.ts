import { describe, expect, it } from 'vitest';
import { EX_BY_ID, isAvailable, type Equip } from '../data/exercises';
import { assignWeek, generateProgram, SESSION_META, type Profile } from './generator';
import { EXERCISES } from '../data/exercises';
import { POSES } from '../data/poses';

const base: Profile = {
  name: 'Test',
  goal: 'allround',
  level: 'intermediate',
  season: 'in',
  trainingDays: [0, 2, 4],
  matchDay: 5,
  weeks: 6,
  equipment: ['db', 'kb', 'bench', 'cable'],
  startDate: '2026-12-07', // mandag
};

describe('assignWeek', () => {
  it('giver aktivering dagen før kamp og ingen tunge pas der', () => {
    const m = assignWeek(base);
    expect(m.get(4)).toBe('activation'); // fredag før lørdagskamp
    for (const [d, t] of m) {
      if ((5 - d + 7) % 7 === 1) expect(SESSION_META[t].heavy).toBe(false);
    }
  });
  it('lægger aldrig træning på kampdag', () => {
    const m = assignWeek({ ...base, trainingDays: [0, 1, 3, 5, 6] });
    expect(m.has(5)).toBe(false);
  });
  it('dagen efter kamp er let', () => {
    const m = assignWeek({ ...base, trainingDays: [0, 2, 6], matchDay: 5, goal: 'explosive' });
    expect(SESSION_META[m.get(6)!].heavy).toBe(false);
  });
  it('alle goals og dag-kombinationer giver et pas pr. dag', () => {
    for (const goal of ['explosive', 'strength', 'prevention', 'allround'] as const)
      for (let n = 2; n <= 5; n++) {
        const days = [0, 1, 2, 3, 4, 6].slice(0, n);
        const m = assignWeek({ goal, trainingDays: days, matchDay: 5 });
        expect([...m.keys()].sort()).toEqual(days);
        for (const t of m.values()) expect(t).toBeDefined();
        const none = assignWeek({ goal, trainingDays: days, matchDay: null });
        expect(none.size).toBe(n);
      }
  });
});

describe('generateProgram', () => {
  it('laver korrekt antal pas', () => {
    const s = generateProgram(base);
    expect(s.length).toBe(18);
    expect(new Set(s.map((x) => x.id)).size).toBe(18);
  });
  it('bruger kun tilgængeligt udstyr', () => {
    const combos: Equip[][] = [[], ['db'], ['kb'], ['cable'], ['db', 'bench'], ['kb', 'cable']];
    for (const equipment of combos) {
      const s = generateProgram({ ...base, equipment });
      for (const sess of s) {
        expect(sess.exercises.length).toBeGreaterThan(0);
        for (const e of sess.exercises) expect(isAvailable(EX_BY_ID[e.exId], equipment)).toBe(true);
        expect(new Set(sess.exercises.map((e) => e.exId)).size).toBe(sess.exercises.length);
      }
    }
  });
  it('deload-ugen har færre sæt end ugen før', () => {
    const s = generateProgram({ ...base, season: 'off' });
    const sets = (w: number) => s.filter((x) => x.week === w).reduce((a, x) => a + x.exercises.reduce((b, e) => b + e.sets, 0), 0);
    expect(sets(6)).toBeLessThan(sets(5));
  });
  it('springer dage før startdato over', () => {
    const s = generateProgram({ ...base, startDate: '2026-12-09' });
    expect(s.every((x) => x.date >= '2026-12-09')).toBe(true);
  });
});

describe('cardio', () => {
  it('lægger cardio ind, også samme dag som styrke, og uden kampdag', () => {
    const p = { ...base, matchDay: null, cardioDays: [0, 3], cardioModes: ['run', 'bike'] as ('run' | 'bike')[] };
    const s = generateProgram(p);
    const cardio = s.filter((x) => x.type === 'cardio');
    expect(cardio.length).toBe(12);
    expect(new Set(s.map((x) => x.id)).size).toBe(s.length);
    expect(cardio.every((c) => EX_BY_ID[c.exercises[0].exId]?.category === 'cardio')).toBe(true);
    expect(cardio.some((c) => c.title.startsWith('Løb'))).toBe(true);
    expect(cardio.some((c) => c.title.startsWith('Cykling'))).toBe(true);
    // mandag har både styrke og cardio
    expect(s.filter((x) => x.date === '2026-12-07').length).toBe(2);
  });
  it('intervaller følger 4×4 og er lettere i deload', () => {
    const s = generateProgram({ ...base, weeks: 8, cardioDays: [1], cardioModes: ['run'] }).filter((x) => x.type === 'cardio');
    const ex = s.map((x) => x.exercises[0]);
    expect(ex.slice(0, -1).every((e) => e.sets === 4 && e.dose.amount === 4 && e.dose.unit === 'min' && e.rest === 180)).toBe(true);
    expect(ex[ex.length - 1].sets).toBe(3);
  });
  it('ingen cardio når der ikke er valgt dage', () => {
    expect(generateProgram(base).some((x) => x.type === 'cardio')).toBe(false);
  });
});

describe('data', () => {
  it('alle alternativer og poses findes', () => {
    for (const e of EXERCISES) {
      expect(POSES[e.pose]).toBeDefined();
      for (const a of e.alternatives) expect(EX_BY_ID[a], `${e.id} -> ${a}`).toBeDefined();
    }
  });
});
