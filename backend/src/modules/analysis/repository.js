const prisma = require('../../db/prisma');

async function getAnalysesPaginated(page = 1, limit = 10) {
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    prisma.analysis.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.analysis.count()
  ]);

  const items = rows.map((row) => ({
    id: row.id,
    url: row.url,
    score: row.score,
    riskLevel: row.riskLevel,
    signals: row.indicators,
    createdAt: row.createdAt
  }));

  return {
    items,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
}

module.exports = { getAnalysesPaginated };
