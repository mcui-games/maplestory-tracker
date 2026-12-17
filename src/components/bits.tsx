import type { ReactNode } from 'react';
import { goalProgress, METRIC_LABEL, metricNow } from '../lib/derived';
import { big, mesos, whole } from '../lib/format';
import type { Goal, Metric, Tracker } from '../lib/types';

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

export function Bar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100);
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <span className="bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

const fmtMetric = (kind: Metric, n: number | null) =>
  kind === 'bank' ? mesos(n) : kind === 'combatPower' ? big(n) : whole(n);

export function GoalRow({ t, g }: { t: Tracker; g: Goal }) {
  const p = goalProgress(t, g);
  return (
    <li className={`goal${g.done ? ' goal--done' : ''}`}>
      <div className="goal-top">
        <span className="goal-title">{g.title}</span>
        {g.metric && (
          <span className="goal-num">
            {fmtMetric(g.metric.kind, metricNow(t, g.metric.kind))} / {fmtMetric(g.metric.kind, g.metric.target)}
            <span className="goal-kind"> {METRIC_LABEL[g.metric.kind]}</span>
          </span>
        )}
        {g.done && <span className="chip chip--done">Done</span>}
      </div>
      {p !== null && <Bar value={p} label={g.title} />}
      {g.note && <p className="goal-note">{g.note}</p>}
    </li>
  );
}

/** A panel styled like a game window: a title bar, then a cream body. */
export function Window({ title, tone, action, children, as: Tag = 'section', icon }: {
  title: ReactNode;
  tone?: 'gold' | 'maple';
  action?: ReactNode;
  children: ReactNode;
  as?: 'section' | 'div';
  icon?: ReactNode;
}) {
  return (
    <Tag className={`win${tone ? ` win--${tone}` : ''}`}>
      <header className="win-bar">
        <h2 className="win-title">{icon}{title}</h2>
        {action && <span className="win-action">{action}</span>}
      </header>
      <div className="win-body">{children}</div>
    </Tag>
  );
}
