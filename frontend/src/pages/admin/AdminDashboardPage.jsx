import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Shield,
  Users,
  CalendarClock,
  CheckCircle2,
  Target,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { GoalsPerTeamChart } from '../../components/charts/GoalsPerTeamChart';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatDateTime } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [sRes, mRes] = await Promise.all([
        api.get('/statistics/overview'),
        api.get('/matches?status=Scheduled&sort=asc&limit=5'),
      ]);
      setStats(sRes.data.data);
      setUpcoming(mRes.data.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin overview..." />;
  if (error || !stats) return <ErrorState message={error} onRetry={load} />;

  const t = stats.totals || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage competitions, squads, match schedules, and verified scores.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/tournaments/new">
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" />
              New Tournament
            </Button>
          </Link>
          <Link to="/admin/matches/new">
            <Button variant="secondary" size="sm">
              <CalendarClock className="h-4 w-4" />
              Schedule Match
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Tournaments" value={t.totalTournaments ?? 0} icon={Trophy} accent />
        <StatCard label="Teams" value={t.totalTeams ?? 0} icon={Shield} />
        <StatCard label="Players" value={t.totalPlayers ?? 0} icon={Users} />
        <StatCard label="Upcoming" value={t.upcomingMatches ?? 0} icon={CalendarClock} />
        <StatCard label="Completed" value={t.completedMatches ?? 0} icon={CheckCircle2} />
        <StatCard label="Total Goals" value={t.totalGoals ?? 0} icon={Target} accent />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Team Scoring Overview</h2>
              <p className="text-xs text-slate-400">Goals for vs against from completed matches</p>
            </div>
            <Link to="/statistics" className="text-xs font-semibold text-[#22C55E] hover:underline">
              Full Analytics
            </Link>
          </div>
          <GoalsPerTeamChart data={stats.goalsPerTeam} />
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-base font-bold text-white">Quick Actions</h2>
          <div className="space-y-2.5">
            {[
              { to: '/admin/tournaments/new', label: 'Create Tournament', desc: 'League or knockout format' },
              { to: '/admin/teams/new', label: 'Add Team', desc: 'Register club & coach details' },
              { to: '/admin/players/new', label: 'Add Player', desc: 'Assign squad & jersey number' },
              { to: '/admin/matches/new', label: 'Schedule Match', desc: 'Set fixture date & venue' },
              { to: '/admin/matches', label: 'Update Scores', desc: 'Recalculates tables instantly' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded-xl border border-[#22303c] bg-[#0e161d] px-4 py-3 transition hover:border-[#16A34A]/50 hover:bg-[#17232e]"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#22C55E]" />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Next Scheduled Matches</h2>
          <Link to="/admin/matches" className="text-xs font-semibold text-[#22C55E] hover:underline">
            Manage all
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No upcoming matches scheduled.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#22303c] text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-4">Fixture</th>
                  <th className="px-3 py-2.5">Tournament</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2a35]">
                {upcoming.map((m) => (
                  <tr key={m._id} className="hover:bg-[#192530]">
                    <td className="py-3 pr-4 font-semibold text-white">
                      {m.homeTeam?.name} <span className="text-slate-500">vs</span> {m.awayTeam?.name}
                    </td>
                    <td className="px-3 py-3 text-slate-300">{m.tournament?.name}</td>
                    <td className="px-3 py-3 text-slate-400">{formatDateTime(m.date)}</td>
                    <td className="px-3 py-3"><Badge variant={m.status}>{m.status}</Badge></td>
                    <td className="py-3 pl-3 text-right">
                      <Link to={`/admin/matches/${m._id}/edit`} className="text-xs font-semibold text-[#22C55E] hover:underline">
                        Enter Score
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
