import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
  const rows = await prisma.weather.findMany({
    select: { city: true, temperature: true, wind_speed: true, updated_at: true },
    orderBy: { city: 'asc' },
  });
  const lastRow = await prisma.weather.findFirst({ orderBy: { updated_at: 'desc' } });
  res.status(200).json({ rows, lastSync: lastRow?.updated_at ?? null });
}


