import { Coin, Crystal, Leaf } from '../components/art';
import { Bar, Empty, GoalRow, Stat, Window } from '../components/bits';
import { latestWeek, previousWeek, weeklyBossValue } from '../lib/derived';
import { big, day, mesos, whole } from '../lib/format';
import { href } from '../lib/router';
import { useStore } from '../lib/store';
import type { Tracker } from '../lib/types';

export function HomePage({ t }: { t: Tracker }) {
  const { checked } = useStore();
  const c = t.character;
  const last = latestWeek(t);
  const prev = previousWeek(t);
  const boss = weeklyBossValue(t);
  const done = boss.clearing.filter((b) => checked.has(b.id));
  const doneValue = done.reduce((s, b) => s + (b.mesos ?? 0), 0);
  const nowGoals = t.goals.filter((g) => g.group === 'now' && !g.done);
  const latestDrop = t.drops[0];
  const incomeDelta = last?.income != null && prev?.income != null ? last.income - prev.income : null;

  return (
    <>
      <section className="plate" aria-label="Character">
        <div className="plate-id">
          <span className="lv">Lv.{c.level ?? '??'}</span>
          <div>
            <h1 className="plate-name">{c.name}</h1>
            <p className="plate-sub">{[c.job, c.world].filter(Boolean).join(' · ') || 'Main character'}</p>
          </div>
        </div>
        <div className="plate-stats">
          <Stat label="Combat Power" value={big(c.combatPower)} />
          <Stat label="Legion" value={whole(c.legionLevel)} />
        </div>
        <div className="exp">
          <span className="exp-label">EXP</span>
          <div className="exp-track"><span className="exp-fill" style={{ width: `${c.expPercent ?? 0}%` }} /></div>
          <span className="exp-num">{c.expPercent != null ? `${c.expPercent.toFixed(2)}%` : '—'}</span>
        </div>
        <p className="plate-asof">{c.asOf ? `Stats from ${day(c.asOf)}` : 'Last known numbers. Fresh screenshots will update these.'}</p>
      </section>

      <div className="grid-2">
        <Window title="Meso bank" tone="gold" icon={<Coin />} action={<a href={href('mesos')}>Ledger →</a>}>
          {last?.bank != null
            ? <>
                <p className="big-num">{mesos(last.bank)}</p>
                <p className="muted small">
                  Week of {day(last.week)} · earned {mesos(last.income)}{incomeDelta !== null && <> ({incomeDelta >= 0 ? '+' : ''}{mesos(incomeDelta)} vs last week)</>}
                </p>
              </>
            : <Empty>Your bank shows up after the first weekly check-in.</Empty>}
        </Window>

        <Window title="This week's bosses" icon={<Crystal />} action={<a href={href('bosses')}>Checklist →</a>}>
          {boss.clearing.length === 0
            ? <Empty>No bosses set up yet.</Empty>
            : <>
                <p className="big-num">{done.length}<span className="big-of"> / {boss.clearing.length}</span></p>
                <Bar value={boss.clearing.length ? done.length / boss.clearing.length : 0} label="Bosses cleared this week" />
                <p className="muted small">
                  {mesos(doneValue)} of {mesos(boss.total)} earned this week
                  {boss.missing > 0 && ` · ${boss.missing} without a meso value yet`}
                </p>
              </>}
        </Window>
      </div>

      <Window title="Quests in progress" icon={<Leaf size={18} />} action={<a href={href('goals')}>Quest log →</a>}>
        {nowGoals.length === 0 ? <Empty>No current goals yet.</Empty> : (
          <ul className="goals">{nowGoals.map((g) => <GoalRow key={g.id} t={t} g={g} />)}</ul>
        )}
      </Window>

      <Window title="Latest drop">
        {latestDrop
          ? <p className="drop"><strong>{latestDrop.item}</strong> <span className="muted">from {latestDrop.boss || 'unknown'} · {day(latestDrop.date)}</span></p>
          : <Empty>Nothing logged yet. Your first pitched item goes here.</Empty>}
      </Window>
    </>
  );
}
