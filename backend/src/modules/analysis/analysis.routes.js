import { Router } from 'express';
import * as analysisController from './controller.js';

const router = Router();

router.post('/analyses', analysisController.createAnalysis);
router.get('/analyses', analysisController.listAnalyses);

export default router;