import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bossWeekId, bossWeekStart, nextBossReset, nextDailyReset } from './clock';
import { parseTracker } from './data';
import { goalProgress, metricNow, weeklyBossValue } from './derived';
import { day, mesos } from './format';

describe('resets', () => {
  it('starts the boss week at Thursday 00:00 UTC', () => {
    // Wednesday 2026-12-16 23:59 UTC still belongs to the week that began Thursday Dec 10.
    expect(bossWeekId(new Date('2026-12-16T23:59:00Z'))).toBe('2026-12-10');
    expect(bossWeekId(new Date('2026-12-17T00:00:00Z'))).toBe('2026-12-17');
    expect(bossWeekStart(new Date('2026-12-20T12:00:00Z')).toISOString()).toBe('2026-12-17T00:00:00.000Z');
  });
  it('finds the next resets', () => {
    expect(nextBossReset(new Date('2026-12-17T00:00:00Z')).toISOString()).toBe('2026-12-24T00:00:00.000Z');
    expect(nextDailyReset(new Date('2026-12-31T23:30:00Z')).toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
});

describe('formatting', () => {
  it('shortens mesos the way the game does', () => {
    expect(mesos(950_000_000)).toBe('950M');
    expect(mesos(12_400_000_000)).toBe('12.4B');
    expect(mesos(1_250_000_000_000)).toBe('1.25T');
    expect(mesos(null)).toBe('—');
  });
  it('prints dates without time-zone drift', () => {
    expect(day('2026-12-17')).toBe('Dec 17, 2026');
  });
});

describe('tracker.json', () => {
  it('drops bad rows instead of breaking', () => {
    const { tracker, issues } = parseTracker(JSON.stringify({
      character: { name: 'X', level: -5, expPercent: 140, combatPower: 'lots' },
      bosses: [{ name: 'Lotus', status: 'clearing', mesos: 1e9 }, { status: 'clearing' }, 'junk'],
      weeks: [{ week: '2026-12-24', bank: 5e9 }, { week: 'soon', bank: 1 }, { week: '2026-12-17', bank: 4e9 }],
      goals: [{ title: 'Lv 275', group: 'now', metric: { kind: 'level', target: 275 } }, { title: 'Bad', metric: { kind: 'nope', target: 1 } }],
    }));
    expect(tracker.character.level).toBeNull();
    expect(tracker.character.expPercent).toBe(100);
    expect(tracker.character.combatPower).toBeNull();
    expect(tracker.bosses).toHaveLength(1);
    expect(tracker.weeks.map((w) => w.week)).toEqual(['2026-12-17', '2026-12-24']);
    expect(tracker.goals[1].metric).toBeUndefined();
    expect(tracker.goals[1].group).toBe('later');
    expect(issues.length).toBe(3);
  });
  it('rejects text that is not a JSON object', () => {
    expect(() => parseTracker('nope')).toThrow();
    expect(() => parseTracker('[]')).toThrow();
  });
  it('reads the repo copy cleanly', () => {
    const { issues } = parseTracker(readFileSync('public/data/tracker.json', 'utf8'));
    expect(issues).toEqual([]);
  });
});

describe('crystal limits', () => {
  const many = (char: string, n: number, value: number) =>
    Array.from({ length: n }, (_, i) => ({ id: `${char}-${i}`, name: `Boss ${i}`, status: 'clearing', mesos: value + i, char }));
  it('only counts each character\'s top 14', () => {
    const { tracker } = parseTracker(JSON.stringify({ bosses: many('A', 16, 100), crystals: { perCharacter: 14 } }));
    const v = weeklyBossValue(tracker);
    expect(v.crystals).toBe(14);
    // the two cheapest (100, 101) are dropped
    expect(v.total).toBe(Array.from({ length: 14 }, (_, i) => 102 + i).reduce((a, b) => a + b, 0));
  });
  it('applies a confirmed account cap to the most valuable crystals', () => {
    const { tracker } = parseTracker(JSON.stringify({ bosses: [...many('A', 3, 1000), ...many('B', 3, 10)], crystals: { perCharacter: 14, weeklyCap: 4 } }));
    expect(weeklyBossValue(tracker).total).toBe(1000 + 1001 + 1002 + 12);
  });
  it('matches the real roster: 32 crystals, about 3.76B', () => {
    const { tracker } = parseTracker(readFileSync('public/data/tracker.json', 'utf8'));
    const v = weeklyBossValue(tracker);
    expect(v.crystals).toBe(32);
    expect(Math.round(v.total / 1e6)).toBe(3763);
    expect(v.perChar.map((c) => c.char)).toEqual(['Noctyra', 'Airtyra', 'Koküshibø']);
  });
});

describe('derived numbers', () => {
  const { tracker } = parseTracker(JSON.stringify({
    character: { name: 'NW', level: 270, combatPower: 40e6 },
    bosses: [{ id: 'a', name: 'Lotus', status: 'clearing', mesos: 2e9 }, { id: 'b', name: 'Damien', status: 'clearing' }, { id: 'c', name: 'Will', status: 'next', mesos: 9e9 }],
    weeks: [{ week: '2026-12-17', bank: 10e9 }],
    goals: [
      { id: 'g1', title: 'Lv 275', group: 'now', metric: { kind: 'level', target: 275 } },
      { id: 'g2', title: '20B', group: 'now', metric: { kind: 'bank', target: 20e9 } },
      { id: 'g3', title: 'Done one', group: 'now', done: '2026-12-01' },
    ],
  }));
  it('adds up weekly boss value and flags missing values', () => {
    expect(weeklyBossValue(tracker)).toMatchObject({ total: 2e9, missing: 1 });
  });
  it('fills goal bars from real numbers', () => {
    expect(metricNow(tracker, 'bank')).toBe(10e9);
    expect(goalProgress(tracker, tracker.goals[0])).toBeCloseTo(270 / 275);
    expect(goalProgress(tracker, tracker.goals[1])).toBe(0.5);
    expect(goalProgress(tracker, tracker.goals[2])).toBe(1);
  });
});
