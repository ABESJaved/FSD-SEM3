import mongoose from 'mongoose';
import { Match } from '../models/Match.js';
import { Tournament } from '../models/Tournament.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const getMatches = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 30, 100);
  const filter = {};

  if (req.query.tournament && mongoose.isValidObjectId(req.query.tournament)) {
    filter.tournament = req.query.tournament;
  }
  if (req.query.team && mongoose.isValidObjectId(req.query.team)) {
    filter.$or = [{ homeTeam: req.query.team }, { awayTeam: req.query.team }];
  }
  if (
    req.query.status &&
    ['Scheduled', 'Completed', 'Postponed', 'Cancelled'].includes(req.query.status)
  ) {
    filter.status = req.query.status;
  }
  if (req.query.date) {
    const start = new Date(`${req.query.date}T00:00:00.000Z`);
    const end = new Date(`${req.query.date}T23:59:59.999Z`);
    if (!Number.isNaN(start.getTime())) {
      filter.date = { $gte: start, $lte: end };
    }
  }

  let sort = { date: 1 };
  if (req.query.sort === 'desc' || req.query.status === 'Completed') {
    sort = { date: -1 };
  }
  if (req.query.sort === 'asc') {
    sort = { date: 1 };
  }

  const [matches, total] = await Promise.all([
    Match.find(filter)
      .populate('tournament', 'name format status season')
      .populate('homeTeam', 'name shortName logo primaryColor')
      .populate('awayTeam', 'name shortName logo primaryColor')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Match.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: matches,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

export const getMatchById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid match ID');
  }

  const match = await Match.findById(id)
    .populate('tournament', 'name format status season location')
    .populate('homeTeam', 'name shortName logo primaryColor coach stadium')
    .populate('awayTeam', 'name shortName logo primaryColor coach stadium')
    .lean();

  if (!match) {
    throw new ApiError(404, 'Match not found');
  }

  res.status(200).json({
    success: true,
    data: match,
  });
});

async function assertValidMatchTeams({ tournamentId, homeTeamId, awayTeamId, round, date, excludeId = null }) {
  if (homeTeamId === awayTeamId) {
    throw new ApiError(400, 'A team cannot play against itself.');
  }

  const [tournament, homeTeam, awayTeam] = await Promise.all([
    Tournament.findById(tournamentId),
    Team.findById(homeTeamId),
    Team.findById(awayTeamId),
  ]);

  if (!tournament) throw new ApiError(404, 'Tournament not found.');
  if (!homeTeam) throw new ApiError(404, 'Home team not found.');
  if (!awayTeam) throw new ApiError(404, 'Away team not found.');

  // Automatically verify teams are part of the tournament if tournament has teams registered
  const registered = tournament.participatingTeams.map((t) => t.toString());
  if (registered.length > 0) {
    if (!registered.includes(homeTeamId)) {
      throw new ApiError(400, `${homeTeam.name} is not registered in ${tournament.name}.`);
    }
    if (!registered.includes(awayTeamId)) {
      throw new ApiError(400, `${awayTeam.name} is not registered in ${tournament.name}.`);
    }
  }

  // Prevent exact duplicate fixture in the same tournament + same round or same day
  const matchDate = new Date(date);
  const dayStart = new Date(matchDate);
  dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(matchDate);
  dayEnd.setUTCHours(23, 59, 59, 999);

  const dupFilter = {
    tournament: tournamentId,
    $or: [
      { homeTeam: homeTeamId, awayTeam: awayTeamId },
      { homeTeam: awayTeamId, awayTeam: homeTeamId },
    ],
    date: { $gte: dayStart, $lte: dayEnd },
  };
  if (round) {
    // Either same day OR exact same pairing+round
    delete dupFilter.date;
    dupFilter.$and = [
      {
        $or: [
          { round },
          { date: { $gte: dayStart, $lte: dayEnd } },
        ],
      },
    ];
  }
  if (excludeId) {
    dupFilter._id = { $ne: excludeId };
  }

  const duplicate = await Match.findOne(dupFilter);
  if (duplicate) {
    throw new ApiError(
      409,
      `A fixture between ${homeTeam.name} and ${awayTeam.name} is already scheduled in this round/date.`
    );
  }
}

export const createMatch = asyncHandler(async (req, res) => {
  const { tournament, homeTeam, awayTeam, date, round, status, homeScore, awayScore } = req.body;

  await assertValidMatchTeams({
    tournamentId: tournament,
    homeTeamId: homeTeam,
    awayTeamId: awayTeam,
    round,
    date,
  });

  if (status === 'Completed' && (homeScore === null || homeScore === undefined || awayScore === null || awayScore === undefined)) {
    throw new ApiError(400, 'Both home and away scores are required when marking a match Completed.');
  }

  const match = await Match.create({
    ...req.body,
    homeScore: status === 'Completed' ? homeScore : null,
    awayScore: status === 'Completed' ? awayScore : null,
  });

  const populated = await Match.findById(match._id)
    .populate('tournament', 'name format status season')
    .populate('homeTeam', 'name shortName logo primaryColor')
    .populate('awayTeam', 'name shortName logo primaryColor');

  res.status(201).json({
    success: true,
    message: 'Match scheduled successfully',
    data: populated,
  });
});

export const updateMatch = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid match ID');
  }

  const existing = await Match.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Match not found');
  }

  const tournamentId = req.body.tournament || existing.tournament.toString();
  const homeTeamId = req.body.homeTeam || existing.homeTeam.toString();
  const awayTeamId = req.body.awayTeam || existing.awayTeam.toString();
  const round = req.body.round !== undefined ? req.body.round : existing.round;
  const date = req.body.date !== undefined ? req.body.date : existing.date;

  if (
    req.body.tournament ||
    req.body.homeTeam ||
    req.body.awayTeam ||
    req.body.date ||
    req.body.round
  ) {
    await assertValidMatchTeams({
      tournamentId,
      homeTeamId,
      awayTeamId,
      round,
      date,
      excludeId: id,
    });
  }

  const nextStatus = req.body.status ?? existing.status;
  const nextHomeScore = req.body.homeScore !== undefined ? req.body.homeScore : existing.homeScore;
  const nextAwayScore = req.body.awayScore !== undefined ? req.body.awayScore : existing.awayScore;

  if (nextStatus === 'Completed' && (nextHomeScore === null || nextHomeScore === undefined || nextAwayScore === null || nextAwayScore === undefined)) {
    throw new ApiError(400, 'Both home and away scores are required for a completed match.');
  }

  Object.assign(existing, req.body);
  if (nextStatus !== 'Completed' && req.body.status && req.body.homeScore === undefined) {
    existing.homeScore = null;
    existing.awayScore = null;
  }

  await existing.save();

  const populated = await Match.findById(existing._id)
    .populate('tournament', 'name format status season')
    .populate('homeTeam', 'name shortName logo primaryColor')
    .populate('awayTeam', 'name shortName logo primaryColor');

  res.status(200).json({
    success: true,
    message: 'Match updated successfully. Standings are recalculated automatically.',
    data: populated,
  });
});

export const deleteMatch = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid match ID');
  }

  const match = await Match.findByIdAndDelete(id);
  if (!match) {
    throw new ApiError(404, 'Match not found');
  }

  res.status(200).json({
    success: true,
    message: 'Match deleted successfully',
  });
});
