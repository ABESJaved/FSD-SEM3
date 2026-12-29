import { Tournament } from '../models/Tournament.js';
import { Match } from '../models/Match.js';
import { ApiError } from '../utils/ApiError.js';

const ROUND_PRIORITY = [
  'Round of 32',
  'Round of 16',
  'Quarter-Final',
  'Quarter-Finals',
  'Semi-Final',
  'Semi-Finals',
  'Third Place',
  'Final',
];

function getRoundWeight(roundName = '') {
  const lower = roundName.toLowerCase();
  const idx = ROUND_PRIORITY.findIndex((r) => lower.includes(r.toLowerCase()));
  return idx === -1 ? 99 : idx;
}

/**
 * Calculates league standings purely from completed Match records.
 * Never trusts manually stored standings.
 */
export async function calculateTournamentStandings(tournamentId) {
  const tournament = await Tournament.findById(tournamentId)
    .populate('participatingTeams', 'name shortName logo primaryColor coach location')
    .lean();

  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  const matches = await Match.find({ tournament: tournament._id })
    .populate('homeTeam', 'name shortName logo primaryColor')
    .populate('awayTeam', 'name shortName logo primaryColor')
    .sort({ date: 1, bracketOrder: 1 })
    .lean();

  const completedMatches = matches.filter(
    (m) =>
      m.status === 'Completed' &&
      typeof m.homeScore === 'number' &&
      typeof m.awayScore === 'number'
  );

  if (tournament.format === 'Knockout') {
    const roundsMap = new Map();
    for (const match of matches) {
      const roundKey = match.round || 'Knockout Round';
      if (!roundsMap.has(roundKey)) {
        roundsMap.set(roundKey, []);
      }
      let winner = null;
      if (
        match.status === 'Completed' &&
        typeof match.homeScore === 'number' &&
        typeof match.awayScore === 'number'
      ) {
        if (match.homeScore > match.awayScore) winner = match.homeTeam;
        else if (match.awayScore > match.homeScore) winner = match.awayTeam;
      }
      roundsMap.get(roundKey).push({
        ...match,
        winner,
      });
    }

    const rounds = Array.from(roundsMap.entries())
      .map(([name, roundMatches]) => ({
        name,
        weight: getRoundWeight(name),
        matches: roundMatches,
      }))
      .sort((a, b) => a.weight - b.weight)
      .map(({ name, matches: roundMatches }) => ({ name, matches: roundMatches }));

    return {
      tournament: {
        _id: tournament._id,
        name: tournament.name,
        format: tournament.format,
        status: tournament.status,
        season: tournament.season,
        location: tournament.location,
        startDate: tournament.startDate,
        endDate: tournament.endDate,
      },
      type: 'bracket',
      totalMatches: matches.length,
      completedMatches: completedMatches.length,
      standings: [],
      rounds,
    };
  }

  // League standings map
  const tableMap = new Map();

  const ensureTeam = (team) => {
    if (!team || !team._id) return null;
    const key = team._id.toString();
    if (!tableMap.has(key)) {
      tableMap.set(key, {
        team: {
          _id: team._id,
          name: team.name,
          shortName: team.shortName || '',
          logo: team.logo || '',
          primaryColor: team.primaryColor || '#16A34A',
        },
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
      });
    }
    return tableMap.get(key);
  };

  for (const team of tournament.participatingTeams || []) {
    ensureTeam(team);
  }

  for (const match of completedMatches) {
    const home = ensureTeam(match.homeTeam);
    const away = ensureTeam(match.awayTeam);
    if (!home || !away) continue;

    home.played += 1;
    away.played += 1;
    home.goalsFor += match.homeScore;
    home.goalsAgainst += match.awayScore;
    away.goalsFor += match.awayScore;
    away.goalsAgainst += match.homeScore;

    if (match.homeScore > match.awayScore) {
      home.won += 1;
      home.points += 3;
      home.form.push('W');
      away.lost += 1;
      away.form.push('L');
    } else if (match.homeScore < match.awayScore) {
      away.won += 1;
      away.points += 3;
      away.form.push('W');
      home.lost += 1;
      home.form.push('L');
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
      home.form.push('D');
      away.form.push('D');
    }
  }

  const standings = Array.from(tableMap.values())
    .map((row) => ({
      ...row,
      goalDifference: row.goalsFor - row.goalsAgainst,
      form: row.form.slice(-5),
    }))
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      return a.team.name.localeCompare(b.team.name);
    })
    .map((row, index) => ({
      position: index + 1,
      ...row,
    }));

  return {
    tournament: {
      _id: tournament._id,
      name: tournament.name,
      format: tournament.format,
      status: tournament.status,
      season: tournament.season,
      location: tournament.location,
      startDate: tournament.startDate,
      endDate: tournament.endDate,
    },
    type: 'league',
    totalMatches: matches.length,
    completedMatches: completedMatches.length,
    standings,
    rounds: [],
  };
}
