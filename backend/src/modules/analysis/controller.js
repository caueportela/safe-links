import * as analysisRepository from './repository.js';
import * as analysisService from './service.js';

export async function createAnalysis(req, res, next) {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ message: 'A URL é obrigatória.' });
    }

    const result = await analysisService.analyzeAndSave(url);
    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listAnalyses(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await analysisRepository.getAnalysesPaginated(page, limit);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}