import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Info } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { MATCH_STATUSES } from '../../utils/constants';
import { toInputDateTime } from '../../utils/formatters';

export function MatchFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [tournaments, setTournaments] = useState([]);
  const [allTeams, setAllTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    tournament: '',
    homeTeam: '',
    awayTeam: '',
    date: '',
    venue: '',
    round: 'Matchday 1',
    status: 'Scheduled',
    homeScore: '',
    awayScore: '',
    notes: '',
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [tRes, tmRes] = await Promise.all([
          api.get('/tournaments?limit=100'),
          api.get('/teams?limit=100'),
        ]);
        const tList = tRes.data.data || [];
        const tmList = tmRes.data.data || [];
        setTournaments(tList);
        setAllTeams(tmList);

        if (isEdit) {
          const { data } = await api.get(`/matches/${id}`);
          const m = data.data;
          setForm({
            tournament: m.tournament?._id || '',
            homeTeam: m.homeTeam?._id || '',
            awayTeam: m.awayTeam?._id || '',
            date: toInputDateTime(m.date),
            venue: m.venue || '',
            round: m.round || 'Matchday 1',
            status: m.status || 'Scheduled',
            homeScore: m.homeScore ?? '',
            awayScore: m.awayScore ?? '',
            notes: m.notes || '',
          });
        } else if (tList.length > 0) {
          const firstT = tList[0];
          const registered = firstT.participatingTeams || [];
          setForm((prev) => ({
            ...prev,
            tournament: firstT._id,
            homeTeam: registered[0]?._id || tmList[0]?._id || '',
            awayTeam: registered[1]?._id || tmList[1]?._id || '',
            round: firstT.format === 'Knockout' ? 'Quarter-Final' : 'Matchday 1',
          }));
        }
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const availableTeams = useMemo(() => {
    const t = tournaments.find((item) => item._id === form.tournament);
    if (t && t.participatingTeams?.length > 0) {
      return t.participatingTeams;
    }
    return allTeams;
  }, [tournaments, allTeams, form.tournament]);

  const handleTournamentChange = (newTournamentId) => {
    const selected = tournaments.find((item) => item._id === newTournamentId);
    const pool = selected?.participatingTeams?.length > 0 ? selected.participatingTeams : allTeams;
    setForm((prev) => ({
      ...prev,
      tournament: newTournamentId,
      homeTeam: pool[0]?._id || '',
      awayTeam: pool[1]?._id || '',
      round: isEdit
        ? prev.round
        : selected?.format === 'Knockout'
        ? 'Quarter-Final'
        : 'Matchday 1',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.homeTeam === form.awayTeam) {
      setError('Home team and away team cannot be the same.');
      return;
    }
    if (form.status === 'Completed' && (form.homeScore === '' || form.awayScore === '')) {
      setError('Please enter both home and away scores for a Completed match.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        tournament: form.tournament,
        homeTeam: form.homeTeam,
        awayTeam: form.awayTeam,
        date: new Date(form.date).toISOString(),
        venue: form.venue,
        round: form.round,
        status: form.status,
        homeScore: form.status === 'Completed' ? Number(form.homeScore) : null,
        awayScore: form.status === 'Completed' ? Number(form.awayScore) : null,
        notes: form.notes,
      };
      if (isEdit) {
        await api.put(`/matches/${id}`, payload);
        toast.success('Match updated! Standings recalculated automatically.');
      } else {
        await api.post('/matches', payload);
        toast.success('Match scheduled successfully');
      }
      navigate('/admin/matches');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/admin/matches" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to Matches
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-white">
          {isEdit ? 'Update Match & Result' : 'Schedule New Match'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {isEdit
            ? 'Modify fixture details or enter final scores to update tournament standings.'
            : 'Create an upcoming fixture inside a tournament.'}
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
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Tournament *</label>
              <select
                value={form.tournament}
                onChange={(e) => handleTournamentChange(e.target.value)}
                className="input-field"
                required
              >
                <option value="" disabled>Select tournament</option>
                {tournaments.map((t) => (
                  <option key={t._id} value={t._id}>{t.name} ({t.format})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Round / Matchday *</label>
              <input
                type="text"
                value={form.round}
                onChange={(e) => setForm({ ...form, round: e.target.value })}
                placeholder="Matchday 1 or Semi-Final"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Home Team *</label>
              <select
                value={form.homeTeam}
                onChange={(e) => setForm({ ...form, homeTeam: e.target.value })}
                className="input-field"
                required
              >
                <option value="" disabled>Select home team</option>
                {availableTeams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Away Team *</label>
              <select
                value={form.awayTeam}
                onChange={(e) => setForm({ ...form, awayTeam: e.target.value })}
                className="input-field"
                required
              >
                <option value="" disabled>Select away team</option>
                {availableTeams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Date &amp; Time *</label>
              <input
                type="datetime-local"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Venue *</label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Stadium name"
                className="input-field"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Match Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                {MATCH_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {form.status === 'Completed' && (
            <div className="rounded-xl border border-[#16A34A]/35 bg-[#16A34A]/10 p-5">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300">
                <Info className="h-4 w-4" />
                Final Score — League standings update automatically on save
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Home Goals *</label>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={form.homeScore}
                    onChange={(e) => setForm({ ...form, homeScore: e.target.value })}
                    className="input-field text-center text-lg font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Away Goals *</label>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={form.awayScore}
                    onChange={(e) => setForm({ ...form, awayScore: e.target.value })}
                    className="input-field text-center text-lg font-bold"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Match Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional referee or postponement notes..."
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#22303c] pt-5">
            <Link to="/admin/matches"><Button variant="secondary">Cancel</Button></Link>
            <Button type="submit" variant="primary" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEdit ? 'Save Match Update' : 'Schedule Match'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
