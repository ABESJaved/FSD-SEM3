import { getOverviewStatistics, getTopScorers } from '../services/statsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getOverview = asyncHandler(async (_req, res) => {
  const data = await getOverviewStatistics();
  res.status(200).json({
    success: true,
    data,
  });
});

export const getScorers = asyncHandler(async (req, res) => {
  const scorers = await getTopScorers(req.query.limit, req.query.team);
  res.status(200).json({
    success: true,
    data: scorers,
  });
});
