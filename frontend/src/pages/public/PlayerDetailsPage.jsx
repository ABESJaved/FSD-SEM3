import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Flag, Calendar, Shield } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { POSITION_COLORS } from '../../utils/constants';

export function PlayerDetailsPage() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/players/${id}`);
      setPlayer(data.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading player profile..." />;
  if (error || !player) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState message={error || 'Player not found'} onRetry={load} />
      </div>
    );
  }

  const s = player.statistics || {};
  const goalContributions = (s.goals || 0) + (s.assists || 0);
  const perGame = s.appearances > 0 ? ((s.goals || 0) / s.appearances).toFixed(2) : '0.00';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/players" className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Players
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <PlayerAvatar player={player} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-3xl font-extrabold text-white">{player.name}</h1>
                <span className="tabular-nums rounded-lg bg-[#0e161d] px-2.5 py-1 text-sm font-bold text-[#22C55E] ring-1 ring-[#16A34A]/40">
                  #{player.jerseyNumber}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${POSITION_COLORS[player.position] || ''}`}>
                  {player.position}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Flag className="h-3.5 w-3.5 text-emerald-400" />
                  {player.nationality}
                </span>
                {player.age && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Age {player.age}
                  </span>
                )}
              </div>
            </div>
          </div>

          {player.team && (
            <Link
              to={`/teams/${player.team._id}`}
              className="flex items-center gap-3 rounded-xl border border-[#22303c] bg-[#0e161d] px-4 py-3 transition hover:border-[#16A34A]/50"
            >
              <TeamLogo team={player.team} size="md" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Club</p>
                <p className="text-sm font-bold text-white">{player.team.name}</p>
              </div>
            </Link>
          )}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-[#22303c] bg-[#0e161d] p-4 text-center">
            <p className="tabular-nums text-2xl font-bold text-white">{s.appearances ?? 0}</p>
            <p className="mt-1 text-xs text-slate-400">Appearances</p>
          </div>
          <div className="rounded-xl border border-[#16A34A]/30 bg-[#16A34A]/10 p-4 text-center">
            <p className="tabular-nums text-2xl font-bold text-[#22C55E]">{s.goals ?? 0}</p>
            <p className="mt-1 text-xs text-emerald-200">Goals</p>
          </div>
          <div className="rounded-xl border border-[#22303c] bg-[#0e161d] p-4 text-center">
            <p className="tabular-nums text-2xl font-bold text-sky-400">{s.assists ?? 0}</p>
            <p className="mt-1 text-xs text-slate-400">Assists</p>
          </div>
          <div className="rounded-xl border border-[#22303c] bg-[#0e161d] p-4 text-center">
            <p className="tabular-nums text-2xl font-bold text-white">{goalContributions}</p>
            <p className="mt-1 text-xs text-slate-400">G + A</p>
          </div>
          <div className="rounded-xl border border-[#22303c] bg-[#0e161d] p-4 text-center">
            <p className="tabular-nums text-2xl font-bold text-amber-400">{s.yellowCards ?? 0}</p>
            <p className="mt-1 text-xs text-slate-400">Yellow Cards</p>
          </div>
          <div className="rounded-xl border border-[#22303c] bg-[#0e161d] p-4 text-center">
            <p className="tabular-nums text-2xl font-bold text-rose-400">{s.redCards ?? 0}</p>
            <p className="mt-1 text-xs text-slate-400">Red Cards</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1f2c37] bg-[#111921] px-5 py-4 text-sm">
          <span className="inline-flex items-center gap-2 text-slate-300">
            <Shield className="h-4 w-4 text-[#22C55E]" />
            Scoring Efficiency
          </span>
          <span className="tabular-nums font-semibold text-white">{perGame} goals per match</span>
        </div>
      </Card>
    </div>
  );
}
