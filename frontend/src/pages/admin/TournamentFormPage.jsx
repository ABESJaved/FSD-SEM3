import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { TeamLogo } from '../../components/ui/TeamLogo';
import { FileUploadInput } from '../../components/FileUploadInput';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { TOURNAMENT_FORMATS, TOURNAMENT_STATUSES } from '../../utils/constants';
import { toInputDate } from '../../utils/formatters';

export function TournamentFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    logo: '',
    startDate: '',
    endDate: '',
    location: '',
    season: '2026/27',
    format: 'League',
    status: 'Upcoming',
    participatingTeams: [],
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const teamRes = await api.get('/teams?limit=100');
        setTeams(teamRes.data.data || []);

        if (isEdit) {
          const { data } = await api.get(`/tournaments/${id}`);
          const t = data.data;
          setForm({
            name: t.name || '',
            description: t.description || '',
            logo: t.logo || '',
            startDate: toInputDate(t.startDate),
            endDate: toInputDate(t.endDate),
            location: t.location || '',
            season: t.season || '2026/27',
            format: t.format || 'League',
            status: t.status || 'Upcoming',
            participatingTeams: (t.participatingTeams || []).map((tm) => tm._id),
          });
        }
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const toggleTeam = (teamId) => {
    setForm((prev) => ({
      ...prev,
      participatingTeams: prev.participatingTeams.includes(teamId)
        ? prev.participatingTeams.filter((t) => t !== teamId)
        : [...prev.participatingTeams, teamId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError('End date must be on or after the start date.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        startDate: new Date(`${form.startDate}T00:00:00Z`).toISOString(),
        endDate: new Date(`${form.endDate}T23:59:59Z`).toISOString(),
      };
      if (isEdit) {
        await api.put(`/tournaments/${id}`, payload);
        toast.success('Tournament updated successfully');
      } else {
        await api.post('/tournaments', payload);
        toast.success('Tournament created successfully');
      }
      navigate('/admin/tournaments');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/admin/tournaments" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Tournaments
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-white">
          {isEdit ? 'Edit Tournament' : 'Create Tournament'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure competition details, format, dates, and participating teams.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Tournament Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Summer Champions League"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Format *</label>
              <select
                value={form.format}
                onChange={(e) => setForm({ ...form, format: e.target.value })}
                className="input-field"
              >
                {TOURNAMENT_FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                {TOURNAMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Start Date *</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">End Date *</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Location *</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City / Multi-Venue"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Season</label>
              <input
                type="text"
                value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })}
                placeholder="2026/27"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short overview of the competition format, rules, and schedule..."
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <FileUploadInput
                label="Tournament Logo / Image"
                value={form.logo}
                onChange={(logo) => setForm({ ...form, logo })}
              />
            </div>
          </div>

          {/* Participating Teams Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-300">
                Participating Teams ({form.participatingTeams.length} selected)
              </label>
              {teams.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      participatingTeams:
                        prev.participatingTeams.length === teams.length
                          ? []
                          : teams.map((t) => t._id),
                    }))
                  }
                  className="cursor-pointer text-xs font-medium text-[#22C55E] hover:underline"
                >
                  {form.participatingTeams.length === teams.length ? 'Clear all' : 'Select all'}
                </button>
              )}
            </div>

            {teams.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#2b3b4a] p-4 text-xs text-slate-400">
                No teams available yet. Add teams first to register them in this tournament.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {teams.map((tm) => {
                  const selected = form.participatingTeams.includes(tm._id);
                  return (
                    <button
                      key={tm._id}
                      type="button"
                      onClick={() => toggleTeam(tm._id)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 text-left text-sm transition ${
                        selected
                          ? 'border-[#16A34A] bg-[#16A34A]/15 text-white'
                          : 'border-[#22303c] bg-[#0e161d] text-slate-300 hover:border-[#34495c]'
                      }`}
                    >
                      <TeamLogo team={tm} size="xs" />
                      <span className="truncate font-medium">{tm.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#22303c] pt-5">
            <Link to="/admin/tournaments">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" variant="primary" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEdit ? 'Update Tournament' : 'Create Tournament'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
