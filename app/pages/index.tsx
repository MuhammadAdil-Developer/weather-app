import { useEffect, useState } from 'react';
import Layout from '../components/Layout';

type JobItem = {
  id: string;
  status: 'queued' | 'completed' | 'failed';
  createdAt: string;
};

export default function Dashboard() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function fetchJobs() {
    const res = await fetch('/api/job');
    if (res.ok) {
      const data = await res.json();
      setJobs(data.jobs);
    }
  }

  async function enqueueNow() {
    setSubmitting(true);
    try {
      const res = await fetch('/api/job', { method: 'POST' });
      if (res.ok) await fetchJobs();
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    fetchJobs();
    const id = setInterval(fetchJobs, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">Monitor weather job queue and recent activity</p>
        </div>
        <button
          onClick={enqueueNow}
          disabled={submitting}
          className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : 'Fetch Weather Now'}
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Jobs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 font-medium text-gray-700">ID</th>
                <th className="px-6 py-3 font-medium text-gray-700">Status</th>
                <th className="px-6 py-3 font-medium text-gray-700">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    No jobs yet
                  </td>
                </tr>
              ) : (
                jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-gray-900">{j.id}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          j.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : j.status === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {j.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{new Date(j.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}


