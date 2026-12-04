import { SEVERITY_META, STATUS_TONE } from '../../utils/severity';

export function SeverityBadge({ severity }) {
  const meta = SEVERITY_META[severity];
  if (!meta) return null;

  return (
    <span className={`badge badge--${severity}`}>
      <span className="badge__dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function StatusBadge({ status }) {
  const tone = STATUS_TONE[status] ?? 'neutral';

  return (
    <span className={`badge badge--${tone}`}>
      <span className="badge__dot" aria-hidden="true" />
      {status}
    </span>
  );
}

const ENV_TONE = {
  Production: 'accent',
  Staging: 'medium',
  Development: 'neutral',
};

export function EnvironmentBadge({ environment }) {
  return <span className={`badge badge--${ENV_TONE[environment] ?? 'neutral'}`}>{environment}</span>;
}
