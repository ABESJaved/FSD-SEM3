import mongoose from 'mongoose';
import { Team } from '../models/Team.js';
import { Player } from '../models/Player.js';
import { Match } from '../models/Match.js';
import { Tournament } from '../models/Tournament.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getTeams = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 24);
  const filter = {};

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { location: regex }, { coach: regex }];
  }

  const [teams, total] = await Promise.all([
    Team.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Team.countDocuments(filter),
  ]);

  // Attach squad count and match record
  const enriched = await Promise.all(
    teams.map(async (team) => {
      const [squadCount, matches] = await Promise.all([
        Player.countDocuments({ team: team._id }),
        Match.find({
          status: 'Completed',
          $or: [{ homeTeam: team._id }, { awayTeam: team._id }],
        })
          .select('homeTeam awayTeam homeScore awayScore')
          .lean(),
      ]);

      let won = 0;
      let drawn = 0;
      let lost = 0;
      let goalsFor = 0;
      let goalsAgainst = 0;

      for (const m of matches) {
        const isHome = m.homeTeam.toString() === team._id.toString();
        const gf = isHome ? m.homeScore : m.awayScore;
        const ga = isHome ? m.awayScore : m.homeScore;
        goalsFor += gf || 0;
        goalsAgainst += ga || 0;
        if (gf > ga) won += 1;
        else if (gf < ga) lost += 1;
        else drawn += 1;
      }

      return {
        ...team,
        squadCount,
        record: {
          played: matches.length,
          won,
          drawn,
          lost,
          goalsFor,
          goalsAgainst,
          goalDifference: goalsFor - goalsAgainst,
          points: won * 3 + drawn,
        },
      };
    })
  );

  res.status(200).json({
    success: true,
    data: enriched,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

export const getTeamById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid team ID');
  }

  const team = await Team.findById(id).lean();
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  const [players, matches, tournaments] = await Promise.all([
    Player.find({ team: id }).sort({ position: 1, jerseyNumber: 1 }).lean(),
    Match.find({ $or: [{ homeTeam: id }, { awayTeam: id }] })
      .populate('tournament', 'name format status season')
      .populate('homeTeam', 'name shortName logo primaryColor')
      .populate('awayTeam', 'name shortName logo primaryColor')
      .sort({ date: -1 })
      .lean(),
    Tournament.find({ participatingTeams: id }).select('name format status season startDate endDate').lean(),
  ]);

  let won = 0;
  let drawn = 0;
  let lost = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  const completed = matches.filter((m) => m.status === 'Completed');

  for (const m of completed) {
    const isHome = m.homeTeam?._id?.toString() === id;
    const gf = isHome ? m.homeScore : m.awayScore;
    const ga = isHome ? m.awayScore : m.homeScore;
    goalsFor += gf || 0;
    goalsAgainst += ga || 0;
    if (gf > ga) won += 1;
    else if (gf < ga) lost += 1;
    else drawn += 1;
  }

  res.status(200).json({
    success: true,
    data: {
      ...team,
      players,
      matches,
      tournaments,
      performance: {
        played: completed.length,
        won,
        drawn,
        lost,
        goalsFor,
        goalsAgainst,
        goalDifference: goalsFor - goalsAgainst,
        points: won * 3 + drawn,
        winRate: completed.length ? Math.round((won / completed.length) * 100) : 0,
      },
    },
  });
});

export const createTeam = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.shortName) {
    payload.shortName = payload.name
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();
    if (payload.shortName.length < 2) {
      payload.shortName = payload.name.slice(0, 3).toUpperCase();
    }
  }

  const team = await Team.create(payload);

  res.status(201).json({
    success: true,
    message: 'Team created successfully',
    data: team,
  });
});

export const updateTeam = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid team ID');
  }

  const team = await Team.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  res.status(200).json({
    success: true,
    message: 'Team updated successfully',
    data: team,
  });
});

export const deleteTeam = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid team ID');
  }

  const team = await Team.findById(id);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  const matchCount = await Match.countDocuments({
    $or: [{ homeTeam: id }, { awayTeam: id }],
  });

  if (matchCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete team because it is referenced in ${matchCount} match(es). Remove or update those matches first.`
    );
  }

  const playerCount = await Player.countDocuments({ team: id });
  if (playerCount > 0 && req.query.force !== 'true') {
    throw new ApiError(
      409,
      `This team has ${playerCount} player(s). Reassign them or confirm forced deletion.`
    );
  }

  if (playerCount > 0) {
    await Player.deleteMany({ team: id });
  }

  await Tournament.updateMany(
    { participatingTeams: id },
    { $pull: { participatingTeams: id } }
  );

  await team.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Team deleted successfully',
  });
});
