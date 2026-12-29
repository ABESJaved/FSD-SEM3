import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Trophy, Users } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../api/client';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { StandingsTable } from '../../components/StandingsTable';
import { KnockoutBracket } from '../../components/KnockoutBracket';
import { MatchCard } from '../../components/MatchCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatDate } from '../../utils/formatters';

export function TournamentDetailsPage() {
  const { id } = useParams();
  const [tournament, setTournament] = useState(null);
  const [tab, setTab] = useState('standings');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/tournaments/${id}`);
      setTournament(data.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading tournament details..." />;
  if (error || !tournament) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState message={error || 'Tournament not found'} onRetry={load} />
      </div>
    );
  }

  const upcoming = (tournament.matches || []).filter((m) => m.status === 'Scheduled');
  const results = (tournament.matches || []).filter((m) => m.status === 'Completed').reverse();
  const logoUrl = resolveAssetUrl(tournament.logo);

  const tabs = [
    { id: 'standings', label: tournament.format === 'Knockout' ? 'Bracket' : 'Points Table' },
    { id: 'fixtures', label: `Fixtures (${upcoming.length})` },
    { id: 'results', label: `Results (${results.length})` },
    { id: 'teams', label: `Teams (${tournament.participatingTeams?.length || 0})` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/tournaments" className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Tournaments
      </Link>

      <Card className="mb-8 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {logoUrl ? (
              <img src={logoUrl} alt={tournament.name} className="h-16 w-16 rounded-2xl border border-[#2b3b4a] object-cover" />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#16A34A]/40 bg-[#16A34A]/15 text-[#22C55E]">
                <Trophy className="h-8 w-8" />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{tournament.name}</h1>
                <Badge variant={tournament.status}>{tournament.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-emerald-400">
                {tournament.format} Format • Season {tournament.season || '2026/27'}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                {tournament.description || 'Official football competition managed on FootballHub.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                  {formatDate(tournament.startDate)} – {formatDate(tournament.endDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {tournament.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-emerald-400" />
                  {tournament.participatingTeams?.length || 0} Participating Teams
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto border-b border-[#22303c] pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? 'bg-[#16A34A] text-white'
                : 'text-slate-400 hover:bg-[#18232d] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'standings' && (
        tournament.format === 'Knockout' ? (
          <KnockoutBracket rounds={tournament.standingsData?.rounds || []} />
        ) : (
          <StandingsTable standings={tournament.standingsData?.standings || []} />
        )
      )}

      {tab === 'fixtures' && (
        upcoming.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-400">No upcoming fixtures scheduled.</Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((m) => <MatchCard key={m._id} match={m} showTournament={false} />)}
          </div>
        )
      )}

      {tab === 'results' && (
        results.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-400">No completed results yet.</Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {results.map((m) => <MatchCard key={m._id} match={m} showTournament={false} />)}
          </div>
        )
      )}

      {tab === 'teams' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(tournament.participatingTeams || []).map((team) => (
            <Link key={team._id} to={`/teams/${team._id}`}>
              <Card hover className="flex items-center gap-3 p-4">
                <TeamLogo team={team} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{team.name}</p>
                  <p className="truncate text-xs text-slate-400">{team.location}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
