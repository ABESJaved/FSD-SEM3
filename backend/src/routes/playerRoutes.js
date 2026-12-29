import { Router } from 'express';
import { z } from 'zod';
import {
  getPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer,
} from '../controllers/playerController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const playerStatsSchema = z.object({
  appearances: z.coerce.number().int().min(0).max(1000).optional().default(0),
  goals: z.coerce.number().int().min(0).max(1000).optional().default(0),
  assists: z.coerce.number().int().min(0).max(1000).optional().default(0),
  yellowCards: z.coerce.number().int().min(0).max(500).optional().default(0),
  redCards: z.coerce.number().int().min(0).max(100).optional().default(0),
});

const createPlayerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  photo: z.string().trim().optional().default(''),
  jerseyNumber: z.coerce.number().int().min(1).max(99),
  position: z.enum(['Goalkeeper', 'Defender', 'Midfielder', 'Forward']),
  nationality: z.string().trim().min(2).max(60),
  age: z.union([z.coerce.number().int().min(14).max(55), z.null()]).optional(),
  dateOfBirth: z.union([z.string(), z.null()]).optional(),
  team: objectIdString,
  statistics: playerStatsSchema.optional().default({}),
});

const updatePlayerSchema = createPlayerSchema.partial();

router.get('/', getPlayers);
router.get('/:id', getPlayerById);

router.post('/', authenticate, requireAdmin, validateBody(createPlayerSchema), createPlayer);
router.put('/:id', authenticate, requireAdmin, validateBody(updatePlayerSchema), updatePlayer);
router.delete('/:id', authenticate, requireAdmin, deletePlayer);

export default router;
