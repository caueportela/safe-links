const prisma = require('../../db/prisma');
const config = require('../../config/env');
const { runEngine } = require('../../engine');

async function analyzeAndSave(urlString) {
  const cacheTtlMs = config.CACHE_TTL_HOURS * 60 * 60 * 1000;
  const cacheThreshold = new Date(Date.now() - cacheTtlMs);

  const cached = await prisma.analysis.findFirst({
    where: {
      url: urlString,
      createdAt: {
        gte: cacheThreshold,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (cached) {
    return {
      url: cached.url,
      score: cached.score,
      riskLevel: cached.riskLevel,
      signals: cached.indicators,
      createdAt: cached.createdAt,
      cached: true
    };
  }

  const engineResult = await runEngine(urlString);

  const saved = await prisma.analysis.create({
    data: {
      url: engineResult.url,
      score: engineResult.score,
      riskLevel: engineResult.riskLevel,
      indicators: engineResult.signals,
    },
  });

  return {
    url: saved.url,
    score: saved.score,
    riskLevel: saved.riskLevel,
    signals: saved.indicators,
    createdAt: saved.createdAt,
    cached: false
  };
}

module.exports = { analyzeAndSave };
