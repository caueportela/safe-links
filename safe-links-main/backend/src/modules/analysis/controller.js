import * as analysisRepository from './analysis.repository.js';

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