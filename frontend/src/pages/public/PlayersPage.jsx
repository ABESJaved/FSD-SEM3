import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { SearchBar } from '../../components/ui/SearchBar';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { PLAYER_POSITIONS, POSITION_COLORS } from '../../utils/constants';

export function PlayersPage() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState('');
  const [team, setTeam] = useState('');
  const [sort, setSort] = useState('goals');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/teams?limit=100').then(({ data }) => setTeams(data.data || [])).catch(() => {});
  }, []);

  const fetchPlayers = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 16, sort };
      if (search.trim()) params.search = search.trim();
      if (position) params.position = position;
      if (team) params.team = team;
      const { data } = await api.get('/players', { params });
      setPlayers(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchPlayers, 220);
    return () => clearTimeout(timer);
  }, [search, position, team, sort, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Players</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Browse player profiles, positions, clubs, goals, assists, and disciplinary records.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search players or nationality..."
          className="sm:col-span-2"
        />
        <select value={position} onChange={(e) => { setPosition(e.target.value); setPage(1); }} className="input-field">
          <option value="">All Positions</option>
          {PLAYER_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={team} onChange={(e) => { setTeam(e.target.value); setPage(1); }} className="input-field">
          <option value="">All Teams</option>
          {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="input-field">
          <option value="goals">Sort: Most Goals</option>
          <option value="assists">Sort: Most Assists</option>
          <option value="appearances">Sort: Appearances</option>
          <option value="name">Sort: Name (A–Z)</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading players..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPlayers} />
      ) : players.length === 0 ? (
        <EmptyState icon={Users} title="No players found" description="Try changing your search or filters." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {players.map((pl) => (
              <Link key={pl._id} to={`/players/${pl._id}`} className="group">
                <Card hover className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <PlayerAvatar player={pl} size="lg" />
                    <span className="tabular-nums rounded-lg bg-[#0e161d] px-2 py-1 text-xs font-bold text-slate-300 ring-1 ring-[#22303c]">
                      #{pl.jerseyNumber}
                    </span>
                  </div>
                  <h3 className="mt-4 truncate text-base font-bold text-white transition group-hover:text-[#22C55E]">
                    {pl.name}
                  </h3>
                  <p className="truncate text-xs text-slate-400">{pl.team?.name || 'Unassigned'}</p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${POSITION_COLORS[pl.position] || ''}`}>
                      {pl.position}
                    </span>
                    <span className="text-xs text-slate-400">{pl.nationality}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#1f2c37] bg-[#0e161d] p-2.5 text-center">
                    <div>
                      <p className="tabular-nums text-sm font-bold text-white">{pl.statistics?.appearances ?? 0}</p>
                      <p className="text-[10px] uppercase text-slate-500">Apps</p>
                    </div>
                    <div>
                      <p className="tabular-nums text-sm font-bold text-[#22C55E]">{pl.statistics?.goals ?? 0}</p>
                      <p className="text-[10px] uppercase text-slate-500">Goals</p>
                    </div>
                    <div>
                      <p className="tabular-nums text-sm font-bold text-sky-400">{pl.statistics?.assists ?? 0}</p>
                      <p className="text-[10px] uppercase text-slate-500">Assists</p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
