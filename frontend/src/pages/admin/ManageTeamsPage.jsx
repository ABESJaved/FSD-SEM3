import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, Shield } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { SearchBar } from '../../components/ui/SearchBar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';

export function ManageTeamsPage() {
  const [teams, setTeams] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteMsg, setDeleteMsg] = useState('');
  const [force, setForce] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/teams', {
        params: { limit: 100, ...(search.trim() ? { search: search.trim() } : {}) },
      });
      setTeams(data.data || []);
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

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/teams/${deleteTarget._id}${force ? '?force=true' : ''}`);
      toast.success('Team deleted successfully');
      setDeleteTarget(null);
      load();
    } catch (err) {
      if (err?.response?.status === 409 && !force && !getApiErrorMessage(err).includes('match')) {
        setForce(true);
        setDeleteMsg(`${getApiErrorMessage(err)} Click "Force Delete" to also delete its squad.`);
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
          <h1 className="text-2xl font-extrabold text-white">Team Management</h1>
          <p className="mt-1 text-sm text-slate-400">Register and manage clubs, coaches, and home venues.</p>
        </div>
        <Link to="/admin/teams/new">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            Add Team
          </Button>
        </Link>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search teams..." className="max-w-sm" />

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : teams.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No teams found"
          description="Add your first football club to begin scheduling fixtures."
          action={<Link to="/admin/teams/new"><Button variant="primary">Add Team</Button></Link>}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#22303c] bg-[#141e27]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#22303c] bg-[#111921] text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3.5">Team</th>
                <th className="px-3 py-3.5">Coach</th>
                <th className="px-3 py-3.5">Location</th>
                <th className="px-3 py-3.5 text-center">Squad</th>
                <th className="px-3 py-3.5 text-center">Record (W-D-L)</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2a35]">
              {teams.map((tm) => (
                <tr key={tm._id} className="hover:bg-[#192530]">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <TeamLogo team={tm} size="sm" />
                      <div>
                        <p className="font-semibold text-white">{tm.name}</p>
                        <p className="text-xs text-slate-400">{tm.stadium || 'Home venue TBD'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-slate-300">{tm.coach}</td>
                  <td className="px-3 py-3.5 text-slate-300">{tm.location}</td>
                  <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{tm.squadCount ?? 0}</td>
                  <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">
                    {tm.record?.won ?? 0}-{tm.record?.drawn ?? 0}-{tm.record?.lost ?? 0}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link to={`/teams/${tm._id}`} className="rounded-lg p-2 text-slate-400 hover:bg-[#22303c] hover:text-white">
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link to={`/admin/teams/${tm._id}/edit`} className="rounded-lg p-2 text-slate-400 hover:bg-[#22303c] hover:text-[#22C55E]">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(tm);
                          setForce(false);
                          setDeleteMsg(`Are you sure you want to delete "${tm.name}"?`);
                        }}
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
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Team"
        message={deleteMsg}
        confirmText={force ? 'Force Delete' : 'Delete'}
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
