import { Coin } from '../components/art';
import { Empty, Stat, Window } from '../components/bits';
import { averageIncome, latestWeek, totalSpent } from '../lib/derived';
import { day, mesos } from '../lib/format';
import type { Tracker, Week } from '../lib/types';

/** A small line chart of the bank over check-ins. */
function BankChart({ weeks }: { weeks: Week[] }) {
  const pts = weeks.filter((w) => w.bank !== null) as (Week & { bank: number })[];
  if (pts.length < 2) return <Empty>The chart appears after two weekly check-ins.</Empty>;
  const W = 640, H = 180, P = 8;
  const max = Math.max(...pts.map((p) => p.bank)) || 1;
  const x = (i: number) => P + (i * (W - 2 * P)) / (pts.length - 1);
  const y = (v: number) => H - P - (v / max) * (H - 2 * P);
  const line = pts.map((p, i) => `${x(i)},${y(p.bank)}`).join(' ');
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Meso bank from ${mesos(pts[0].bank)} to ${mesos(pts[pts.length - 1].bank)}`}>
        <polygon points={`${x(0)},${H - P} ${line} ${x(pts.length - 1)},${H - P}`} className="chart-area" />
        <polyline points={line} className="chart-line" />
        {pts.map((p, i) => <circle key={p.week} cx={x(i)} cy={y(p.bank)} r={3.5} className="chart-dot"><title>{`${day(p.week)}: ${mesos(p.bank)}`}</title></circle>)}
      </svg>
      <figcaption className="muted small">{day(pts[0].week)} → {day(pts[pts.length - 1].week)} · peak {mesos(max)}</figcaption>
    </figure>
  );
}

export function MesosPage({ t }: { t: Tracker }) {
  const last = latestWeek(t);
  const rows = [...t.weeks].reverse();
  return (
    <>
      <Window title="Meso bank" tone="gold" icon={<Coin />}>
        <div className="stats">
          <Stat label="Bank now" value={mesos(last?.bank)} />
          <Stat label="Avg weekly income" value={mesos(averageIncome(t))} sub="last 4 check-ins" />
          <Stat label="Invested in gear" value={mesos(totalSpent(t))} sub="all time" />
        </div>
      </Window>

      <Window title="Bank over time">
        <BankChart weeks={t.weeks} />
      </Window>

      <Window title="Weekly ledger">
        {rows.length === 0 ? <Empty>No check-ins yet. Send screenshots after the boss reset and they'll show up here.</Empty> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Week of</th><th className="num">Bank</th><th className="num">Earned</th><th className="num">Spent</th><th>Note</th></tr></thead>
              <tbody>
                {rows.map((w) => (
                  <tr key={w.week}>
                    <td>{day(w.week)}</td>
                    <td className="num">{mesos(w.bank)}</td>
                    <td className="num good">{w.income === null ? '—' : `+${mesos(w.income)}`}</td>
                    <td className="num spend">{w.spent === null ? '—' : `-${mesos(w.spent)}`}</td>
                    <td className="muted small">{w.note ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Window>
    </>
  );
}
