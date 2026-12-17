import { Bar, Empty, Stat, Window } from '../components/bits';
import { big, whole } from '../lib/format';
import type { Tracker } from '../lib/types';

export function LegionPage({ t }: { t: Tracker }) {
  const l = t.legion;
  if (!l) return <Window title="Legion"><Empty>No Legion screenshot yet.</Empty></Window>;
  const members = [...l.members].sort((a, b) => b.level - a.level || a.job.localeCompare(b.job));
  const counted = members.slice(0, 42).reduce((s, m) => s + m.level, 0);
  const byLevel = members.reduce<Record<number, number>>((acc, m) => ({ ...acc, [m.level]: (acc[m.level] ?? 0) + 1 }), {});
  return (
    <>
      <Window title={l.rank || 'Legion'} tone="gold">
        <div className="stats">
          <Stat label="Legion level" value={whole(l.level)} sub={members.length ? `top 42 add up to ${whole(counted)}` : undefined} />
          <Stat label="Raid power" value={big(l.raidPower)} />
          <Stat label="Members assigned" value={l.assigned !== null && l.slots !== null ? `${l.assigned} / ${l.slots}` : '—'} />
          <Stat label="Artifact level" value={whole(l.artifactLevel)} />
          <Stat label="Legion coins" value={whole(l.coins)} />
        </div>
      </Window>

      <Window title="Board stats">
        {l.board.length === 0 ? <Empty>Not recorded.</Empty> : (
          <ul className="symbols">
            {l.board.map((b) => (
              <li key={b.stat}>
                <span className="sym-name">{b.stat} <span className="muted small">{b.value}</span></span>
                <span className="sym-lvl">{b.points} / {b.max}</span>
                <Bar value={b.points / b.max} label={`${b.stat} points`} />
              </li>
            ))}
          </ul>
        )}
      </Window>

      <Window title={`Members (${members.length})`} action={<span className="win-count">{Object.entries(byLevel).sort((a, b) => Number(b[0]) - Number(a[0])).map(([lv, n]) => `${n}× ${lv}`).join(' · ')}</span>}>
        <ul className="members">
          {members.map((m, i) => (
            <li key={`${m.job}-${m.name}-${i}`} className={`member member--${m.grade.toLowerCase()}${i >= 42 ? ' member--extra' : ''}`}>
              <span className="grade">{m.grade}</span>
              <span className="member-main"><strong>{m.job}</strong><span className="muted small">{m.name}</span></span>
              <span className="member-lvl">{m.level}</span>
            </li>
          ))}
        </ul>
        {members.length > 42 && <p className="muted small">Only your top 42 characters count toward Legion level; the faded ones don't add to it.</p>}
      </Window>
    </>
  );
}
