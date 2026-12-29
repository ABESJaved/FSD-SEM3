import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Trophy, ArrowRight } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';
import { formatDate } from '../utils/formatters';
import { resolveAssetUrl } from '../api/client';

export function TournamentCard({ tournament }) {
  const logoUrl = resolveAssetUrl(tournament.logo);

  return (
    <Link to={`/tournaments/${tournament._id}`} className="group block">
      <Card hover className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={tournament.name}
                className="h-12 w-12 rounded-xl border border-[#2b3b4a] bg-[#0e161d] object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#16A34A]/30 bg-[#16A34A]/15 text-[#22C55E]">
                <Trophy className="h-6 w-6" />
              </div>
            )}
            <div>
              <h3 className="text-base font-bold text-white transition group-hover:text-[#22C55E]">
                {tournament.name}
              </h3>
              <p className="text-xs text-slate-400">
                {tournament.format} Format • {tournament.season || '2026/27'}
              </p>
            </div>
          </div>
          <Badge variant={tournament.status}>{tournament.status}</Badge>
        </div>

        <p className="mt-4 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-400">
          {tournament.description || 'Official football competition managed on FootballHub.'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#1f2c37] pt-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-emerald-400" />
            {tournament.participatingTeams?.length || 0} Teams
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            {tournament.location}
          </span>
          <span className="col-span-2 inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            {formatDate(tournament.startDate)} – {formatDate(tournament.endDate)}
          </span>
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#22C55E]">
          View tournament
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
        </div>
      </Card>
    </Link>
  );
}
