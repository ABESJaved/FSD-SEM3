import { Router } from 'express';
import { z } from 'zod';
import {
  getTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
  getTournamentStandings,
} from '../controllers/tournamentController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const createTournamentSchema = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1500).optional().default(''),
  logo: z.string().trim().optional().default(''),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  location: z.string().trim().min(2).max(120),
  season: z.string().trim().max(20).optional().default('2026/27'),
  format: z.enum(['League', 'Knockout']).default('League'),
  status: z.enum(['Upcoming', 'Ongoing', 'Completed']).default('Upcoming'),
  participatingTeams: z.array(objectIdString).optional().default([]),
});

const updateTournamentSchema = createTournamentSchema.partial();

router.get('/', getTournaments);
router.get('/:id', getTournamentById);
router.get('/:id/standings', getTournamentStandings);

router.post('/', authenticate, requireAdmin, validateBody(createTournamentSchema), createTournament);
router.put('/:id', authenticate, requireAdmin, validateBody(updateTournamentSchema), updateTournament);
router.delete('/:id', authenticate, requireAdmin, deleteTournament);

export default router;
