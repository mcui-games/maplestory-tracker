import { Empty, GoalRow, Window } from '../components/bits';
import { day } from '../lib/format';
import type { GoalGroup, Tracker } from '../lib/types';

const GROUPS: [GoalGroup, string][] = [['now', 'In progress'], ['next', 'Up next'], ['later', 'Someday']];

export function GoalsPage({ t }: { t: Tracker }) {
  const done = t.goals.filter((g) => g.done).sort((a, b) => (b.done ?? '').localeCompare(a.done ?? ''));
  return (
    <>
      {GROUPS.map(([group, title]) => {
        const list = t.goals.filter((g) => g.group === group && !g.done);
        return (
          <Window key={group} title={title}>
            {list.length === 0 ? <Empty>Nothing here yet.</Empty> : (
              <ul className="goals">{list.map((g) => <GoalRow key={g.id} t={t} g={g} />)}</ul>
            )}
          </Window>
        );
      })}

      {done.length > 0 && (
        <Window title="Completed">
          <ul className="goals">{done.map((g) => <GoalRow key={g.id} t={t} g={g} />)}</ul>
        </Window>
      )}

      <Window title="Thoughts">
        {t.notes.length === 0 ? <Empty>No notes yet.</Empty> : (
          <ul className="notes">
            {t.notes.map((n, i) => <li key={`${n.date}-${i}`}><span className="muted small">{day(n.date)}</span><p>{n.text}</p></li>)}
          </ul>
        )}
      </Window>
    </>
  );
}
