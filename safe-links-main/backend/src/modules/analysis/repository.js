import { prisma } from '../../db/prisma.js';

export async function getAnalysesPaginated(page = 1, limit = 10) {
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.analysis.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.analysis.count()
  ]);

  return {
    items,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
}