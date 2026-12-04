import { riskBand } from '../../utils/severity';

const TONE_COLOR = {
  critical: 'var(--critical)',
  high: 'var(--high)',
  medium: 'var(--medium)',
  success: 'var(--success)',
};

/** Half-circle gauge with `pathLength="100"` so the score maps directly to a dash. */
export default function RiskGauge({ score }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const band = riskBand(clamped);
  const color = TONE_COLOR[band.tone];

  return (
    <div className="gauge">
      <svg
        className="gauge__svg"
        viewBox="0 0 220 132"
        role="img"
        aria-label={`Risk score ${clamped} out of 100, ${band.label}`}
      >
        <path className="gauge__track" d="M20 112 A90 90 0 0 1 200 112" pathLength="100" />
        <path
          className="gauge__value"
          d="M20 112 A90 90 0 0 1 200 112"
          pathLength="100"
          style={{ stroke: color, strokeDasharray: `${clamped} 100` }}
        />
        <text className="gauge__score" x="110" y="98" textAnchor="middle">
          {clamped}
        </text>
        <text className="gauge__unit" x="110" y="116" textAnchor="middle">
          RISK SCORE
        </text>
      </svg>
      <span className="gauge__band" style={{ color }}>
        {band.label}
      </span>
      <p className="gauge__note">Derived from the average CVSS of every open finding.</p>
    </div>
  );
}
