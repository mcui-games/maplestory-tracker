import { Coin, Crystal } from '../components/art';
import { Bar, Empty, Window } from '../components/bits';
import { weeklyBossValue } from '../lib/derived';
import { day, mesos } from '../lib/format';
import { useStore } from '../lib/store';
import type { Boss, Tracker } from '../lib/types';

function BossLine({ b, checkable, showChar }: { b: Boss; checkable: boolean; showChar?: boolean }) {
  const { checked, toggle } = useStore();
  const on = checked.has(b.id);
  const name = (
    <>
      <strong>{b.difficulty ? `${b.difficulty} ` : ''}{b.name}</strong>
      {showChar && b.char && <span className="muted small"> · {b.char}</span>}
      {b.note && <span className="muted small"> · {b.note}</span>}
    </>
  );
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
  const v = weeklyBossValue(t);
  const doneValue = v.clearing.filter((b) => checked.has(b.id)).reduce((s, b) => s + (b.mesos ?? 0), 0);
  const doneCount = v.clearing.filter((b) => checked.has(b.id)).length;
  const later = t.bosses.filter((b) => b.status !== 'clearing');
  const jobOf = (name: string) => t.roster.find((r) => r.name === name);

  return (
    <>
      <Window title="Weekly boss income" tone="gold" icon={<Coin />}>
        <p className="big-num">{mesos(doneValue)} <span className="big-of">/ {mesos(v.total)}</span></p>
        <Bar value={v.clearing.length ? doneCount / v.clearing.length : 0} label="Bosses cleared this week" />
        <p className="muted small">
          {doneCount} of {v.clearing.length} clears done this week · {v.crystals} crystals
          {v.cap !== null ? ` of the ${v.cap}-crystal weekly cap` : ' (weekly cap not confirmed yet)'}
          {v.missing > 0 && ` · ${v.missing} without a meso value`}
        </p>
        {t.crystals.note && v.cap === null && <p className="hint-box">{t.crystals.note}</p>}
      </Window>

      <Window title="Roster">
        <ul className="roster">
          {t.roster.map((r, i) => {
            const c = v.perChar.find((p) => p.char === r.name);
            return (
              <li key={`${r.name}-${i}`} className={`roster-card${r.name ? '' : ' roster-card--open'}`}>
                <span className="roster-role">{r.role}</span>
                <strong className="roster-name">{r.name || 'Open slot'}</strong>
                <span className="muted small">{r.job ? `${r.job}${r.level ? ` · Lv ${r.level}` : ''}` : 'Pick a class when you are ready'}</span>
                {c && <span className="roster-val">{mesos(c.total)} / week · {c.counted} crystals</span>}
              </li>
            );
          })}
        </ul>
      </Window>

      {v.perChar.map((c) => {
        const r = jobOf(c.char);
        const done = c.bosses.filter((b) => checked.has(b.id)).length;
        return (
          <Window key={c.char} title={`${c.char}${r?.job ? ` · ${r.job}` : ''}`} icon={<Crystal />}
            action={<span className="win-count">{done}/{c.bosses.length} · {mesos(c.total)}</span>}>
            <p className="muted small hint">
              {c.counted} of {t.crystals.perCharacter} crystals used. Tick each boss as you clear it; boxes empty at the boss reset.
              {c.bosses.length > t.crystals.perCharacter && ` Only the top ${t.crystals.perCharacter} sell, so the cheapest ${c.bosses.length - t.crystals.perCharacter} don't count.`}
            </p>
            <ul className="bosses">{c.bosses.map((b) => <BossLine key={b.id} b={b} checkable />)}</ul>
          </Window>
        );
      })}

      {later.length > 0 && (
        <Window title="Upgrade targets">
          <p className="muted small hint">Clearing one of these replaces a cheaper crystal in that character's list. Boss HP was cut about 30% in November, so some may already be within reach.</p>
          {(['next', 'later'] as const).map((s) => {
            const list = later.filter((b) => b.status === s);
            return list.length === 0 ? null : (
              <div key={s}>
                <h3 className="sub-title">{s === 'next' ? 'Try next' : 'Further out'}</h3>
                <ul className="bosses">{list.map((b) => <BossLine key={b.id} b={b} checkable={false} showChar />)}</ul>
              </div>
            );
          })}
        </Window>
      )}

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
