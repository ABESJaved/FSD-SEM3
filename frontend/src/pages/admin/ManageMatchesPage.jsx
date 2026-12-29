import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, CalendarClock } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { MATCH_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export function ManageMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [tournament, setTournament] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get('/tournaments?limit=100').then(({ data }) => setTournaments(data.data || [])).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 100, sort: 'desc' };
      if (tournament) params.tournament = tournament;
      if (status) params.status = status;
      const { data } = await api.get('/matches', { params });
      setMatches(data.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [tournament, status]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/matches/${deleteTarget._id}`);
      toast.success('Match deleted. Standings updated.');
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
          <h1 className="text-2xl font-extrabold text-white">Match Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Schedule fixtures and enter final scores. League standings recalculate automatically.
          </p>
        </div>
        <Link to="/admin/matches/new">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            Schedule Match
          </Button>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <select value={tournament} onChange={(e) => setTournament(e.target.value)} className="input-field">
          <option value="">All Tournaments</option>
          {tournaments.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
          <option value="">All Statuses</option>
          {MATCH_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No matches found"
          description="Schedule your first match to populate fixtures and standings."
          action={<Link to="/admin/matches/new"><Button variant="primary">Schedule Match</Button></Link>}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#22303c] bg-[#141e27]">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#22303c] bg-[#111921] text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3.5">Tournament / Round</th>
                <th className="px-3 py-3.5">Match</th>
                <th className="px-3 py-3.5 text-center">Score</th>
                <th className="px-3 py-3.5">Date &amp; Venue</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2a35]">
              {matches.map((m) => (
                <tr key={m._id} className="hover:bg-[#192530]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{m.tournament?.name}</p>
                    <p className="text-xs text-slate-400">{m.round}</p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <TeamLogo team={m.homeTeam} size="xs" />
                      <span className="font-medium text-white">{m.homeTeam?.shortName || m.homeTeam?.name}</span>
                      <span className="text-xs text-slate-500">vs</span>
                      <span className="font-medium text-white">{m.awayTeam?.shortName || m.awayTeam?.name}</span>
                      <TeamLogo team={m.awayTeam} size="xs" />
                    </div>
                  </td>
                  <td className="tabular-nums px-3 py-3 text-center font-bold text-white">
                    {m.status === 'Completed' ? `${m.homeScore} - ${m.awayScore}` : '—'}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-400">
                    <p>{formatDateTime(m.date)}</p>
                    <p className="truncate">{m.venue}</p>
                  </td>
                  <td className="px-3 py-3"><Badge variant={m.status}>{m.status}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        to={`/admin/matches/${m._id}/edit`}
                        className="rounded-lg bg-[#16A34A]/15 px-2.5 py-1.5 text-xs font-semibold text-[#22C55E] transition hover:bg-[#16A34A]/25"
                        title="Update Match / Score"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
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
        title="Delete Match"
        message={`Delete the match between ${deleteTarget?.homeTeam?.name} and ${deleteTarget?.awayTeam?.name}? Standings will recalculate automatically.`}
        confirmText="Delete Match"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
