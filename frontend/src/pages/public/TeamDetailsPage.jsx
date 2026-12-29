import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, User, Building2, Calendar } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { MatchCard } from '../../components/MatchCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { POSITION_COLORS } from '../../utils/constants';

export function TeamDetailsPage() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/teams/${id}`);
      setTeam(data.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading team profile..." />;
  if (error || !team) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState message={error || 'Team not found'} onRetry={load} />
      </div>
    );
  }

  const p = team.performance || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/teams" className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Teams
      </Link>

      <Card className="mb-8 p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <TeamLogo team={team} size="xl" />
            <div>
              <h1 className="text-3xl font-extrabold text-white">{team.name}</h1>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                {team.description || 'Registered FootballHub club competing in official tournaments.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  Coach: <strong className="text-slate-200">{team.coach}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {team.location}
                </span>
                {team.stadium && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-emerald-400" />
                    {team.stadium}
                  </span>
                )}
                {team.foundedYear && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Est. {team.foundedYear}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 rounded-2xl border border-[#22303c] bg-[#0e161d] p-4 text-center sm:min-w-[300px]">
            <div>
              <p className="tabular-nums text-xl font-bold text-white">{p.played ?? 0}</p>
              <p className="text-[10px] uppercase text-slate-400">Played</p>
            </div>
            <div>
              <p className="tabular-nums text-xl font-bold text-[#22C55E]">{p.won ?? 0}</p>
              <p className="text-[10px] uppercase text-slate-400">Won</p>
            </div>
            <div>
              <p className="tabular-nums text-xl font-bold text-white">{p.goalsFor ?? 0}</p>
              <p className="text-[10px] uppercase text-slate-400">Goals</p>
            </div>
            <div>
              <p className="tabular-nums text-xl font-bold text-emerald-400">{p.winRate ?? 0}%</p>
              <p className="text-[10px] uppercase text-slate-400">Win Rate</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Squad */}
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-bold text-white">Squad ({team.players?.length || 0})</h2>
          {team.players?.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-400">No players assigned to this squad yet.</Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {team.players.map((pl) => (
                <Link key={pl._id} to={`/players/${pl._id}`}>
                  <Card hover className="flex items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <PlayerAvatar player={pl} size="md" />
                      <div>
                        <p className="text-sm font-bold text-white">{pl.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${POSITION_COLORS[pl.position] || ''}`}>
                            {pl.position}
                          </span>
                          <span className="text-xs text-slate-400">#{pl.jerseyNumber}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-sm font-bold text-[#22C55E]">{pl.statistics?.goals || 0}G</p>
                      <p className="tabular-nums text-xs text-slate-400">{pl.statistics?.assists || 0}A</p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Matches */}
        <div>
          <h2 className="mb-4 text-xl font-bold text-white">Matches ({team.matches?.length || 0})</h2>
          <div className="space-y-3">
            {team.matches?.length === 0 ? (
              <Card className="p-6 text-center text-sm text-slate-400">No matches recorded for this team.</Card>
            ) : (
              team.matches.slice(0, 6).map((m) => <MatchCard key={m._id} match={m} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
