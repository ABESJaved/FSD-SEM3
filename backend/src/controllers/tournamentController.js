import mongoose from 'mongoose';
import { Tournament } from '../models/Tournament.js';
import { Team } from '../models/Team.js';
import { Match } from '../models/Match.js';
import { calculateTournamentStandings } from '../services/standingsService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getTournaments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20);
  const filter = {};

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { location: regex }, { season: regex }];
  }
  if (req.query.status && ['Upcoming', 'Ongoing', 'Completed'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.format && ['League', 'Knockout'].includes(req.query.format)) {
    filter.format = req.query.format;
  }

  const [tournaments, total] = await Promise.all([
    Tournament.find(filter)
      .populate('participatingTeams', 'name shortName logo primaryColor')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Tournament.countDocuments(filter),
  ]);

  // Enrich with match counts
  const enriched = await Promise.all(
    tournaments.map(async (t) => {
      const [matchCount, completedCount] = await Promise.all([
        Match.countDocuments({ tournament: t._id }),
        Match.countDocuments({ tournament: t._id, status: 'Completed' }),
      ]);
      return {
        ...t,
        matchCount,
        completedCount,
      };
    })
  );

  res.status(200).json({
    success: true,
    data: enriched,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

export const getTournamentById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid tournament ID');
  }

  const tournament = await Tournament.findById(id)
    .populate('participatingTeams', 'name shortName logo primaryColor coach location stadium')
    .lean();

  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  const [matches, standingsData] = await Promise.all([
    Match.find({ tournament: id })
      .populate('homeTeam', 'name shortName logo primaryColor')
      .populate('awayTeam', 'name shortName logo primaryColor')
      .sort({ date: 1, bracketOrder: 1 })
      .lean(),
    calculateTournamentStandings(id),
  ]);

  res.status(200).json({
    success: true,
    data: {
      ...tournament,
      matches,
      standingsData,
    },
  });
});

export const createTournament = asyncHandler(async (req, res) => {
  const payload = { ...req.body, createdBy: req.user._id };

  if (payload.participatingTeams?.length) {
    const uniqueIds = [...new Set(payload.participatingTeams)];
    if (uniqueIds.length !== payload.participatingTeams.length) {
      throw new ApiError(400, 'Duplicate teams cannot be registered in the same tournament.');
    }
    const existingTeams = await Team.countDocuments({ _id: { $in: uniqueIds } });
    if (existingTeams !== uniqueIds.length) {
      throw new ApiError(400, 'One or more selected teams do not exist.');
    }
    payload.participatingTeams = uniqueIds;
  }

  const tournament = await Tournament.create(payload);
  const populated = await Tournament.findById(tournament._id).populate(
    'participatingTeams',
    'name shortName logo primaryColor'
  );

  res.status(201).json({
    success: true,
    message: 'Tournament created successfully',
    data: populated,
  });
});

export const updateTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid tournament ID');
  }

  const tournament = await Tournament.findById(id);
  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  const updates = { ...req.body };

  if (updates.participatingTeams) {
    const uniqueIds = [...new Set(updates.participatingTeams)];
    if (uniqueIds.length !== updates.participatingTeams.length) {
      throw new ApiError(400, 'Duplicate teams cannot be registered in the same tournament.');
    }
    const existingTeams = await Team.countDocuments({ _id: { $in: uniqueIds } });
    if (existingTeams !== uniqueIds.length) {
      throw new ApiError(400, 'One or more selected teams do not exist.');
    }

    // Prevent removing teams that already have matches in this tournament
    const removedTeams = tournament.participatingTeams
      .map((t) => t.toString())
      .filter((teamId) => !uniqueIds.includes(teamId));

    if (removedTeams.length > 0) {
      const linkedMatches = await Match.countDocuments({
        tournament: id,
        $or: [{ homeTeam: { $in: removedTeams } }, { awayTeam: { $in: removedTeams } }],
      });
      if (linkedMatches > 0) {
        throw new ApiError(
          409,
          'Cannot remove a team that already has scheduled or completed matches in this tournament.'
        );
      }
    }
    updates.participatingTeams = uniqueIds;
  }

  Object.assign(tournament, updates);
  await tournament.save();

  const populated = await Tournament.findById(tournament._id).populate(
    'participatingTeams',
    'name shortName logo primaryColor'
  );

  res.status(200).json({
    success: true,
    message: 'Tournament updated successfully',
    data: populated,
  });
});

export const deleteTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid tournament ID');
  }

  const tournament = await Tournament.findById(id);
  if (!tournament) {
    throw new ApiError(404, 'Tournament not found');
  }

  const force = req.query.force === 'true';
  const matchCount = await Match.countDocuments({ tournament: id });

  if (matchCount > 0 && !force) {
    throw new ApiError(
      409,
      `This tournament has ${matchCount} associated match(es). Confirm forced deletion to remove the tournament and its matches.`
    );
  }

  if (matchCount > 0 && force) {
    await Match.deleteMany({ tournament: id });
  }

  await tournament.deleteOne();

  res.status(200).json({
    success: true,
    message: matchCount > 0
      ? `Tournament and ${matchCount} associated match(es) deleted successfully`
      : 'Tournament deleted successfully',
  });
});

export const getTournamentStandings = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid tournament ID');
  }

  const data = await calculateTournamentStandings(id);
  res.status(200).json({
    success: true,
    data,
  });
});
