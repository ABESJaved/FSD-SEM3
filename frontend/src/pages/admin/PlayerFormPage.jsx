import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FileUploadInput } from '../../components/FileUploadInput';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { PLAYER_POSITIONS } from '../../utils/constants';
import { toInputDate } from '../../utils/formatters';

export function PlayerFormPage() {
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
    photo: '',
    jerseyNumber: 9,
    position: 'Forward',
    nationality: '',
    age: '',
    dateOfBirth: '',
    team: '',
    statistics: {
      appearances: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
    },
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const teamRes = await api.get('/teams?limit=100');
        const teamList = teamRes.data.data || [];
        setTeams(teamList);

        if (isEdit) {
          const { data } = await api.get(`/players/${id}`);
          const p = data.data;
          setForm({
            name: p.name || '',
            photo: p.photo || '',
            jerseyNumber: p.jerseyNumber ?? 1,
            position: p.position || 'Midfielder',
            nationality: p.nationality || '',
            age: p.age ?? '',
            dateOfBirth: toInputDate(p.dateOfBirth),
            team: p.team?._id || p.team || '',
            statistics: {
              appearances: p.statistics?.appearances ?? 0,
              goals: p.statistics?.goals ?? 0,
              assists: p.statistics?.assists ?? 0,
              yellowCards: p.statistics?.yellowCards ?? 0,
              redCards: p.statistics?.redCards ?? 0,
            },
          });
        } else if (teamList.length > 0) {
          setForm((prev) => ({ ...prev, team: teamList[0]._id }));
        }
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const updateStat = (key, val) => {
    setForm((prev) => ({
      ...prev,
      statistics: {
        ...prev.statistics,
        [key]: Math.max(0, Number(val) || 0),
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        jerseyNumber: Number(form.jerseyNumber),
        age: form.age ? Number(form.age) : null,
        dateOfBirth: form.dateOfBirth || null,
      };
      if (isEdit) {
        await api.put(`/players/${id}`, payload);
        toast.success('Player updated successfully');
      } else {
        await api.post('/players', payload);
        toast.success('Player added successfully');
      }
      navigate('/admin/players');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/admin/players" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Players
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-white">{isEdit ? 'Edit Player' : 'Add Player'}</h1>
        <p className="mt-1 text-sm text-slate-400">Assign player profile, team, and season statistics.</p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Rafael Costa"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Associated Team *</label>
              <select
                value={form.team}
                onChange={(e) => setForm({ ...form, team: e.target.value })}
                className="input-field"
                required
              >
                <option value="" disabled>Select team</option>
                {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Position *</label>
              <select
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="input-field"
              >
                {PLAYER_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Jersey Number (1–99) *</label>
              <input
                type="number"
                min={1}
                max={99}
                value={form.jerseyNumber}
                onChange={(e) => setForm({ ...form, jerseyNumber: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Nationality *</label>
              <input
                type="text"
                value={form.nationality}
                onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                placeholder="e.g. Brazil"
                className="input-field"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">Age</label>
                <input
                  type="number"
                  min={14}
                  max={55}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  placeholder="24"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">Date of Birth</label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <FileUploadInput
                label="Player Photograph"
                value={form.photo}
                onChange={(photo) => setForm({ ...form, photo })}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#22303c] bg-[#0e161d] p-4">
            <p className="mb-3 text-sm font-semibold text-white">Season Statistics</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { key: 'appearances', label: 'Apps' },
                { key: 'goals', label: 'Goals' },
                { key: 'assists', label: 'Assists' },
                { key: 'yellowCards', label: 'Yellow Cards' },
                { key: 'redCards', label: 'Red Cards' },
              ].map((s) => (
                <div key={s.key}>
                  <label className="mb-1 block text-xs text-slate-400">{s.label}</label>
                  <input
                    type="number"
                    min={0}
                    value={form.statistics[s.key]}
                    onChange={(e) => updateStat(s.key, e.target.value)}
                    className="input-field text-center"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#22303c] pt-5">
            <Link to="/admin/players"><Button variant="secondary">Cancel</Button></Link>
            <Button type="submit" variant="primary" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEdit ? 'Update Player' : 'Add Player'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
