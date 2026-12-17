import type { Boss, Goal, Metric, Tracker, Week } from './types';

export const METRIC_LABEL: Record<Metric, string> = {
  level: 'Level',
  combatPower: 'Combat Power',
  bank: 'Mesos',
  legionLevel: 'Legion',
};

export const latestWeek = (t: Tracker): Week | undefined => t.weeks[t.weeks.length - 1];
export const previousWeek = (t: Tracker): Week | undefined => t.weeks[t.weeks.length - 2];

/** Most recent non-empty value of a weekly field. */
function lastKnown(t: Tracker, key: 'bank' | 'level' | 'combatPower'): number | null {
  for (let i = t.weeks.length - 1; i >= 0; i--) {
    const v = t.weeks[i][key];
    if (v !== null) return v;
  }
  return null;
}

/** Today's value for a goal metric: character sheet first, then the latest check-in. */
export function metricNow(t: Tracker, kind: Metric): number | null {
  switch (kind) {
    case 'level': return t.character.level ?? lastKnown(t, 'level');
    case 'combatPower': return t.character.combatPower ?? lastKnown(t, 'combatPower');
    case 'legionLevel': return t.character.legionLevel;
    case 'bank': return lastKnown(t, 'bank');
  }
}

/** 0..1, or null when the goal has no number to follow. Finished goals are full. */
export function goalProgress(t: Tracker, g: Goal): number | null {
  if (g.done) return 1;
  if (!g.metric || g.metric.target <= 0) return null;
  const now = metricNow(t, g.metric.kind);
  if (now === null) return null;
  return Math.max(0, Math.min(1, now / g.metric.target));
}

export interface CharBosses {
  char: string;
  bosses: Boss[];
  /** Crystals that count toward the per-character weekly limit (highest value first). */
  counted: number;
  total: number;
  missing: number;
}

/**
 * What a full week of the bosses you're clearing pays. Each character sells only its
 * highest-value crystals up to the per-character limit; a known account cap is applied last.
 */
export function weeklyBossValue(t: Tracker) {
  const clearing = t.bosses.filter((b) => b.status === 'clearing');
  const order = [...t.roster.map((r) => r.name).filter(Boolean), ...clearing.map((b) => b.char)];
  const chars = [...new Set(order)].filter((c) => clearing.some((b) => b.char === c));
  const perChar: CharBosses[] = chars.map((char) => {
    const bosses = clearing.filter((b) => b.char === char).sort((a, b) => (b.mesos ?? 0) - (a.mesos ?? 0));
    const counted = bosses.slice(0, t.crystals.perCharacter);
    return {
      char, bosses, counted: counted.length,
      total: counted.reduce((s, b) => s + (b.mesos ?? 0), 0),
      missing: bosses.filter((b) => b.mesos === null).length,
    };
  });
  const crystals = perChar.reduce((s, c) => s + c.counted, 0);
  const cap = t.crystals.weeklyCap;
  let total = perChar.reduce((s, c) => s + c.total, 0);
  if (cap !== null && crystals > cap) {
    // Over the cap: keep only the most valuable crystals account-wide.
    const values = perChar.flatMap((c) => c.bosses.slice(0, t.crystals.perCharacter).map((b) => b.mesos ?? 0)).sort((a, b) => b - a);
    total = values.slice(0, cap).reduce((s, v) => s + v, 0);
  }
  return { clearing, perChar, crystals, cap, total, missing: perChar.reduce((s, c) => s + c.missing, 0) };
}

/** Total mesos put into gear across all check-ins. */
export const totalSpent = (t: Tracker) => t.weeks.reduce((s, w) => s + (w.spent ?? 0), 0);

/** Average weekly income over the last `n` check-ins that recorded one. */
export function averageIncome(t: Tracker, n = 4): number | null {
  const vals = t.weeks.map((w) => w.income).filter((v): v is number => v !== null).slice(-n);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}
