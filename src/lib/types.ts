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
  /** Which roster character clears it (empty = not assigned). */
  char: string;
  note?: string;
}

export interface RosterChar { name: string; job: string; level: number | null; role: string }

export interface CrystalRules {
  /** Weekly crystals each character can sell. */
  perCharacter: number;
  /** Weekly crystals across the account/world; null until confirmed in game. */
  weeklyCap: number | null;
  note?: string;
}

export interface SheetRow { label: string; value: string }
export interface Symbol { name: string; level: number }
export interface Symbols { arcane: Symbol[]; sacred: Symbol[] }

export interface LegionBoardRow { stat: string; value: string; points: number; max: number }
export interface LegionMember { job: string; level: number; name: string; grade: string }
export interface Legion {
  rank: string; level: number | null; raidPower: number | null; artifactLevel: number | null; coins: number | null;
  assigned: number | null; slots: number | null; board: LegionBoardRow[]; members: LegionMember[];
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
  roster: RosterChar[];
  crystals: CrystalRules;
  sheet: SheetRow[];
  symbols: Symbols;
  legion: Legion | null;
  bosses: Boss[];
  weeks: Week[];
  drops: Drop[];
  goals: Goal[];
  notes: Note[];
}
