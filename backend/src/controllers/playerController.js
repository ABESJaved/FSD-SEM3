import mongoose from 'mongoose';
import { Player } from '../models/Player.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getPlayers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 24, 100);
  const filter = {};

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { nationality: regex }];
  }
  if (req.query.position && ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'].includes(req.query.position)) {
    filter.position = req.query.position;
  }
  if (req.query.team && mongoose.isValidObjectId(req.query.team)) {
    filter.team = req.query.team;
  }

  let sort = { 'statistics.goals': -1, name: 1 };
  if (req.query.sort === 'name') sort = { name: 1 };
  else if (req.query.sort === 'assists') sort = { 'statistics.assists': -1, name: 1 };
  else if (req.query.sort === 'appearances') sort = { 'statistics.appearances': -1, name: 1 };
  else if (req.query.sort === 'jersey') sort = { jerseyNumber: 1 };

  const [players, total] = await Promise.all([
    Player.find(filter)
      .populate('team', 'name shortName logo primaryColor')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Player.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: players,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

export const getPlayerById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid player ID');
  }

  const player = await Player.findById(id)
    .populate('team', 'name shortName logo primaryColor coach location stadium')
    .lean();

  if (!player) {
    throw new ApiError(404, 'Player not found');
  }

  res.status(200).json({
    success: true,
    data: player,
  });
});

export const createPlayer = asyncHandler(async (req, res) => {
  const { team: teamId } = req.body;
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Selected team does not exist.');
  }

  const player = await Player.create(req.body);
  await Team.findByIdAndUpdate(teamId, { $addToSet: { players: player._id } });

  const populated = await Player.findById(player._id).populate(
    'team',
    'name shortName logo primaryColor'
  );

  res.status(201).json({
    success: true,
    message: 'Player created successfully',
    data: populated,
  });
});

export const updatePlayer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid player ID');
  }

  const existing = await Player.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Player not found');
  }

  const oldTeamId = existing.team.toString();
  const newTeamId = req.body.team || oldTeamId;

  if (newTeamId !== oldTeamId) {
    const targetTeam = await Team.findById(newTeamId);
    if (!targetTeam) {
      throw new ApiError(404, 'Target team does not exist.');
    }
  }

  const updates = { ...req.body };
  if (updates.statistics) {
    updates.statistics = {
      ...(existing.statistics?.toObject?.() || existing.statistics || {}),
      ...updates.statistics,
    };
  }

  Object.assign(existing, updates);
  await existing.save();

  if (newTeamId !== oldTeamId) {
    await Promise.all([
      Team.findByIdAndUpdate(oldTeamId, { $pull: { players: existing._id } }),
      Team.findByIdAndUpdate(newTeamId, { $addToSet: { players: existing._id } }),
    ]);
  }

  const populated = await Player.findById(existing._id).populate(
    'team',
    'name shortName logo primaryColor'
  );

  res.status(200).json({
    success: true,
    message: 'Player updated successfully',
    data: populated,
  });
});

export const deletePlayer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid player ID');
  }

  const player = await Player.findByIdAndDelete(id);
  if (!player) {
    throw new ApiError(404, 'Player not found');
  }

  await Team.findByIdAndUpdate(player.team, { $pull: { players: player._id } });

  res.status(200).json({
    success: true,
    message: 'Player deleted successfully',
  });
});
