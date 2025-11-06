import { Queue } from 'bullmq';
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

const queue = new Queue<JobPayload>('weather-jobs', { connection });

async function enqueue() {
  await queue.add('fetch-weather', { cities }, { removeOnComplete: 100, removeOnFail: 100 });
}

enqueue();
setInterval(() => { void enqueue(); }, 60_000);

process.on('SIGTERM', () => connection.quit());
process.on('SIGINT', () => connection.quit());

