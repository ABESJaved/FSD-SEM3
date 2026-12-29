import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Trophy,
  Shield,
  Users,
  Calendar,
  Target,
  BarChart3,
  ChevronRight,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { TournamentCard } from '../../components/TournamentCard';
import { MatchCard } from '../../components/MatchCard';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';

export function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHome = async () => {
    setLoading(true);
    setError('');
    try {
      const [tRes, upRes, resRes, statsRes] = await Promise.all([
        api.get('/tournaments?limit=3'),
        api.get('/matches?status=Scheduled&sort=asc&limit=4'),
        api.get('/matches?status=Completed&sort=desc&limit=4'),
        api.get('/statistics/overview'),
      ]);
      setData({
        tournaments: tRes.data.data || [],
        upcoming: upRes.data.data || [],
        results: resRes.data.data || [],
        stats: statsRes.data.data || null,
      });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  const totals = data?.stats?.totals || {};
  const topTeams = (data?.stats?.teamPerformance || []).slice(0, 5);
  const topScorers = (data?.stats?.topScorers || []).slice(0, 5);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#1f2d3a] bg-[#0a1016]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{ backgroundImage: "url('/images/hero-stadium.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1016] via-[#0a1016]/85 to-[#0a1016]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#16A34A]/40 bg-[#16A34A]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
              Modern Football League Platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Manage every match, table &amp; trophy on{' '}
              <span className="text-[#22C55E]">FootballHub</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              A complete digital tournament management platform for administrators and football fans. Create leagues or knockout cups, track squads, schedule fixtures, and watch standings update automatically from real results.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/tournaments">
                <Button variant="primary" size="lg">
                  Explore Tournaments
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/points-table">
                <Button variant="secondary" size="lg">
                  View Standings
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSpinner label="Loading FootballHub dashboard..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadHome} />
        ) : (
          <div className="space-y-16">
            {/* Statistics Overview Strip */}
            <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Card className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A]/15 text-[#22C55E]">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="tabular-nums text-2xl font-bold text-white">{totals.totalTournaments ?? 0}</p>
                    <p className="text-xs text-slate-400">Tournaments</p>
                  </div>
                </div>
              </Card>
              <Card className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="tabular-nums text-2xl font-bold text-white">{totals.totalTeams ?? 0}</p>
                    <p className="text-xs text-slate-400">Registered Teams</p>
                  </div>
                </div>
              </Card>
              <Card className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="tabular-nums text-2xl font-bold text-white">{totals.totalPlayers ?? 0}</p>
                    <p className="text-xs text-slate-400">Players Tracked</p>
                  </div>
                </div>
              </Card>
              <Card className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="tabular-nums text-2xl font-bold text-white">{totals.totalGoals ?? 0}</p>
                    <p className="text-xs text-slate-400">Goals Scored</p>
                  </div>
                </div>
              </Card>
            </section>

            {/* Featured Tournaments */}
            <section>
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Featured Tournaments</h2>
                  <p className="mt-1 text-sm text-slate-400">Active league championships and knockout cups.</p>
                </div>
                <Link to="/tournaments" className="inline-flex items-center gap-1 text-sm font-semibold text-[#22C55E] hover:text-emerald-300">
                  All tournaments <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              {data.tournaments.length === 0 ? (
                <Card className="p-8 text-center text-sm text-slate-400">
                  No tournaments created yet. Log in as an administrator to launch your first competition.
                </Card>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {data.tournaments.map((t) => (
                    <TournamentCard key={t._id} tournament={t} />
                  ))}
                </div>
              )}
            </section>

            {/* Upcoming Fixtures & Recent Results */}
            <section className="grid gap-8 lg:grid-cols-2">
              <div>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-5 w-5 text-[#22C55E]" />
                    <h2 className="text-xl font-bold text-white">Upcoming Matches</h2>
                  </div>
                  <Link to="/fixtures" className="text-xs font-semibold text-[#22C55E] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="space-y-4">
                  {data.upcoming.length === 0 ? (
                    <Card className="p-6 text-center text-sm text-slate-400">No upcoming fixtures scheduled.</Card>
                  ) : (
                    data.upcoming.map((m) => <MatchCard key={m._id} match={m} />)
                  )}
                </div>
              </div>

              <div>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <BarChart3 className="h-5 w-5 text-[#22C55E]" />
                    <h2 className="text-xl font-bold text-white">Recent Results</h2>
                  </div>
                  <Link to="/results" className="text-xs font-semibold text-[#22C55E] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="space-y-4">
                  {data.results.length === 0 ? (
                    <Card className="p-6 text-center text-sm text-slate-400">No completed matches recorded yet.</Card>
                  ) : (
                    data.results.map((m) => <MatchCard key={m._id} match={m} />)
                  )}
                </div>
              </div>
            </section>

            {/* Top Teams & Top Scorers */}
            <section className="grid gap-8 lg:grid-cols-2">
              <Card className="p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">Top Performing Teams</h2>
                  <Link to="/teams" className="text-xs font-semibold text-[#22C55E] hover:underline">
                    All teams
                  </Link>
                </div>
                {topTeams.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">No team data yet.</p>
                ) : (
                  <div className="divide-y divide-[#1e2a35]">
                    {topTeams.map((team, idx) => (
                      <Link
                        key={team.teamId}
                        to={`/teams/${team.teamId}`}
                        className="flex items-center justify-between gap-3 py-3 transition hover:bg-[#192530]/60 sm:px-2 sm:rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <span className="tabular-nums w-5 text-center text-xs font-bold text-slate-400">
                            {idx + 1}
                          </span>
                          <TeamLogo team={team} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-white">{team.name}</p>
                            <p className="text-xs text-slate-400">
                              {team.played}P • {team.won}W {team.drawn}D {team.lost}L
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="tabular-nums text-base font-bold text-[#22C55E]">{team.points} pts</p>
                          <p className="tabular-nums text-[11px] text-slate-400">
                            GD {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">Top Goal Scorers</h2>
                  <Link to="/players" className="text-xs font-semibold text-[#22C55E] hover:underline">
                    All players
                  </Link>
                </div>
                {topScorers.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">No player stats yet.</p>
                ) : (
                  <div className="divide-y divide-[#1e2a35]">
                    {topScorers.map((player, idx) => (
                      <Link
                        key={player._id}
                        to={`/players/${player._id}`}
                        className="flex items-center justify-between gap-3 py-3 transition hover:bg-[#192530]/60 sm:px-2 sm:rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <span className="tabular-nums w-5 text-center text-xs font-bold text-slate-400">
                            {idx + 1}
                          </span>
                          <PlayerAvatar player={player} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-white">{player.name}</p>
                            <p className="text-xs text-slate-400">
                              {player.team?.name || 'Free Agent'} • {player.position}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="tabular-nums text-base font-bold text-white">
                            {player.statistics?.goals || 0} <span className="text-xs font-normal text-slate-400">G</span>
                          </p>
                          <p className="tabular-nums text-[11px] text-slate-400">
                            {player.statistics?.assists || 0} assists
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </Card>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
