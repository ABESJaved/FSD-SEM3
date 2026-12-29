import { Router } from 'express';
import { z } from 'zod';
import { getUsers, updateUser, deleteUser } from '../controllers/userController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const updateUserSchema = z.object({
  role: z.enum(['ADMIN', 'VISITOR']).optional(),
  isActive: z.boolean().optional(),
  name: z.string().trim().min(2).max(80).optional(),
});

router.use(authenticate, requireAdmin);
router.get('/', getUsers);
router.put('/:id', validateBody(updateUserSchema), updateUser);
router.delete('/:id', deleteUser);

export default router;
