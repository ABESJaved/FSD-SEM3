import { useEffect, useState } from 'react';
import { Trash2, UserCog } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/ui/Badge';
import { SearchBar } from '../../components/ui/SearchBar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/formatters';

export function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/users', {
        params: { limit: 100, ...(search.trim() ? { search: search.trim() } : {}) },
      });
      setUsers(data.data || []);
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

  const toggleRole = async (u) => {
    const nextRole = u.role === 'ADMIN' ? 'VISITOR' : 'ADMIN';
    try {
      await api.put(`/users/${u._id}`, { role: nextRole });
      toast.success(`Updated ${u.name}'s role to ${nextRole}`);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/users/${u._id}`, { isActive: !u.isActive });
      toast.success(`${u.name} ${!u.isActive ? 'activated' : 'deactivated'}`);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteTarget._id}`);
      toast.success('User deleted');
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
      <div>
        <h1 className="text-2xl font-extrabold text-white">User Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage registered visitor and administrator accounts.
        </p>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search by name or email..." className="max-w-sm" />

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : users.length === 0 ? (
        <EmptyState icon={UserCog} title="No users found" description="No user accounts match your query." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#22303c] bg-[#141e27]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#22303c] bg-[#111921] text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3.5">User</th>
                <th className="px-3 py-3.5">Role</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-3 py-3.5">Joined</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2a35]">
              {users.map((u) => {
                const isSelf = u._id === currentUser?._id;
                return (
                  <tr key={u._id} className="hover:bg-[#192530]">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">
                        {u.name} {isSelf && <span className="text-xs text-emerald-400">(You)</span>}
                      </p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-3 py-3.5"><Badge variant={u.role}>{u.role}</Badge></td>
                    <td className="px-3 py-3.5">
                      <Badge variant={u.isActive ? 'Ongoing' : 'Cancelled'}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-slate-400">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3.5 text-right">
                      {!isSelf ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleRole(u)}
                            className="cursor-pointer rounded-lg border border-[#2b3b4a] px-2.5 py-1 text-xs text-slate-200 hover:border-[#16A34A]/60 hover:text-white"
                          >
                            Make {u.role === 'ADMIN' ? 'Visitor' : 'Admin'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleActive(u)}
                            className="cursor-pointer rounded-lg border border-[#2b3b4a] px-2.5 py-1 text-xs text-slate-200 hover:bg-[#22303c]"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Current session</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete User Account"
        message={`Permanently delete "${deleteTarget?.email}"? This action cannot be undone.`}
        confirmText="Delete User"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
