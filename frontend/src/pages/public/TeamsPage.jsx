import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, Shield } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { SearchBar } from '../../components/ui/SearchBar';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';

export function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTeams = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12 };
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/teams', { params });
      setTeams(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchTeams, 220);
    return () => clearTimeout(timer);
  }, [search, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Teams</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Explore registered clubs, coaching staff, squads, and season records.
          </p>
        </div>
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search teams, cities, coaches..."
          className="w-full sm:w-80"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading teams..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTeams} />
      ) : teams.length === 0 ? (
        <EmptyState icon={Shield} title="No teams found" description="Try a different search term." />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {teams.map((team) => (
              <Link key={team._id} to={`/teams/${team._id}`} className="group">
                <Card hover className="flex h-full flex-col p-5">
                  <div className="flex items-center gap-3.5">
                    <TeamLogo team={team} size="lg" />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-white transition group-hover:text-[#22C55E]">
                        {team.name}
                      </h3>
                      <p className="truncate text-xs text-slate-400">Coach: {team.coach}</p>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">
                    {team.description || 'Registered FootballHub club.'}
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#1f2c37] bg-[#0e161d] p-2.5 text-center">
                    <div>
                      <p className="tabular-nums text-sm font-bold text-white">{team.record?.played ?? 0}</p>
                      <p className="text-[10px] uppercase text-slate-500">Played</p>
                    </div>
                    <div>
                      <p className="tabular-nums text-sm font-bold text-[#22C55E]">{team.record?.won ?? 0}</p>
                      <p className="text-[10px] uppercase text-slate-500">Wins</p>
                    </div>
                    <div>
                      <p className="tabular-nums text-sm font-bold text-white">{team.record?.points ?? 0}</p>
                      <p className="text-[10px] uppercase text-slate-500">Pts</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 text-emerald-400" />
                      {team.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3 text-emerald-400" />
                      {team.squadCount ?? 0}
                    </span>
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
