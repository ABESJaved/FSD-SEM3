import { Link } from 'react-router-dom';
import { Trophy, Github } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#1f2d3a] bg-[#0b1218]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <Trophy className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Football<span className="text-[#22C55E]">Hub</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              A full-stack football tournament management platform built with the MERN stack. Organize leagues and knockout cups, schedule fixtures, track players, and compute standings automatically from live match results.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/tournaments" className="hover:text-[#22C55E]">Tournaments</Link></li>
              <li><Link to="/teams" className="hover:text-[#22C55E]">Teams</Link></li>
              <li><Link to="/players" className="hover:text-[#22C55E]">Players</Link></li>
              <li><Link to="/statistics" className="hover:text-[#22C55E]">Statistics</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Match Center</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/fixtures" className="hover:text-[#22C55E]">Upcoming Fixtures</Link></li>
              <li><Link to="/results" className="hover:text-[#22C55E]">Match Results</Link></li>
              <li><Link to="/points-table" className="hover:text-[#22C55E]">Points Table</Link></li>
              <li>
                <a
                  href="https://github.com/ABESJaved/FSD-SEM3"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#22C55E]"
                >
                  <Github className="h-3.5 w-3.5" />
                  Source Code
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#1a2631] pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FootballHub. Built with MongoDB, Express, React &amp; Node.js.</p>
          <p>FSD Semester 3 Project</p>
        </div>
      </div>
    </footer>
  );
}
