/**
 * MapleStory (GMS) resets: dailies at 00:00 UTC, weekly bosses at 00:00 UTC on Thursday.
 * The boss week is identified by the date of the reset that started it.
 */
const DAY_MS = 24 * 3600 * 1000;
const THURSDAY = 4;

export function nextDailyReset(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
}

/** The Thursday 00:00 UTC reset that started the current boss week. */
export function bossWeekStart(now: Date): Date {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const back = (now.getUTCDay() - THURSDAY + 7) % 7;
  return new Date(midnight - back * DAY_MS);
}

export function nextBossReset(now: Date): Date {
  return new Date(bossWeekStart(now).getTime() + 7 * DAY_MS);
}

/** YYYY-MM-DD of the current boss week, used to key weekly checkboxes and check-ins. */
export const bossWeekId = (now: Date) => bossWeekStart(now).toISOString().slice(0, 10);

const pad2 = (n: number) => String(n).padStart(2, '0');

/** "in 1 h 05 m" / "in 12 m" / "in 3 days". */
export function untilLabel(from: Date, to: Date): string {
  const s = Math.max(0, Math.round((to.getTime() - from.getTime()) / 1000));
  if (s < 60) return `in ${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `in ${m} m`;
  const h = Math.floor(m / 60);
  if (h < 48) return `in ${h} h ${pad2(m % 60)} m`;
  return `in ${Math.round(h / 24)} days`;
}
