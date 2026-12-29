import { Trophy } from 'lucide-react';
import { TeamLogo } from './ui/TeamLogo';
import { Badge } from './ui/Badge';
import { formatDate } from '../utils/formatters';

export function KnockoutBracket({ rounds = [] }) {
  if (!rounds.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2b3b4a] bg-[#141e27]/60 p-10 text-center text-sm text-slate-400">
        No knockout bracket ties have been scheduled yet for this tournament.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max gap-6">
        {rounds.map((round) => (
          <div key={round.name} className="flex w-72 flex-col gap-4">
            <div className="flex items-center justify-between rounded-xl border border-[#22303c] bg-[#111921] px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <Trophy className="h-3.5 w-3.5" />
                {round.name}
              </span>
              <span className="text-xs text-slate-400">{round.matches.length} ties</span>
            </div>

            <div className="flex flex-1 flex-col justify-around gap-4">
              {round.matches.map((m) => {
                const homeWon = m.winner && m.winner._id === m.homeTeam?._id;
                const awayWon = m.winner && m.winner._id === m.awayTeam?._id;
                const isDone = m.status === 'Completed';

                return (
                  <div
                    key={m._id}
                    className="rounded-xl border border-[#22303c] bg-[#141e27] p-3.5 shadow-sm transition hover:border-[#16A34A]/40"
                  >
                    <div className="mb-2.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{formatDate(m.date)}</span>
                      <Badge variant={m.status}>{m.status}</Badge>
                    </div>

                    <div
                      className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 ${
                        homeWon ? 'bg-[#16A34A]/15' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <TeamLogo team={m.homeTeam} size="xs" />
                        <span
                          className={`truncate text-sm ${
                            homeWon ? 'font-semibold text-white' : 'text-slate-300'
                          }`}
                        >
                          {m.homeTeam?.name || 'TBD'}
                        </span>
                      </div>
                      <span className="tabular-nums text-sm font-bold text-white">
                        {isDone ? m.homeScore : '–'}
                      </span>
                    </div>

                    <div className="my-1 border-t border-[#1f2c37]" />

                    <div
                      className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 ${
                        awayWon ? 'bg-[#16A34A]/15' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <TeamLogo team={m.awayTeam} size="xs" />
                        <span
                          className={`truncate text-sm ${
                            awayWon ? 'font-semibold text-white' : 'text-slate-300'
                          }`}
                        >
                          {m.awayTeam?.name || 'TBD'}
                        </span>
                      </div>
                      <span className="tabular-nums text-sm font-bold text-white">
                        {isDone ? m.awayScore : '–'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
