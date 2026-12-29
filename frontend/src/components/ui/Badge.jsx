import { STATUS_COLORS } from '../../utils/constants';

export function Badge({ children, variant = 'default', className = '' }) {
  const styles =
    variant === 'default'
      ? 'bg-slate-700/40 text-slate-200 border-slate-600/40'
      : STATUS_COLORS[variant] || 'bg-slate-700/40 text-slate-200 border-slate-600/40';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${styles} ${className}`}
    >
      {children}
    </span>
  );
}
