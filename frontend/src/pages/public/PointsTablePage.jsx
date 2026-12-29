import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Info } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { StandingsTable } from '../../components/StandingsTable';
import { KnockoutBracket } from '../../components/KnockoutBracket';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';

export function PointsTablePage() {
  const [tournaments, setTournaments] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [standingsData, setStandingsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/tournaments?limit=100')
      .then(({ data }) => {
        const list = data.data || [];
        setTournaments(list);
        const preferred = list.find((t) => t.format === 'League') || list[0];
        if (preferred) setSelectedId(preferred._id);
        else setLoading(false);
      })
      .catch((err) => {
        setError(getApiErrorMessage(err));
        setLoading(false);
      });
  }, []);

  const loadStandings = async (tid) => {
    if (!tid) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/tournaments/${tid}/standings`);
      setStandingsData(data.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedId) loadStandings(selectedId);
  }, [selectedId]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Points Table</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Standings are computed automatically from completed matches (Win = 3, Draw = 1, Loss = 0).
          </p>
        </div>

        {tournaments.length > 0 && (
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="input-field sm:w-80"
          >
            {tournaments.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.format})
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Calculating standings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadStandings(selectedId)} />
      ) : !standingsData ? (
        <EmptyState
          icon={Trophy}
          title="No tournaments available"
          description="Create a tournament to generate automatic standings or knockout brackets."
        />
      ) : (
        <div className="space-y-6">
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="flex items-center gap-2.5">
                <Link
                  to={`/tournaments/${standingsData.tournament._id}`}
                  className="text-lg font-bold text-white hover:text-[#22C55E]"
                >
                  {standingsData.tournament.name}
                </Link>
                <Badge variant={standingsData.tournament.status}>
                  {standingsData.tournament.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {standingsData.completedMatches} of {standingsData.totalMatches} matches completed •{' '}
                {standingsData.tournament.format} Format
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#22303c] bg-[#0e161d] px-3.5 py-2 text-xs text-slate-300">
              <Info className="h-4 w-4 text-[#22C55E]" />
              {standingsData.type === 'league'
                ? 'Ranked by: Points → Goal Difference → Goals For'
                : 'Single-elimination bracket view'}
            </div>
          </Card>

          {standingsData.type === 'league' ? (
            <StandingsTable standings={standingsData.standings} />
          ) : (
            <KnockoutBracket rounds={standingsData.rounds} />
          )}
        </div>
      )}
    </div>
  );
}
