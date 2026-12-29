import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FileUploadInput } from '../../components/FileUploadInput';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export function TeamFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    shortName: '',
    logo: '',
    primaryColor: '#16A34A',
    coach: '',
    location: '',
    stadium: '',
    foundedYear: '',
    description: '',
  });

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/teams/${id}`)
      .then(({ data }) => {
        const tm = data.data;
        setForm({
          name: tm.name || '',
          shortName: tm.shortName || '',
          logo: tm.logo || '',
          primaryColor: tm.primaryColor || '#16A34A',
          coach: tm.coach || '',
          location: tm.location || '',
          stadium: tm.stadium || '',
          foundedYear: tm.foundedYear || '',
          description: tm.description || '',
        });
      })
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        foundedYear: form.foundedYear ? Number(form.foundedYear) : null,
      };
      if (isEdit) {
        await api.put(`/teams/${id}`, payload);
        toast.success('Team updated successfully');
      } else {
        await api.post('/teams', payload);
        toast.success('Team created successfully');
      }
      navigate('/admin/teams');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/admin/teams" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Teams
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-white">{isEdit ? 'Edit Team' : 'Add Team'}</h1>
        <p className="mt-1 text-sm text-slate-400">Provide club identity, coaching, and stadium information.</p>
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
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Team Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Northbridge Athletic"
                className="input-field"
                required
              />
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">Short Code</label>
                <input
                  type="text"
                  maxLength={5}
                  value={form.shortName}
                  onChange={(e) => setForm({ ...form, shortName: e.target.value.toUpperCase() })}
                  placeholder="NBA"
                  className="input-field uppercase"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">Color</label>
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="h-[42px] w-14 cursor-pointer rounded-lg border border-[#263544] bg-[#0e161d] p-1"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Head Coach *</label>
              <input
                type="text"
                value={form.coach}
                onChange={(e) => setForm({ ...form, coach: e.target.value })}
                placeholder="Coach full name"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Country / Location *</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. London, England"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Home Stadium</label>
              <input
                type="text"
                value={form.stadium}
                onChange={(e) => setForm({ ...form, stadium: e.target.value })}
                placeholder="Stadium name"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Founded Year</label>
              <input
                type="number"
                min={1850}
                max={2100}
                value={form.foundedYear}
                onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
                placeholder="e.g. 1924"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <FileUploadInput
                label="Team Logo"
                value={form.logo}
                onChange={(logo) => setForm({ ...form, logo })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Club profile, playing style, or history..."
                className="input-field"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#22303c] pt-5">
            <Link to="/admin/teams"><Button variant="secondary">Cancel</Button></Link>
            <Button type="submit" variant="primary" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEdit ? 'Update Team' : 'Add Team'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
