import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';
import { TeamLogo } from './ui/TeamLogo';
import { Badge } from './ui/Badge';
import { formatDate, formatTime } from '../utils/formatters';

export function MatchCard({ match, showTournament = true }) {
  const isCompleted = match.status === 'Completed';

  return (
    <div className="rounded-2xl border border-[#22303c] bg-[#141e27] p-4 transition duration-200 hover:border-[#16A34A]/40 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          {showTournament && match.tournament?.name && (
            <Link
              to={`/tournaments/${match.tournament._id}`}
              className="font-medium text-emerald-400 hover:text-emerald-300"
            >
              {match.tournament.name}
            </Link>
          )}
          {showTournament && match.tournament?.name && match.round && <span>•</span>}
          {match.round && <span>{match.round}</span>}
        </div>
        <Badge variant={match.status}>{match.status}</Badge>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
        <Link
          to={`/teams/${match.homeTeam?._id}`}
          className="group flex flex-col items-end gap-2 text-right sm:flex-row sm:items-center sm:justify-end"
        >
          <span className="truncate text-sm font-semibold text-white transition group-hover:text-[#22C55E] sm:text-base">
            {match.homeTeam?.name || 'Home TBD'}
          </span>
          <TeamLogo team={match.homeTeam} size="md" />
        </Link>

        <div className="flex min-w-[76px] flex-col items-center justify-center rounded-xl border border-[#22303c] bg-[#0e161d] px-3 py-2 sm:min-w-[92px]">
          {isCompleted ? (
            <span className="tabular-nums text-lg font-extrabold tracking-tight text-white sm:text-xl">
              {match.homeScore} <span className="text-slate-500">-</span> {match.awayScore}
            </span>
          ) : (
            <span className="tabular-nums text-xs font-bold tracking-wider text-emerald-400">
              {formatTime(match.date)}
            </span>
          )}
          <span className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-500">
            {isCompleted ? 'FT' : formatDate(match.date, { day: '2-digit', month: 'short' })}
          </span>
        </div>

        <Link
          to={`/teams/${match.awayTeam?._id}`}
          className="group flex flex-col items-start gap-2 text-left sm:flex-row sm:items-center"
        >
          <TeamLogo team={match.awayTeam} size="md" />
          <span className="truncate text-sm font-semibold text-white transition group-hover:text-[#22C55E] sm:text-base">
            {match.awayTeam?.name || 'Away TBD'}
          </span>
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2a35] pt-3 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-slate-500" />
          {formatDate(match.date)}
        </span>
        <span className="inline-flex items-center gap-1.5 truncate">
          <MapPin className="h-3.5 w-3.5 text-slate-500" />
          {match.venue}
        </span>
      </div>
    </div>
  );
}
