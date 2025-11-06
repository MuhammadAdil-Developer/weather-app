import React from 'react';
import useSWR from 'swr';
import Layout from '../components/Layout';

type WeatherRow = {
  city: string;
  temperature: number;
  wind_speed: number;
  updated_at: string;
};

type WeatherResponse = {
  rows: WeatherRow[];
  lastSync: string | null;
};

const fetcher = (url: string): Promise<WeatherResponse> => 
  fetch(url).then((r) => r.json());

export default function WeatherPage() {
  const { data } = useSWR<WeatherResponse>('/api/weather', fetcher, {
    refreshInterval: 10000,
  });

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Weather Data
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Current weather conditions for monitored cities
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 font-medium text-gray-700">City</th>
                <th className="px-6 py-3 font-medium text-gray-700">Temperature</th>
                <th className="px-6 py-3 font-medium text-gray-700">Wind Speed</th>
                <th className="px-6 py-3 font-medium text-gray-700">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {!data?.rows || data.rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No weather data available yet
                  </td>
                </tr>
              ) : (
                data.rows.map((r: WeatherRow) => (
                  <tr key={r.city} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {r.city}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {r.temperature.toFixed(1)} °C
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {r.wind_speed.toFixed(1)} m/s
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(r.updated_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data?.lastSync && (
        <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          Last sync at{' '}
          <span className="font-medium text-gray-900">
            {new Date(data.lastSync).toLocaleString()}
          </span>
        </div>
      )}
    </Layout>
  );
}