'use client';

import { useEffect, useState } from 'react';
import { adminGet } from '@/lib/adminApi';

interface SearchEntry {
  id: string;
  search_query: string | null;
  destination: string | null;
  travel_date: string | null;
  guests: number | null;
  min_price: number | null;
  max_price: number | null;
  results_count: number | null;
  source: string | null;
  created_at: string;
  visitor_uuid: string | null;
}

interface Analytics {
  total_searches: number;
  recent: SearchEntry[];
  top_destinations: { name: string; count: number }[];
  top_queries: { query: string; count: number }[];
}

export default function SearchAnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [days]);

  async function loadData() {
    setLoading(true);
    try {
      const res = await adminGet<Analytics>(`/search-analytics?days=${days}`);
      setData(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  function fmtPrice(n: number | null) {
    if (!n) return '-';
    return `₹${Number(n).toLocaleString('en-IN')}`;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Search Analytics</h2>
          <p className="text-sm text-gray-500 mt-1">Track what visitors are searching for — useful for leads and ad targeting</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
          <option value={365}>Last year</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading analytics...</div>
      ) : !data ? (
        <div className="text-center py-12 text-gray-400">No data available</div>
      ) : (
        <>
          {/* Summary stat */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-5">
              <p className="text-xs text-gray-500 mb-1">Total Searches</p>
              <p className="text-3xl font-bold text-indigo-700">{data.total_searches}</p>
              <p className="text-xs text-gray-400 mt-1">in last {days} days</p>
            </div>
            <div className="rounded-xl bg-white border border-gray-200 p-5">
              <p className="text-xs text-gray-500 mb-1">Top Searched Destination</p>
              <p className="text-xl font-bold text-gray-800">
                {data.top_destinations.length > 0 ? data.top_destinations[0].name : '-'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {data.top_destinations.length > 0 ? `${data.top_destinations[0].count} searches` : 'no data'}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-gray-200 p-5">
              <p className="text-xs text-gray-500 mb-1">Top Search Query</p>
              <p className="text-xl font-bold text-gray-800">
                {data.top_queries.length > 0 ? data.top_queries[0].query : '-'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {data.top_queries.length > 0 ? `${data.top_queries[0].count} times` : 'no data'}
              </p>
            </div>
          </div>

          {/* Two-column: Top destinations + Top queries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Top Destinations */}
            <div className="rounded-xl bg-white border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Top Searched Destinations</h3>
              {data.top_destinations.length === 0 ? (
                <p className="text-sm text-gray-400">No searches yet</p>
              ) : (
                <div className="space-y-2">
                  {data.top_destinations.map((d, i) => {
                    const maxCount = data.top_destinations[0]?.count || 1;
                    const pct = Math.round((d.count / maxCount) * 100);
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between text-sm mb-0.5">
                          <span className="text-gray-700 font-medium">{d.name}</span>
                          <span className="text-gray-400 text-xs">{d.count}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Top Queries */}
            <div className="rounded-xl bg-white border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Top Search Queries</h3>
              {data.top_queries.length === 0 ? (
                <p className="text-sm text-gray-400">No searches yet</p>
              ) : (
                <div className="space-y-2">
                  {data.top_queries.map((q, i) => {
                    const maxCount = data.top_queries[0]?.count || 1;
                    const pct = Math.round((q.count / maxCount) * 100);
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between text-sm mb-0.5">
                          <span className="text-gray-700 font-medium">&ldquo;{q.query}&rdquo;</span>
                          <span className="text-gray-400 text-xs">{q.count}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent searches table */}
          <div className="rounded-xl bg-white border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700">Recent Searches</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium text-gray-600">Query / Destination</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Travel Date</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Guests</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Price Range</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Source</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.recent.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-primary-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-gray-800 font-medium">
                            {s.search_query || s.destination || '-'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {s.travel_date ? new Date(s.travel_date).toLocaleDateString('en-IN') : '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{s.guests || '-'}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {s.min_price || s.max_price
                          ? `${fmtPrice(s.min_price)} – ${fmtPrice(s.max_price)}`
                          : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                          {s.source || 'homepage'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                        {new Date(s.created_at).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                  {data.recent.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-400">No searches recorded yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
