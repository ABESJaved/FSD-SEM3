import { Router } from 'express';
import { z } from 'zod';
import { getTeams, getTeamById, createTeam, updateTeam, deleteTeam } from '../controllers/teamController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const teamSchema = z.object({
  name: z.string().trim().min(2).max(80),
  shortName: z.string().trim().max(5).optional().default(''),
  logo: z.string().trim().optional().default(''),
  primaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color').optional().default('#16A34A'),
  coach: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(100),
  stadium: z.string().trim().max(100).optional().default(''),
  foundedYear: z.union([z.number().int().min(1850).max(2100), z.null()]).optional(),
  description: z.string().trim().max(1000).optional().default(''),
});

router.get('/', getTeams);
router.get('/:id', getTeamById);

router.post('/', authenticate, requireAdmin, validateBody(teamSchema), createTeam);
router.put('/:id', authenticate, requireAdmin, validateBody(teamSchema.partial()), updateTeam);
router.delete('/:id', authenticate, requireAdmin, deleteTeam);

export default router;
