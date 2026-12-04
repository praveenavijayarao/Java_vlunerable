import Icon from './Icon';
import { Sparkline } from '../charts/TrendChart';

/**
 * KPI tile. `tone` only colours the top hairline, icon chip and sparkline, so
 * the card stays legible in both themes.
 */
export default function StatCard({ label, value, unit, icon, tone = 'accent', delta, deltaTone = 'neutral', hint, series }) {
  return (
    <article className={`card stat stat--${tone}`}>
      <div className="stat__top">
        <span className="eyebrow">{label}</span>
        <span className="stat__icon">
          <Icon name={icon} size={15} />
        </span>
      </div>

      <p className="stat__value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </p>

      <div className="stat__foot">
        {delta ? <span className={`delta delta--${deltaTone}`}>{delta}</span> : null}
        {hint ? <span className="stat__hint">{hint}</span> : null}
      </div>

      {series ? (
        <div className="stat__spark">
          <Sparkline values={series} stroke={tone === 'accent' ? 'var(--accent)' : `var(--${tone})`} />
        </div>
      ) : null}
    </article>
  );
}
