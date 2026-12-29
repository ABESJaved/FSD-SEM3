import { Router } from 'express';
import { getOverview, getScorers } from '../controllers/statsController.js';

const router = Router();

router.get('/overview', getOverview);
router.get('/top-scorers', getScorers);

export default router;
