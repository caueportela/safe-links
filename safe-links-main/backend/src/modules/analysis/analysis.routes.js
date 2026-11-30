import { Router } from 'express';
import * as analysisController from './analysis.controller.js';

const router = Router();

// Rota de listagem com histórico paginado
router.get('/analyses', analysisController.listAnalyses);

// Outras rotas (ex: POST /analyses, GET /analyses/:id) virão aqui...

export default router;