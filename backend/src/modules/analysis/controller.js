const analysisRepository = require('./repository');
const analysisService = require('./service');

async function createAnalysis(req, res, next) {
  try {
    const { url } = req.body || {};
    if (typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({ message: 'A URL é obrigatória.' });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(url.trim());
    } catch {
      return res.status(400).json({ message: 'Informe uma URL válida com http:// ou https://.' });
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
      return res.status(400).json({ message: 'Informe uma URL válida com http:// ou https://.' });
    }

    const result = await analysisService.analyzeAndSave(parsedUrl.href);
    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function listAnalyses(req, res, next) {
  try {
    const requestedPage = Number.parseInt(req.query.page, 10);
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 10;

    const result = await analysisRepository.getAnalysesPaginated(page, limit);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { createAnalysis, listAnalyses };
