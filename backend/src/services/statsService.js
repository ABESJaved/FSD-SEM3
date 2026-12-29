import { Tournament } from '../models/Tournament.js';
import { Team } from '../models/Team.js';
import { Player } from '../models/Player.js';
import { Match } from '../models/Match.js';

export async function getOverviewStatistics() {
  const [
    totalTournaments,
    activeTournaments,
    totalTeams,
    totalPlayers,
    totalMatches,
    completedMatches,
    upcomingMatches,
    topScorers,
    topAssists,
    completedMatchDocs,
    allTeams,
  ] = await Promise.all([
    Tournament.countDocuments(),
    Tournament.countDocuments({ status: 'Ongoing' }),
    Team.countDocuments(),
    Player.countDocuments(),
    Match.countDocuments(),
    Match.countDocuments({ status: 'Completed' }),
    Match.countDocuments({ status: 'Scheduled' }),
    Player.find()
      .populate('team', 'name shortName logo primaryColor')
      .sort({ 'statistics.goals': -1, 'statistics.assists': -1, name: 1 })
      .limit(10)
      .lean(),
    Player.find()
      .populate('team', 'name shortName logo primaryColor')
      .sort({ 'statistics.assists': -1, 'statistics.goals': -1, name: 1 })
      .limit(10)
      .lean(),
    Match.find({ status: 'Completed', homeScore: { $ne: null }, awayScore: { $ne: null } })
      .populate('homeTeam', 'name shortName primaryColor')
      .populate('awayTeam', 'name shortName primaryColor')
      .populate('tournament', 'name')
      .sort({ date: 1 })
      .lean(),
    Team.find().select('name shortName primaryColor logo location').lean(),
  ]);

  let totalGoals = 0;
  const teamStatsMap = new Map();

  for (const team of allTeams) {
    teamStatsMap.set(team._id.toString(), {
      teamId: team._id,
      name: team.name,
      shortName: team.shortName || team.name.slice(0, 3).toUpperCase(),
      primaryColor: team.primaryColor || '#16A34A',
      logo: team.logo || '',
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
    });
  }

  const goalsPerMatch = completedMatchDocs.map((m) => {
    const goals = (m.homeScore || 0) + (m.awayScore || 0);
    totalGoals += goals;

    const hId = m.homeTeam?._id?.toString();
    const aId = m.awayTeam?._id?.toString();
    const h = hId ? teamStatsMap.get(hId) : null;
    const a = aId ? teamStatsMap.get(aId) : null;

    if (h) {
      h.played += 1;
      h.goalsFor += m.homeScore || 0;
      h.goalsAgainst += m.awayScore || 0;
    }
    if (a) {
      a.played += 1;
      a.goalsFor += m.awayScore || 0;
      a.goalsAgainst += m.homeScore || 0;
    }
    if (m.homeScore > m.awayScore) {
      if (h) { h.won += 1; h.points += 3; }
      if (a) { a.lost += 1; }
    } else if (m.homeScore < m.awayScore) {
      if (a) { a.won += 1; a.points += 3; }
      if (h) { h.lost += 1; }
    } else {
      if (h) { h.drawn += 1; h.points += 1; }
      if (a) { a.drawn += 1; a.points += 1; }
    }

    const homeShort = m.homeTeam?.shortName || m.homeTeam?.name?.slice(0, 3).toUpperCase() || 'HOM';
    const awayShort = m.awayTeam?.shortName || m.awayTeam?.name?.slice(0, 3).toUpperCase() || 'AWY';

    return {
      matchId: m._id,
      label: `${homeShort} v ${awayShort}`,
      date: m.date,
      tournament: m.tournament?.name || '',
      homeGoals: m.homeScore || 0,
      awayGoals: m.awayScore || 0,
      totalGoals: goals,
    };
  });

  const teamPerformance = Array.from(teamStatsMap.values())
    .map((t) => ({
      ...t,
      goalDifference: t.goalsFor - t.goalsAgainst,
    }))
    .sort((a, b) => b.points - a.points || b.goalsFor - a.goalsFor || a.name.localeCompare(b.name));

  // Tournament performance summary
  const tournaments = await Tournament.find()
    .select('name status format season participatingTeams')
    .lean();

  const tournamentSummary = await Promise.all(
    tournaments.map(async (t) => {
      const [matchCount, completedCount, goalAgg] = await Promise.all([
        Match.countDocuments({ tournament: t._id }),
        Match.countDocuments({ tournament: t._id, status: 'Completed' }),
        Match.aggregate([
          { $match: { tournament: t._id, status: 'Completed' } },
          {
            $group: {
              _id: null,
              goals: {
                $sum: {
                  $add: [{ $ifNull: ['$homeScore', 0] }, { $ifNull: ['$awayScore', 0] }],
                },
              },
            },
          },
        ]),
      ]);
      const goals = goalAgg[0]?.goals || 0;
      return {
        _id: t._id,
        name: t.name,
        status: t.status,
        format: t.format,
        season: t.season,
        teamsCount: t.participatingTeams?.length || 0,
        matchesCount: matchCount,
        completedMatches: completedCount,
        totalGoals: goals,
        avgGoalsPerMatch: completedCount > 0 ? Number((goals / completedCount).toFixed(2)) : 0,
      };
    })
  );

  return {
    totals: {
      totalTournaments,
      activeTournaments,
      totalTeams,
      totalPlayers,
      totalMatches,
      completedMatches,
      upcomingMatches,
      totalGoals,
      avgGoalsPerMatch: completedMatches > 0 ? Number((totalGoals / completedMatches).toFixed(2)) : 0,
    },
    topScorers,
    topAssists,
    goalsPerTeam: teamPerformance.map((t) => ({
      name: t.shortName,
      fullName: t.name,
      goalsFor: t.goalsFor,
      goalsAgainst: t.goalsAgainst,
      points: t.points,
    })),
    goalsPerMatch: goalsPerMatch.slice(-12),
    teamPerformance,
    tournamentSummary,
  };
}

export async function getTopScorers(limit = 15, teamId = null) {
  const filter = {};
  if (teamId) filter.team = teamId;

  return Player.find(filter)
    .populate('team', 'name shortName logo primaryColor')
    .sort({ 'statistics.goals': -1, 'statistics.assists': -1, 'statistics.appearances': 1, name: 1 })
    .limit(Math.min(50, Math.max(1, Number(limit) || 15)))
    .lean();
}
