import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Trophy,
  Shield,
  Users,
  CalendarClock,
  UserCog,
  Settings,
  ExternalLink,
  X,
} from 'lucide-react';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/tournaments', label: 'Tournaments', icon: Trophy },
  { to: '/admin/teams', label: 'Teams', icon: Shield },
  { to: '/admin/players', label: 'Players', icon: Users },
  { to: '/admin/matches', label: 'Matches', icon: CalendarClock },
  { to: '/admin/users', label: 'Users', icon: UserCog },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#1f2d3a] bg-[#0c131a] transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#1f2d3a] px-5">
          <Link to="/admin" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16A34A] text-white">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-none text-white">
                Football<span className="text-[#22C55E]">Hub</span>
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-slate-400">
                Admin Console
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#16A34A]/15 text-[#22C55E] ring-1 ring-[#16A34A]/30'
                      : 'text-slate-400 hover:bg-[#16202a] hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#1f2d3a] p-3">
          <Link
            to="/"
            className="flex items-center justify-between rounded-xl border border-[#22303c] bg-[#141e27] px-3.5 py-2.5 text-xs font-medium text-slate-300 transition hover:border-[#16A34A]/50 hover:text-white"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
          </Link>
        </div>
      </aside>
    </>
  );
}
