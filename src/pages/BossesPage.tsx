import { Coin, Crystal } from '../components/art';
import { Empty, Window } from '../components/bits';
import { weeklyBossValue } from '../lib/derived';
import { day, mesos } from '../lib/format';
import { useStore } from '../lib/store';
import type { Boss, BossStatus, Tracker } from '../lib/types';

const GROUPS: [BossStatus, string, string][] = [
  ['clearing', 'Clearing weekly', 'Tick each one off as you clear it. Boxes empty at the boss reset.'],
  ['next', 'Up next', 'The next bosses to unlock.'],
  ['later', 'Later', 'Long-term targets.'],
];

function BossLine({ b, checkable }: { b: Boss; checkable: boolean }) {
  const { checked, toggle } = useStore();
  const on = checked.has(b.id);
  const name = <><strong>{b.difficulty ? `${b.difficulty} ` : ''}{b.name}</strong>{b.note && <span className="muted small"> · {b.note}</span>}</>;
  return (
    <li className={`boss${on ? ' boss--done' : ''}`}>
      {checkable
        ? <label className="boss-check"><input type="checkbox" checked={on} onChange={() => toggle(b.id)} /> <span>{name}</span></label>
        : <span>{name}</span>}
      <span className="boss-mesos">{b.mesos === null ? <span className="muted">—</span> : mesos(b.mesos)}</span>
    </li>
  );
}

export function BossesPage({ t }: { t: Tracker }) {
  const { checked } = useStore();
  const { clearing, total, missing } = weeklyBossValue(t);
  const doneValue = clearing.filter((b) => checked.has(b.id)).reduce((s, b) => s + (b.mesos ?? 0), 0);

  return (
    <>
      <Window title="Weekly boss income" tone="gold" icon={<Coin />}>
        <p className="big-num">{mesos(doneValue)} <span className="big-of">/ {mesos(total)}</span></p>
        <p className="muted small">
          {clearing.filter((b) => checked.has(b.id)).length} of {clearing.length} cleared this week
          {missing > 0 && ` · ${missing} boss${missing === 1 ? ' still needs' : 'es still need'} a meso value`}
        </p>
      </Window>

      {GROUPS.map(([status, title, hint]) => {
        const list = t.bosses.filter((b) => b.status === status);
        if (status !== 'clearing' && list.length === 0) return null;
        return (
          <Window key={status} title={title} icon={status === 'clearing' ? <Crystal /> : undefined}>
            <p className="muted small hint">{hint}</p>
            {list.length === 0 ? <Empty>Nothing here yet.</Empty> : (
              <ul className="bosses">{list.map((b) => <BossLine key={b.id} b={b} checkable={status === 'clearing'} />)}</ul>
            )}
          </Window>
        );
      })}

      <Window title="Drop log">
        {t.drops.length === 0 ? <Empty>No rare drops yet.</Empty> : (
          <ul className="drops">
            {t.drops.map((d, i) => (
              <li key={`${d.date}-${i}`}><strong>{d.item}</strong> <span className="muted">· {d.boss || 'unknown'} · {day(d.date)}</span>{d.note && <span className="muted small"> · {d.note}</span>}</li>
            ))}
          </ul>
        )}
      </Window>
    </>
  );
}
