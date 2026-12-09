export default function StatusBadge({ variant = 'neutral', showDot = false, children }) {
  const validVariants = ['nominal', 'warning', 'danger', 'info', 'neutral'];
  const cls = validVariants.includes(variant) ? `badge-${variant}` : 'badge-neutral';

  return (
    <span className={`badge ${cls}`}>
      {showDot && <span className="status-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
