import { Card } from './Card';

export function StatCard({ label, value, icon: Icon, hint, accent = false }) {
  return (
    <Card className="min-w-0 overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="tabular-nums mt-2 text-2xl font-bold text-white sm:text-3xl">{value}</p>
          {hint && <p className="mt-1 truncate text-xs text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              accent
                ? 'bg-[#16A34A]/15 text-[#22C55E] ring-1 ring-[#16A34A]/30'
                : 'bg-[#1b2733] text-slate-300'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  );
}
