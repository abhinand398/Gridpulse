import { AlertTriangle } from 'lucide-react';

export default function ErrorState({
  title = 'Unable to display data',
  description = 'An unexpected validation or rendering issue occurred.',
  action,
}) {
  return (
    <div className="state-box state-box-error" role="alert">
      <div className="state-icon" aria-hidden="true">
        <AlertTriangle size={18} />
      </div>
      <div className="state-title">{title}</div>
      <p className="state-desc">{description}</p>
      {action && <div style={{ marginTop: '4px' }}>{action}</div>}
    </div>
  );
}
