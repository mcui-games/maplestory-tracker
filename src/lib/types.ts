export const GOAL_GROUPS = ['now', 'next', 'later'] as const;
export type GoalGroup = (typeof GOAL_GROUPS)[number];

export const BOSS_STATUSES = ['clearing', 'next', 'later'] as const;
export type BossStatus = (typeof BOSS_STATUSES)[number];

/** Numbers a goal can follow automatically. */
export const METRICS = ['level', 'combatPower', 'bank', 'legionLevel'] as const;
export type Metric = (typeof METRICS)[number];

export interface Character {
  name: string;
  job: string;
  world: string;
  level: number | null;
  expPercent: number | null;
  combatPower: number | null;
  legionLevel: number | null;
  /** Date these numbers were read from the game (YYYY-MM-DD). */
  asOf: string | null;
}

export interface Boss {
  id: string;
  name: string;
  difficulty: string;
  /** Mesos per clear; null until entered. */
  mesos: number | null;
  status: BossStatus;
  note?: string;
}

/** One weekly check-in, taken after the Thursday boss reset. */
export interface Week {
  /** Start of the boss week (the reset date, YYYY-MM-DD). */
  week: string;
  bank: number | null;
  income: number | null;
  spent: number | null;
  level: number | null;
  combatPower: number | null;
  note?: string;
}

export interface Drop {
  date: string;
  item: string;
  boss: string;
  note?: string;
}

export interface Goal {
  id: string;
  title: string;
  group: GoalGroup;
  metric?: { kind: Metric; target: number };
  /** Date finished (YYYY-MM-DD); absent while open. */
  done?: string;
  note?: string;
}

export interface Note {
  date: string;
  text: string;
}

export interface Tracker {
  character: Character;
  bosses: Boss[];
  weeks: Week[];
  drops: Drop[];
  goals: Goal[];
  notes: Note[];
}
