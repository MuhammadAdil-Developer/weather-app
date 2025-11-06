import type { NextApiRequest, NextApiResponse } from 'next';
import { Queue, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';

type City = { name: string; latitude: number; longitude: number };
type JobPayload = { cities: City[] };

const cities: City[] = [
  { name: 'London', latitude: 51.5072, longitude: -0.1276 },
  { name: 'New York', latitude: 40.7128, longitude: -74.006 },
  { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
];

const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT || 6379),
  maxRetriesPerRequest: null,
});

const queueName = 'weather-jobs';
const weatherQueue = new Queue<JobPayload>(queueName, { connection });
const queueEvents = new QueueEvents(queueName, { connection });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const job = await weatherQueue.add('fetch-weather', { cities }, { removeOnComplete: 100, removeOnFail: 100 });
    return res.status(200).json({ ok: true, jobId: job.id });
  }

  if (req.method === 'GET') {
    const [waiting, active, completed, failed] = await Promise.all([
      weatherQueue.getWaiting(0, 20),
      weatherQueue.getActive(0, 20),
      weatherQueue.getCompleted(0, 20),
      weatherQueue.getFailed(0, 20),
    ]);

    const now = new Date().toISOString();
    const jobs = [
      ...waiting.map((j) => ({ id: String(j.id), status: 'queued' as const, createdAt: j.timestamp ? new Date(j.timestamp).toISOString() : now })),
      ...active.map((j) => ({ id: String(j.id), status: 'queued' as const, createdAt: j.timestamp ? new Date(j.timestamp).toISOString() : now })),
      ...completed.map((j) => ({ id: String(j.id), status: 'completed' as const, createdAt: j.timestamp ? new Date(j.timestamp).toISOString() : now })),
      ...failed.map((j) => ({ id: String(j.id), status: 'failed' as const, createdAt: j.timestamp ? new Date(j.timestamp).toISOString() : now })),
    ].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 20);

    return res.status(200).json({ jobs });
  }

  res.status(405).end();
}


