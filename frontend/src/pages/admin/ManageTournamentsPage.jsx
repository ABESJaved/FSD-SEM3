import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, Trophy } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { SearchBar } from '../../components/ui/SearchBar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/formatters';

export function ManageTournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteMessage, setDeleteMessage] = useState('');
  const [forceDelete, setForceDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/tournaments', {
        params: { limit: 100, ...(search.trim() ? { search: search.trim() } : {}) },
      });
      setTournaments(data.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [search]);

  const openDelete = (tournament) => {
    setDeleteTarget(tournament);
    setForceDelete(false);
    setDeleteMessage(
      `Are you sure you want to delete "${tournament.name}"?${
        tournament.matchCount > 0
          ? ` This tournament currently contains ${tournament.matchCount} match(es).`
          : ''
      }`
    );
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const url = forceDelete
        ? `/tournaments/${deleteTarget._id}?force=true`
        : `/tournaments/${deleteTarget._id}`;
      await api.delete(url);
      toast.success('Tournament deleted successfully');
      setDeleteTarget(null);
      load();
    } catch (err) {
      if (err?.response?.status === 409 && !forceDelete) {
        setForceDelete(true);
        setDeleteMessage(`${getApiErrorMessage(err)} Click "Force Delete All" to proceed.`);
      } else {
        toast.error(getApiErrorMessage(err));
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Tournament Management</h1>
          <p className="mt-1 text-sm text-slate-400">Create, edit, and manage league or knockout competitions.</p>
        </div>
        <Link to="/admin/tournaments/new">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            Create Tournament
          </Button>
        </Link>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search tournaments..." className="max-w-sm" />

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : tournaments.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No tournaments found"
          description="Create your first tournament to get started."
          action={
            <Link to="/admin/tournaments/new">
              <Button variant="primary">Create Tournament</Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#22303c] bg-[#141e27]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#22303c] bg-[#111921] text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3.5">Tournament</th>
                <th className="px-3 py-3.5">Format</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-3 py-3.5 text-center">Teams</th>
                <th className="px-3 py-3.5 text-center">Matches</th>
                <th className="px-3 py-3.5">Dates</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2a35]">
              {tournaments.map((t) => (
                <tr key={t._id} className="hover:bg-[#192530]">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-slate-400">{t.location} • {t.season}</p>
                  </td>
                  <td className="px-3 py-3.5 text-slate-300">{t.format}</td>
                  <td className="px-3 py-3.5"><Badge variant={t.status}>{t.status}</Badge></td>
                  <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{t.participatingTeams?.length || 0}</td>
                  <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{t.completedCount || 0}/{t.matchCount || 0}</td>
                  <td className="px-3 py-3.5 text-xs text-slate-400">
                    {formatDate(t.startDate)} – {formatDate(t.endDate)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link to={`/tournaments/${t._id}`} className="rounded-lg p-2 text-slate-400 hover:bg-[#22303c] hover:text-white" title="View">
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link to={`/admin/tournaments/${t._id}/edit`} className="rounded-lg p-2 text-slate-400 hover:bg-[#22303c] hover:text-[#22C55E]" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openDelete(t)}
                        className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                        title="Delete"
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
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Tournament"
        message={deleteMessage}
        confirmText={forceDelete ? 'Force Delete All' : 'Delete'}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
