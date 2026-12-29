import { Router } from 'express';
import { z } from 'zod';
import {
  getMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch,
} from '../controllers/matchController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');
const nullableScore = z.union([z.coerce.number().int().min(0).max(99), z.null()]).optional();

const createMatchSchema = z.object({
  tournament: objectIdString,
  homeTeam: objectIdString,
  awayTeam: objectIdString,
  date: z.string().min(1, 'Match date is required'),
  venue: z.string().trim().min(2).max(120),
  round: z.string().trim().max(60).optional().default('Matchday 1'),
  bracketOrder: z.coerce.number().int().min(0).optional().default(0),
  status: z.enum(['Scheduled', 'Completed', 'Postponed', 'Cancelled']).default('Scheduled'),
  homeScore: nullableScore,
  awayScore: nullableScore,
  notes: z.string().trim().max(500).optional().default(''),
});

const updateMatchSchema = createMatchSchema.partial();

router.get('/', getMatches);
router.get('/:id', getMatchById);

router.post('/', authenticate, requireAdmin, validateBody(createMatchSchema), createMatch);
router.put('/:id', authenticate, requireAdmin, validateBody(updateMatchSchema), updateMatch);
router.delete('/:id', authenticate, requireAdmin, deleteMatch);

export default router;
