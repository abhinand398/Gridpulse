import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No data available',
  description = 'Adjust your filters or simulation settings to view records.',
  action,
}) {
  return (
    <div className="state-box" role="status">
      <div className="state-icon" aria-hidden="true">
        <Icon size={18} />
      </div>
      <div className="state-title">{title}</div>
      <p className="state-desc">{description}</p>
      {action && <div style={{ marginTop: '4px' }}>{action}</div>}
    </div>
  );
}
