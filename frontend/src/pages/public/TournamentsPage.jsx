import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { TournamentCard } from '../../components/TournamentCard';
import { SearchBar } from '../../components/ui/SearchBar';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { TOURNAMENT_STATUSES, TOURNAMENT_FORMATS } from '../../utils/constants';

export function TournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [format, setFormat] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTournaments = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (format) params.format = format;
      const { data } = await api.get('/tournaments', { params });
      setTournaments(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchTournaments, 220);
    return () => clearTimeout(timer);
  }, [search, status, format, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Tournaments</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Browse ongoing leagues, knockout cups, upcoming competitions, and archived seasons.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search tournaments..."
          className="sm:col-span-2"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          {TOURNAMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={format}
          onChange={(e) => { setFormat(e.target.value); setPage(1); }}
          className="input-field"
        >
          <option value="">All Formats</option>
          {TOURNAMENT_FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading tournaments..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTournaments} />
      ) : tournaments.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No tournaments found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tournaments.map((t) => (
              <TournamentCard key={t._id} tournament={t} />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
