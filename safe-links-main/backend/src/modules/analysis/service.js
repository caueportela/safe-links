import { prisma } from '../../db/prisma.js';
import { runEngine } from '../../engine/index.js';

export async function analyzeAndSave(urlString) {
  // 1. Define o limite de 24 horas atrás para verificar o cache
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // 2. Busca no banco se já existe uma análise recente para essa mesma URL
  const cached = await prisma.analysis.findFirst({
    where: {
      url: urlString,
      createdAt: {
        gte: twentyFourHoursAgo,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Se encontrou no cache, retorna os dados mapeando 'indicators' para 'signals'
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

  // 3. Se não está no cache, roda o motor (heurísticas locais + VirusTotal)
  const engineResult = await runEngine(urlString);

  // 4. Salva no banco usando os campos exatos do seu Prisma Schema
  const saved = await prisma.analysis.create({
    data: {
      url: engineResult.url,
      score: engineResult.score,
      riskLevel: engineResult.riskLevel,
      indicators: engineResult.signals, // Salva no campo Json 'indicators'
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