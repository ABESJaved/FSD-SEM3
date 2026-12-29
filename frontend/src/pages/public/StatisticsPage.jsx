import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Shield, Users, Target, CalendarCheck, Activity } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { Badge } from '../../components/ui/Badge';
import { GoalsPerTeamChart } from '../../components/charts/GoalsPerTeamChart';
import { GoalsPerMatchChart } from '../../components/charts/GoalsPerMatchChart';
import { ScoringLeaderboardChart } from '../../components/charts/ScoringLeaderboardChart';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';

export function StatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/statistics/overview');
      setStats(data.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Aggregating live statistics..." />;
  if (error || !stats) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  const t = stats.totals || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Statistics &amp; Analytics</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Real-time metrics computed directly from FootballHub database records.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Tournaments" value={t.totalTournaments ?? 0} icon={Trophy} accent />
        <StatCard label="Teams" value={t.totalTeams ?? 0} icon={Shield} />
        <StatCard label="Players" value={t.totalPlayers ?? 0} icon={Users} />
        <StatCard label="Completed" value={t.completedMatches ?? 0} icon={CalendarCheck} />
        <StatCard label="Total Goals" value={t.totalGoals ?? 0} icon={Target} accent />
        <StatCard label="Goals / Match" value={t.avgGoalsPerMatch ?? 0} icon={Activity} />
      </div>

      {/* Charts */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-bold text-white">Goals For vs Goals Against by Team</h2>
          <p className="mb-4 text-xs text-slate-400">Across all completed fixtures</p>
          <GoalsPerTeamChart data={stats.goalsPerTeam} />
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-white">Goals per Match Trend</h2>
          <p className="mb-4 text-xs text-slate-400">Latest 12 completed matches</p>
          <GoalsPerMatchChart data={stats.goalsPerMatch} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-bold text-white">Top Scorers &amp; Assists Comparison</h2>
          <p className="mb-4 text-xs text-slate-400">Leading attacking players</p>
          <ScoringLeaderboardChart players={stats.topScorers} />
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-base font-bold text-white">Tournament Performance Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#22303c] text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Tournament</th>
                  <th className="px-2 py-2.5 text-center">Status</th>
                  <th className="px-2 py-2.5 text-center">Teams</th>
                  <th className="px-2 py-2.5 text-center">Done</th>
                  <th className="px-2 py-2.5 text-right">Goals</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2a35]">
                {(stats.tournamentSummary || []).map((tr) => (
                  <tr key={tr._id} className="hover:bg-[#192530]">
                    <td className="py-3 pr-3 font-medium text-white">
                      <Link to={`/tournaments/${tr._id}`} className="hover:text-[#22C55E]">
                        {tr.name}
                      </Link>
                    </td>
                    <td className="px-2 py-3 text-center">
                      <Badge variant={tr.status}>{tr.status}</Badge>
                    </td>
                    <td className="tabular-nums px-2 py-3 text-center text-slate-300">{tr.teamsCount}</td>
                    <td className="tabular-nums px-2 py-3 text-center text-slate-300">
                      {tr.completedMatches}/{tr.matchesCount}
                    </td>
                    <td className="tabular-nums px-2 py-3 text-right font-bold text-[#22C55E]">
                      {tr.totalGoals}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Leaderboards */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-base font-bold text-white">Golden Boot Race</h2>
          <div className="divide-y divide-[#1e2a35]">
            {(stats.topScorers || []).slice(0, 8).map((p, i) => (
              <Link
                key={p._id}
                to={`/players/${p._id}`}
                className="flex items-center justify-between gap-3 py-2.5 hover:bg-[#192530]/60 sm:px-2 sm:rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="tabular-nums w-5 text-xs font-bold text-slate-400">{i + 1}</span>
                  <PlayerAvatar player={p} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-white">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.team?.name}</p>
                  </div>
                </div>
                <span className="tabular-nums text-sm font-bold text-[#22C55E]">
                  {p.statistics?.goals || 0} goals
                </span>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-base font-bold text-white">Top Assist Providers</h2>
          <div className="divide-y divide-[#1e2a35]">
            {(stats.topAssists || []).slice(0, 8).map((p, i) => (
              <Link
                key={p._id}
                to={`/players/${p._id}`}
                className="flex items-center justify-between gap-3 py-2.5 hover:bg-[#192530]/60 sm:px-2 sm:rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="tabular-nums w-5 text-xs font-bold text-slate-400">{i + 1}</span>
                  <PlayerAvatar player={p} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-white">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.team?.name}</p>
                  </div>
                </div>
                <span className="tabular-nums text-sm font-bold text-sky-400">
                  {p.statistics?.assists || 0} assists
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
