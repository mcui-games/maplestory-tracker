import type { Goal, Metric, Tracker, Week } from './types';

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

/** What a full week of the bosses you're clearing pays, and how many still lack a value. */
export function weeklyBossValue(t: Tracker) {
  const clearing = t.bosses.filter((b) => b.status === 'clearing');
  const total = clearing.reduce((s, b) => s + (b.mesos ?? 0), 0);
  const missing = clearing.filter((b) => b.mesos === null).length;
  return { clearing, total, missing };
}

/** Total mesos put into gear across all check-ins. */
export const totalSpent = (t: Tracker) => t.weeks.reduce((s, w) => s + (w.spent ?? 0), 0);

/** Average weekly income over the last `n` check-ins that recorded one. */
export function averageIncome(t: Tracker, n = 4): number | null {
  const vals = t.weeks.map((w) => w.income).filter((v): v is number => v !== null).slice(-n);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}
