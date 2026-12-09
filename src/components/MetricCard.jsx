import StatusBadge from './StatusBadge';

export default function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  footerText,
  badgeText,
  badgeVariant = 'neutral',
}) {
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className="metric-label">{label}</span>
        {Icon && (
          <span className="metric-icon" aria-hidden="true">
            <Icon size={16} strokeWidth={1.9} />
          </span>
        )}
      </div>

      <div className="metric-value-row">
        <span className="metric-value">{value}</span>
        {unit && <span className="metric-unit">{unit}</span>}
      </div>

      {(footerText || badgeText) && (
        <div className="metric-footer">
          <span>{footerText}</span>
          {badgeText && <StatusBadge variant={badgeVariant}>{badgeText}</StatusBadge>}
        </div>
      )}
    </article>
  );
}
