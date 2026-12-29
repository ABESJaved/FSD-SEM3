import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { SearchBar } from '../../components/ui/SearchBar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { PLAYER_POSITIONS, POSITION_COLORS } from '../../utils/constants';

export function ManagePlayersPage() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [team, setTeam] = useState('');
  const [position, setPosition] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get('/teams?limit=100').then(({ data }) => setTeams(data.data || [])).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20, sort: 'name' };
      if (search.trim()) params.search = search.trim();
      if (team) params.team = team;
      if (position) params.position = position;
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
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [search, team, position, page]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/players/${deleteTarget._id}`);
      toast.success('Player removed successfully');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Player Management</h1>
          <p className="mt-1 text-sm text-slate-400">Manage rosters, jersey numbers, positions, and individual stats.</p>
        </div>
        <Link to="/admin/players/new">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            Add Player
          </Button>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search players..." />
        <select value={team} onChange={(e) => { setTeam(e.target.value); setPage(1); }} className="input-field">
          <option value="">All Teams</option>
          {teams.map((tm) => <option key={tm._id} value={tm._id}>{tm.name}</option>)}
        </select>
        <select value={position} onChange={(e) => { setPosition(e.target.value); setPage(1); }} className="input-field">
          <option value="">All Positions</option>
          {PLAYER_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : players.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No players found"
          description="Add players to populate team squads and leaderboards."
          action={<Link to="/admin/players/new"><Button variant="primary">Add Player</Button></Link>}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-[#22303c] bg-[#141e27]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#22303c] bg-[#111921] text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3.5">Player</th>
                  <th className="px-3 py-3.5">Team</th>
                  <th className="px-3 py-3.5">Position</th>
                  <th className="px-3 py-3.5 text-center">#</th>
                  <th className="px-3 py-3.5 text-center">Apps</th>
                  <th className="px-3 py-3.5 text-center">G / A</th>
                  <th className="px-3 py-3.5 text-center">Cards</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2a35]">
                {players.map((pl) => (
                  <tr key={pl._id} className="hover:bg-[#192530]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <PlayerAvatar player={pl} size="sm" />
                        <div>
                          <p className="font-semibold text-white">{pl.name}</p>
                          <p className="text-xs text-slate-400">{pl.nationality}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-300">{pl.team?.name || '—'}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${POSITION_COLORS[pl.position] || ''}`}>
                        {pl.position}
                      </span>
                    </td>
                    <td className="tabular-nums px-3 py-3 text-center text-slate-300">{pl.jerseyNumber}</td>
                    <td className="tabular-nums px-3 py-3 text-center text-slate-300">{pl.statistics?.appearances ?? 0}</td>
                    <td className="tabular-nums px-3 py-3 text-center font-medium text-white">
                      {pl.statistics?.goals ?? 0} / <span className="text-sky-400">{pl.statistics?.assists ?? 0}</span>
                    </td>
                    <td className="tabular-nums px-3 py-3 text-center text-xs">
                      <span className="text-amber-400">{pl.statistics?.yellowCards ?? 0}Y</span>{' '}
                      <span className="text-rose-400">{pl.statistics?.redCards ?? 0}R</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/admin/players/${pl._id}/edit`} className="rounded-lg p-2 text-slate-400 hover:bg-[#22303c] hover:text-[#22C55E]">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pl)}
                          className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Player"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the database?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
