import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { bossWeekId } from './clock';
import { parseTracker } from './data';
import type { Tracker } from './types';

const CHECKS_KEY = 'maple-tracker:checks:v1';

interface Checks { week: string; ids: string[] }

/** This week's boss checkboxes live in the browser and clear themselves at the Thursday reset. */
function readChecks(week: string): string[] {
  try {
    const raw = window.localStorage.getItem(CHECKS_KEY);
    if (!raw || raw.length > 20_000) return [];
    const parsed = JSON.parse(raw) as Partial<Checks>;
    if (parsed.week !== week || !Array.isArray(parsed.ids)) return [];
    return parsed.ids.filter((x): x is string => typeof x === 'string' && x.length <= 40).slice(0, 200);
  } catch { return []; }
}

function writeChecks(c: Checks) {
  try { window.localStorage.setItem(CHECKS_KEY, JSON.stringify(c)); } catch { /* storage blocked */ }
}

/** Current time, ticking every 30 s so countdowns and the boss week stay fresh. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

interface Store {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  tracker: Tracker | null;
  issues: string[];
  week: string;
  checked: Set<string>;
  toggle: (bossId: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const now = useNow();
  const week = bossWeekId(now);
  const [status, setStatus] = useState<Store['status']>('loading');
  const [error, setError] = useState<string>();
  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [checks, setChecks] = useState<Checks>(() => ({ week, ids: readChecks(week) }));

  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}data/tracker.json`, { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(`Couldn't load tracker.json (${r.status})`); return r.text(); })
      .then((text) => {
        const parsed = parseTracker(text);
        if (!alive) return;
        setTracker(parsed.tracker);
        setIssues(parsed.issues);
        setStatus('ready');
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : String(e));
        setStatus('error');
      });
    return () => { alive = false; };
  }, []);

  // A new boss week starts with empty boxes.
  useEffect(() => {
    if (checks.week !== week) setChecks({ week, ids: [] });
  }, [week, checks.week]);

  useEffect(() => { writeChecks(checks); }, [checks]);

  const toggle = useCallback((id: string) => {
    setChecks((c) => ({ week: c.week, ids: c.ids.includes(id) ? c.ids.filter((x) => x !== id) : [...c.ids, id] }));
  }, []);

  const store: Store = { status, error, tracker, issues, week, checked: new Set(checks.ids), toggle };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
