import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { PrismaClient } from '@prisma/client';

type City = { name: string; latitude: number; longitude: number };
type JobPayload = { cities: City[] };

const queueName = 'weather-jobs';

function getRedis() {
  return new IORedis({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT || 6379),
    maxRetriesPerRequest: null,
  });
}

const prisma = new PrismaClient();

async function fetchCityWeather(city: City) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed weather fetch for ${city.name}`);
  const data = await res.json() as any;
  const current = data.current_weather;
  return {
    city: city.name,
    temperature: Number(current.temperature),
    wind_speed: Number(current.windspeed),
    updated_at: new Date().toISOString(),
  };
}

async function upsertWeather(row: { city: string; temperature: number; wind_speed: number; updated_at: string }) {
  await prisma.weather.upsert({
    where: { city: row.city },
    create: {
      city: row.city,
      temperature: row.temperature,
      wind_speed: row.wind_speed,
      updated_at: new Date(),
    },
    update: {
      temperature: row.temperature,
      wind_speed: row.wind_speed,
      updated_at: new Date(),
    },
  });
}

async function processJob(job: Job<JobPayload>) {
  for (const city of job.data.cities) {
    const row = await fetchCityWeather(city);
    await upsertWeather(row);
  }
  return { ok: true };
}

const connection = getRedis();
new Worker<JobPayload>(queueName, processJob, { connection });

process.on('SIGTERM', () => connection.quit());
process.on('SIGINT', () => connection.quit());


