const { Router } = require('express');
const analysisController = require('./controller');

const router = Router();

router.post('/analyses', analysisController.createAnalysis);
router.get('/analyses', analysisController.listAnalyses);

module.exports = router;
