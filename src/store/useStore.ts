import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateProgram, type Profile, type Session } from '../logic/generator';
import { todayStr } from '../logic/date';

export type ThemePref = 'dark' | 'light' | 'system';

export interface HistoryEntry {
  sessionId: string;
  date: string;
  title: string;
  completedAt: string;
  exercises: { exId: string; setsDone: number; sets: number; weights: string[] }[];
}

interface State {
  profile: Profile | null;
  sessions: Session[];
  history: HistoryEntry[];
  theme: ThemePref;
  setProfile: (p: Profile) => void;
  toggleSet: (sid: string, ei: number, si: number) => void;
  toggleExercise: (sid: string, ei: number) => void;
  setWeight: (sid: string, ei: number, si: number, v: string) => void;
  swapExercise: (sid: string, ei: number, newId: string, everywhere: boolean) => void;
  finishSession: (sid: string) => void;
  reopenSession: (sid: string) => void;
  moveSession: (sid: string, newDate: string) => void;
  setTheme: (t: ThemePref) => void;
  resetAll: () => void;
  importData: (json: string) => boolean;
}

function updateSession(sessions: Session[], sid: string, fn: (s: Session) => Session): Session[] {
  return sessions.map((s) => (s.id === sid ? fn(s) : s));
}

function updateEx(s: Session, ei: number, fn: (e: Session['exercises'][number]) => Session['exercises'][number]): Session {
  return { ...s, exercises: s.exercises.map((e, i) => (i === ei ? fn(e) : e)) };
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      profile: null,
      sessions: [],
      history: [],
      theme: 'dark',

      setProfile: (p) => {
        const today = todayStr();
        // Behold allerede gennemførte pas
        const kept = get().sessions.filter((s) => s.completedAt && s.date < today);
        const fresh = generateProgram(p).filter((s) => !kept.some((k) => k.id === s.id));
        set({ profile: p, sessions: [...kept, ...fresh].sort((a, b) => a.date.localeCompare(b.date)) });
      },

      toggleSet: (sid, ei, si) =>
        set((st) => ({
          sessions: updateSession(st.sessions, sid, (s) =>
            updateEx(s, ei, (e) => ({ ...e, done: e.done.map((d, i) => (i === si ? !d : d)) })),
          ),
        })),

      toggleExercise: (sid, ei) =>
        set((st) => ({
          sessions: updateSession(st.sessions, sid, (s) =>
            updateEx(s, ei, (e) => {
              const all = e.done.every(Boolean);
              return { ...e, done: e.done.map(() => !all) };
            }),
          ),
        })),

      setWeight: (sid, ei, si, v) =>
        set((st) => ({
          sessions: updateSession(st.sessions, sid, (s) =>
            updateEx(s, ei, (e) => ({ ...e, weights: e.weights.map((w, i) => (i === si ? v : w)) })),
          ),
        })),

      swapExercise: (sid, ei, newId, everywhere) =>
        set((st) => {
          const target = st.sessions.find((s) => s.id === sid);
          if (!target) return st;
          const oldId = target.exercises[ei].exId;
          return {
            sessions: st.sessions.map((s) => {
              if (s.id === sid) return updateEx(s, ei, (e) => ({ ...e, exId: newId, weights: e.weights.map(() => '') }));
              if (everywhere && !s.completedAt && s.date >= target.date)
                return {
                  ...s,
                  exercises: s.exercises.map((e) => (e.exId === oldId ? { ...e, exId: newId } : e)),
                };
              return s;
            }),
          };
        }),

      finishSession: (sid) =>
        set((st) => {
          const s = st.sessions.find((x) => x.id === sid);
          if (!s) return st;
          const now = new Date().toISOString();
          const entry: HistoryEntry = {
            sessionId: s.id,
            date: s.date,
            title: s.title,
            completedAt: now,
            exercises: s.exercises.map((e) => ({
              exId: e.exId,
              sets: e.sets,
              setsDone: e.done.filter(Boolean).length,
              weights: e.weights,
            })),
          };
          return {
            sessions: updateSession(st.sessions, sid, (x) => ({ ...x, completedAt: now })),
            history: [...st.history.filter((h) => h.sessionId !== sid), entry],
          };
        }),

      reopenSession: (sid) =>
        set((st) => ({
          sessions: updateSession(st.sessions, sid, (x) => ({ ...x, completedAt: undefined })),
          history: st.history.filter((h) => h.sessionId !== sid),
        })),

      moveSession: (sid, newDate) =>
        set((st) => {
          const s = st.sessions.find((x) => x.id === sid);
          if (!s) return st;
          const newId = `${newDate}-${s.type}`;
          // samme type findes allerede den dag → byt dato
          const other = st.sessions.find((x) => x.id === newId);
          return {
            sessions: st.sessions
              .map((x) => {
                if (x.id === sid) return { ...x, date: newDate, id: newId };
                if (other && x.id === other.id) return { ...x, date: s.date, id: s.id };
                return x;
              })
              .sort((a, b) => a.date.localeCompare(b.date)),
          };
        }),

      setTheme: (t) => set({ theme: t }),

      resetAll: () => set({ profile: null, sessions: [], history: [] }),

      importData: (json) => {
        try {
          const d = JSON.parse(json);
          if (!Array.isArray(d.sessions)) return false;
          set({ profile: d.profile ?? null, sessions: d.sessions, history: d.history ?? [], theme: d.theme ?? 'dark' });
          return true;
        } catch {
          return false;
        }
      },
    }),
    { name: 'fodbold-styrke-v1' },
  ),
);
