import {
  BOSS_STATUSES, GOAL_GROUPS, METRICS,
  type Boss, type Character, type CrystalRules, type Legion, type Metric, type RosterChar, type SheetRow, type Symbols, type Drop, type Goal, type Note, type Tracker, type Week,
} from './types';

/**
 * tracker.json is read defensively: anything malformed is dropped with a note instead of
 * breaking the page. Text is length-capped and numbers must be finite and non-negative.
 */
export const LIMITS = { fileBytes: 1_000_000, rows: 2000, text: 120, longText: 2000 };

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => !!v && typeof v === 'object' && !Array.isArray(v);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const str = (v: unknown, max = LIMITS.text): string =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';
const optStr = (v: unknown, max = LIMITS.longText): string | undefined => str(v, max) || undefined;
const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
const date = (v: unknown): string | null => (typeof v === 'string' && DATE.test(v) ? v : null);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
  (list as readonly unknown[]).includes(v) ? (v as T) : fallback;

function list<T>(v: unknown, name: string, issues: string[], fn: (r: Rec, i: number) => T | null): T[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) { issues.push(`${name} isn't a list, so it was skipped.`); return []; }
  const out: T[] = [];
  v.slice(0, LIMITS.rows).forEach((r, i) => {
    const row = isRec(r) ? fn(r, i) : null;
    if (row) out.push(row);
    else issues.push(`${name} row ${i + 1} was skipped.`);
  });
  return out;
}

function character(v: unknown): Character {
  const r = isRec(v) ? v : {};
  const exp = num(r.expPercent);
  return {
    name: str(r.name) || 'My character',
    job: str(r.job),
    world: str(r.world),
    level: num(r.level),
    expPercent: exp === null ? null : Math.min(exp, 100),
    combatPower: num(r.combatPower),
    legionLevel: num(r.legionLevel),
    asOf: date(r.asOf),
  };
}

export function parseTracker(text: string): { tracker: Tracker; issues: string[] } {
  if (text.length > LIMITS.fileBytes) throw new Error('tracker.json is too large.');
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error("tracker.json isn't valid JSON."); }
  if (!isRec(raw)) throw new Error('tracker.json should be an object.');
  const issues: string[] = [];

  const bosses = list<Boss>(raw.bosses, 'Bosses', issues, (r, i) => {
    const name = str(r.name);
    if (!name) return null;
    return {
      id: str(r.id, 40) || `boss-${i + 1}`,
      name,
      difficulty: str(r.difficulty, 20),
      mesos: num(r.mesos),
      status: oneOf(r.status, BOSS_STATUSES, 'later'),
      char: str(r.char, 40),
      note: optStr(r.note, LIMITS.text),
    };
  });

  const roster = list<RosterChar>(raw.roster, 'Roster', issues, (r) => {
    const role = str(r.role, 60);
    return role ? { name: str(r.name, 40), job: str(r.job, 40), level: num(r.level), role } : null;
  }).slice(0, 12);

  const c = isRec(raw.crystals) ? raw.crystals : {};
  const crystals: CrystalRules = {
    perCharacter: Math.min(num(c.perCharacter) ?? 14, 50),
    weeklyCap: num(c.weeklyCap),
    note: optStr(c.note, LIMITS.longText),
  };

  // Character sheet: [label, value] pairs copied from the in-game stat window.
  const sheet: SheetRow[] = (Array.isArray(raw.sheet) ? raw.sheet.slice(0, 80) : []).flatMap((row) =>
    Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string' ? [{ label: str(row[0], 40), value: str(row[1], 40) }] : []);

  const sym = isRec(raw.symbols) ? raw.symbols : {};
  const symList = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, 12) : []).flatMap((x) => {
    if (!isRec(x)) return [];
    const name = str(x.name, 40), level = num(x.level);
    return name && level !== null ? [{ name, level: Math.min(level, max) }] : [];
  });
  const symbols: Symbols = { arcane: symList(sym.arcane, 20), sacred: symList(sym.sacred, 11) };

  let legion: Legion | null = null;
  if (isRec(raw.legion)) {
    const l = raw.legion;
    legion = {
      rank: str(l.rank, 40), level: num(l.level), raidPower: num(l.raidPower), artifactLevel: num(l.artifactLevel),
      coins: num(l.coins), assigned: num(l.assigned), slots: num(l.slots),
      board: (Array.isArray(l.board) ? l.board.slice(0, 30) : []).flatMap((b) => {
        if (!isRec(b)) return [];
        const stat = str(b.stat, 40), points = num(b.points), max = num(b.max);
        return stat && points !== null && max ? [{ stat, value: str(b.value, 20), points: Math.min(points, max), max }] : [];
      }),
      members: (Array.isArray(l.members) ? l.members.slice(0, 80) : []).flatMap((m) => {
        if (!isRec(m)) return [];
        const job = str(m.job, 40), level = num(m.level);
        return job && level !== null ? [{ job, level, name: str(m.name, 40), grade: str(m.grade, 6) }] : [];
      }),
    };
  }

  const weeks = list<Week>(raw.weeks, 'Weeks', issues, (r) => {
    const week = date(r.week);
    if (!week) return null;
    return {
      week,
      bank: num(r.bank),
      income: num(r.income),
      spent: num(r.spent),
      level: num(r.level),
      combatPower: num(r.combatPower),
      note: optStr(r.note),
    };
  }).sort((a, b) => a.week.localeCompare(b.week));

  const drops = list<Drop>(raw.drops, 'Drops', issues, (r) => {
    const d = date(r.date);
    const item = str(r.item);
    if (!d || !item) return null;
    return { date: d, item, boss: str(r.boss), note: optStr(r.note, LIMITS.text) };
  }).sort((a, b) => b.date.localeCompare(a.date));

  const goals = list<Goal>(raw.goals, 'Goals', issues, (r, i) => {
    const title = str(r.title);
    if (!title) return null;
    const g: Goal = { id: str(r.id, 40) || `goal-${i + 1}`, title, group: oneOf(r.group, GOAL_GROUPS, 'later') };
    if (isRec(r.metric)) {
      const target = num(r.metric.target);
      if ((METRICS as readonly unknown[]).includes(r.metric.kind) && target !== null) {
        g.metric = { kind: r.metric.kind as Metric, target };
      }
    }
    const done = date(r.done);
    if (done) g.done = done;
    const note = optStr(r.note, LIMITS.text);
    if (note) g.note = note;
    return g;
  });

  const notes = list<Note>(raw.notes, 'Notes', issues, (r) => {
    const d = date(r.date);
    const text = str(r.text, LIMITS.longText);
    return d && text ? { date: d, text } : null;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return { tracker: { character: character(raw.character), roster, crystals, sheet, symbols, legion, bosses, weeks, drops, goals, notes }, issues };
}
