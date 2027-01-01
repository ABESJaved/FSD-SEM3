import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Shield,
  Users,
  Calendar,
  Target,
  User as UserIcon,
  Save,
  ShieldCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { StatCard } from '../../components/ui/StatCard';
import { MatchCard } from '../../components/MatchCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatDate, formatDateTime } from '../../utils/formatters';

export function UserDashboardPage() {
  const { user, isAdmin, setUser } = useAuth();
  const toast = useToast();

  const [overview, setOverview] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, upRes, resRes] = await Promise.all([
        api.get('/statistics/overview'),
        api.get('/matches?status=Scheduled&sort=asc&limit=4'),
        api.get('/matches?status=Completed&sort=desc&limit=4'),
      ]);
      setOverview(statsRes.data.data);
      setUpcoming(upRes.data.data || []);
      setRecent(resRes.data.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError('');
    if (name.trim().length < 2) {
      setProfileError('Display name must be at least 2 characters.');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setProfileError('New password must be at least 6 characters.');
      return;
    }

    setSaving(true);
    try {
      const payload = { name: name.trim() };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      setUser(data.user);
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Account profile updated successfully.');
    } catch (err) {
      setProfileError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const totals = overview?.totals || {};

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Welcome, {user?.name || 'Member'}
            </h1>
            <Badge variant={user?.role}>{user?.role}</Badge>
          </div>
          <p className="mt-1.5 text-sm text-slate-400">
            Your FootballHub account overview, live tournament summary, and match center.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <Link to="/admin">
              <Button variant="primary" size="sm">
                <ShieldCheck className="h-4 w-4" />
                Open Admin Panel
              </Button>
            </Link>
          )}
          <Link to="/points-table">
            <Button variant="secondary" size="sm">
              Points Table
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Live Stats Strip */}
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Tournaments" value={totals.totalTournaments ?? 0} icon={Trophy} accent />
            <StatCard label="Teams" value={totals.totalTeams ?? 0} icon={Shield} />
            <StatCard label="Players" value={totals.totalPlayers ?? 0} icon={Users} />
            <StatCard label="Total Goals" value={totals.totalGoals ?? 0} icon={Target} accent />
          </div>

          {/* Account & Profile Settings + Quick Links */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <div className="mb-5 flex items-center gap-3 border-b border-[#22303c] pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A]/15 text-[#22C55E]">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Account Profile</h2>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4">
                {profileError && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
                    {profileError}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-name" className="mb-1.5 block text-xs font-medium text-slate-300">
                      Display Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="input-field cursor-not-allowed opacity-60"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cur-pw" className="mb-1.5 block text-xs font-medium text-slate-300">
                      Current Password (to change)
                    </label>
                    <input
                      id="cur-pw"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Leave blank to keep current"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-pw" className="mb-1.5 block text-xs font-medium text-slate-300">
                      New Password
                    </label>
                    <input
                      id="new-pw"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      Member since {formatDate(user?.createdAt)}
                    </span>
                    {user?.lastLoginAt && (
                      <span>Last login: {formatDateTime(user.lastLoginAt)}</span>
                    )}
                  </div>
                  <Button type="submit" variant="primary" size="sm" disabled={saving}>
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Profile'}
                  </Button>
                </div>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-base font-bold text-white">Explore FootballHub</h2>
              <div className="space-y-2.5">
                {[
                  { to: '/tournaments', label: 'Tournaments', desc: 'Leagues & knockout cups' },
                  { to: '/points-table', label: 'Points Table', desc: 'Auto-calculated standings' },
                  { to: '/teams', label: 'Teams & Squads', desc: 'Clubs, coaches & records' },
                  { to: '/players', label: 'Player Stats', desc: 'Goals, assists & cards' },
                  { to: '/statistics', label: 'Analytics', desc: 'Charts & leaderboards' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center justify-between rounded-xl border border-[#22303c] bg-[#0e161d] px-4 py-3 transition hover:border-[#16A34A]/50 hover:bg-[#17232e]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#22C55E]" />
                  </Link>
                ))}
              </div>
            </Card>
          </div>

          {/* Upcoming Matches & Recent Results */}
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white">
                  <Calendar className="h-5 w-5 text-[#22C55E]" />
                  Upcoming Fixtures
                </h2>
                <Link to="/fixtures" className="text-xs font-semibold text-[#22C55E] hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {upcoming.length === 0 ? (
                  <Card className="p-6 text-center text-sm text-slate-400">
                    No upcoming fixtures scheduled right now.
                  </Card>
                ) : (
                  upcoming.map((m) => <MatchCard key={m._id} match={m} />)
                )}
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Recent Results</h2>
                <Link to="/results" className="text-xs font-semibold text-[#22C55E] hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {recent.length === 0 ? (
                  <Card className="p-6 text-center text-sm text-slate-400">
                    No completed match results yet.
                  </Card>
                ) : (
                  recent.map((m) => <MatchCard key={m._id} match={m} />)
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
