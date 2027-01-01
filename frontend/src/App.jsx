import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { TournamentsPage } from './pages/public/TournamentsPage';
import { TournamentDetailsPage } from './pages/public/TournamentDetailsPage';
import { TeamsPage } from './pages/public/TeamsPage';
import { TeamDetailsPage } from './pages/public/TeamDetailsPage';
import { PlayersPage } from './pages/public/PlayersPage';
import { PlayerDetailsPage } from './pages/public/PlayerDetailsPage';
import { FixturesPage } from './pages/public/FixturesPage';
import { ResultsPage } from './pages/public/ResultsPage';
import { PointsTablePage } from './pages/public/PointsTablePage';
import { StatisticsPage } from './pages/public/StatisticsPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { UserDashboardPage } from './pages/public/UserDashboardPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageTournamentsPage } from './pages/admin/ManageTournamentsPage';
import { TournamentFormPage } from './pages/admin/TournamentFormPage';
import { ManageTeamsPage } from './pages/admin/ManageTeamsPage';
import { TeamFormPage } from './pages/admin/TeamFormPage';
import { ManagePlayersPage } from './pages/admin/ManagePlayersPage';
import { PlayerFormPage } from './pages/admin/PlayerFormPage';
import { ManageMatchesPage } from './pages/admin/ManageMatchesPage';
import { MatchFormPage } from './pages/admin/MatchFormPage';
import { ManageUsersPage } from './pages/admin/ManageUsersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/tournaments" element={<TournamentsPage />} />
              <Route path="/tournaments/:id" element={<TournamentDetailsPage />} />
              <Route path="/teams" element={<TeamsPage />} />
              <Route path="/teams/:id" element={<TeamDetailsPage />} />
              <Route path="/players" element={<PlayersPage />} />
              <Route path="/players/:id" element={<PlayerDetailsPage />} />
              <Route path="/fixtures" element={<FixturesPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/points-table" element={<PointsTablePage />} />
              <Route path="/statistics" element={<StatisticsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="tournaments" element={<ManageTournamentsPage />} />
              <Route path="tournaments/new" element={<TournamentFormPage />} />
              <Route path="tournaments/:id/edit" element={<TournamentFormPage />} />
              <Route path="teams" element={<ManageTeamsPage />} />
              <Route path="teams/new" element={<TeamFormPage />} />
              <Route path="teams/:id/edit" element={<TeamFormPage />} />
              <Route path="players" element={<ManagePlayersPage />} />
              <Route path="players/new" element={<PlayerFormPage />} />
              <Route path="players/:id/edit" element={<PlayerFormPage />} />
              <Route path="matches" element={<ManageMatchesPage />} />
              <Route path="matches/new" element={<MatchFormPage />} />
              <Route path="matches/:id/edit" element={<MatchFormPage />} />
              <Route path="users" element={<ManageUsersPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
