import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { TeamLogo } from './ui/TeamLogo';

export function StandingsTable({ standings = [], compact = false }) {
  const [sortKey, setSortKey] = useState('position');
  const [sortDir, setSortDir] = useState('asc');

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'position' || key === 'team' ? 'asc' : 'desc');
    }
  };

  const sorted = useMemo(() => {
    const copy = [...standings];
    copy.sort((a, b) => {
      const valA = sortKey === 'team' ? a.team.name : a[sortKey];
      const valB = sortKey === 'team' ? b.team.name : b[sortKey];
      if (typeof valA === 'string') {
        return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
    return copy;
  }, [standings, sortKey, sortDir]);

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#22C55E]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#22C55E]" />
    );
  };

  const FormDots = ({ form = [] }) => (
    <div className="flex items-center justify-center gap-1">
      {form.length === 0 ? (
        <span className="text-xs text-slate-500">—</span>
      ) : (
        form.map((res, i) => (
          <span
            key={i}
            title={res === 'W' ? 'Win' : res === 'D' ? 'Draw' : 'Loss'}
            className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${
              res === 'W'
                ? 'bg-[#16A34A]/20 text-emerald-300 ring-1 ring-[#16A34A]/40'
                : res === 'D'
                ? 'bg-slate-600/30 text-slate-300 ring-1 ring-slate-500/40'
                : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
            }`}
          >
            {res}
          </span>
        ))
      )}
    </div>
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#22303c] bg-[#141e27]">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#22303c] bg-[#111921] text-xs font-semibold uppercase tracking-wider text-slate-400">
            <th className="w-12 px-4 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('position')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                Pos <SortIcon col="position" />
              </button>
            </th>
            <th className="px-4 py-3.5">
              <button type="button" onClick={() => toggleSort('team')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                Team <SortIcon col="team" />
              </button>
            </th>
            <th className="px-3 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('played')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                P <SortIcon col="played" />
              </button>
            </th>
            <th className="px-3 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('won')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                W <SortIcon col="won" />
              </button>
            </th>
            <th className="px-3 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('drawn')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                D <SortIcon col="drawn" />
              </button>
            </th>
            <th className="px-3 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('lost')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                L <SortIcon col="lost" />
              </button>
            </th>
            {!compact && (
              <>
                <th className="px-3 py-3.5 text-center">
                  <button type="button" onClick={() => toggleSort('goalsFor')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                    GF <SortIcon col="goalsFor" />
                  </button>
                </th>
                <th className="px-3 py-3.5 text-center">
                  <button type="button" onClick={() => toggleSort('goalsAgainst')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                    GA <SortIcon col="goalsAgainst" />
                  </button>
                </th>
              </>
            )}
            <th className="px-3 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('goalDifference')} className="inline-flex cursor-pointer items-center gap-1 hover:text-white">
                GD <SortIcon col="goalDifference" />
              </button>
            </th>
            <th className="px-4 py-3.5 text-center">
              <button type="button" onClick={() => toggleSort('points')} className="inline-flex cursor-pointer items-center gap-1 text-emerald-400 hover:text-emerald-300">
                Pts <SortIcon col="points" />
              </button>
            </th>
            {!compact && <th className="px-4 py-3.5 text-center">Form</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1d2a35]">
          {sorted.map((row) => (
            <tr
              key={row.team._id}
              className={`transition hover:bg-[#192530] ${
                row.position === 1 ? 'bg-[#16A34A]/[0.06]' : ''
              }`}
            >
              <td className="tabular-nums px-4 py-3.5 text-center font-semibold">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs ${
                    row.position === 1
                      ? 'bg-[#16A34A] text-white'
                      : row.position <= 4
                      ? 'bg-[#16A34A]/15 text-emerald-300'
                      : 'text-slate-400'
                  }`}
                >
                  {row.position}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <Link
                  to={`/teams/${row.team._id}`}
                  className="flex items-center gap-3 font-medium text-white transition hover:text-[#22C55E]"
                >
                  <TeamLogo team={row.team} size="sm" />
                  <span>{row.team.name}</span>
                </Link>
              </td>
              <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{row.played}</td>
              <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{row.won}</td>
              <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{row.drawn}</td>
              <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{row.lost}</td>
              {!compact && (
                <>
                  <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{row.goalsFor}</td>
                  <td className="tabular-nums px-3 py-3.5 text-center text-slate-300">{row.goalsAgainst}</td>
                </>
              )}
              <td
                className={`tabular-nums px-3 py-3.5 text-center font-medium ${
                  row.goalDifference > 0
                    ? 'text-emerald-400'
                    : row.goalDifference < 0
                    ? 'text-rose-400'
                    : 'text-slate-400'
                }`}
              >
                {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
              </td>
              <td className="tabular-nums px-4 py-3.5 text-center text-base font-bold text-white">
                {row.points}
              </td>
              {!compact && (
                <td className="px-4 py-3.5">
                  <FormDots form={row.form} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
