import { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { MatchCard } from '../../components/MatchCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';

export function FixturesPage() {
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [tournament, setTournament] = useState('');
  const [team, setTeam] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('Scheduled');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/tournaments?limit=100'), api.get('/teams?limit=100')])
      .then(([tRes, tmRes]) => {
        setTournaments(tRes.data.data || []);
        setTeams(tmRes.data.data || []);
      })
      .catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12, sort: 'asc' };
      if (status) params.status = status;
      if (tournament) params.tournament = tournament;
      if (team) params.team = team;
      if (date) params.date = date;
      const { data } = await api.get('/matches', { params });
      setMatches(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [tournament, team, date, status, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Fixtures</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Upcoming match schedule across all FootballHub tournaments.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select value={tournament} onChange={(e) => { setTournament(e.target.value); setPage(1); }} className="input-field">
          <option value="">All Tournaments</option>
          {tournaments.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <select value={team} onChange={(e) => { setTeam(e.target.value); setPage(1); }} className="input-field">
          <option value="">All Teams</option>
          {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => { setDate(e.target.value); setPage(1); }}
          className="input-field"
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-field">
          <option value="Scheduled">Scheduled</option>
          <option value="Postponed">Postponed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="">All Statuses</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading fixtures..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No fixtures found"
          description="No matches match your current filter selection."
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {matches.map((m) => <MatchCard key={m._id} match={m} />)}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
