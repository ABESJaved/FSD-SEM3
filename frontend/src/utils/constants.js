export const TOURNAMENT_FORMATS = ['League', 'Knockout'];
export const TOURNAMENT_STATUSES = ['Upcoming', 'Ongoing', 'Completed'];
export const MATCH_STATUSES = ['Scheduled', 'Completed', 'Postponed', 'Cancelled'];
export const PLAYER_POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

export const POSITION_COLORS = {
  Goalkeeper: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Defender: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Midfielder: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Forward: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const STATUS_COLORS = {
  Upcoming: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Ongoing: 'bg-[#16A34A]/15 text-emerald-300 border-[#16A34A]/40',
  Completed: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  Scheduled: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Postponed: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  ADMIN: 'bg-[#16A34A]/15 text-emerald-300 border-[#16A34A]/40',
  VISITOR: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};
