'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminGet, adminPut } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';

const STATUS_OPTIONS = ['new', 'contacted', 'qualified', 'converted'];
const STATUS_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  qualified: 'bg-purple-100 text-purple-700',
  converted: 'bg-green-100 text-green-700',
};

export default function AdminLeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => { loadLeads(); loadStats(); }, [filter, search]);

  async function loadLeads() {
    setLoading(true);
    try {
      let params = '?';
      if (filter) params += `lead_status=${filter}&`;
      if (search) params += `search=${encodeURIComponent(search)}&`;
      const res = await adminGet<{ data: any[]; count: number }>(`/leads${params}`);
      setLeads(res.data); setCount(res.count);
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setLoading(false); }
  }

  async function loadStats() {
    try {
      const s = await adminGet<Record<string, number>>('/leads/stats');
      setStats(s);
    } catch {}
  }

  async function updateStatus(id: string, newStatus: string) {
    try {
      await adminPut(`/leads/${id}`, { lead_status: newStatus });
      setToast({ message: `Status updated to ${newStatus}`, type: 'success' });
      loadLeads(); loadStats();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold text-gray-800 mb-6">Leads ({count})</h2>

      {/* Stats badges */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <button onClick={() => setFilter('')} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${!filter ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          All ({stats.total || 0})
        </button>
        {STATUS_OPTIONS.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${filter === s ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s.charAt(0).toUpperCase() + s.slice(1)} ({stats[s] || 0})
          </button>
        ))}
      </div>

      <div className="mb-4">
        <input type="text" placeholder="Search by name, email or phone..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full max-w-sm rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
      </div>

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Destination</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Travel Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Guests</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Source</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Score</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{lead.full_name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <div>{lead.email}</div>
                    <div className="text-xs text-gray-400">{lead.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{lead.desired_location || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{lead.date_of_journey || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{lead.adults}A{lead.children_above_12 || lead.children_5_to_12 ? ` + ${(lead.children_above_12 || 0) + (lead.children_5_to_12 || 0)}C` : ''}</td>
                  <td className="px-4 py-3">
                    {lead.source_type === 'search' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        Search
                      </span>
                    ) : lead.source_type === 'tour_enquiry' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        Tour Enquiry
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        Enquiry
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">{lead.lead_score || 0}</td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.lead_status}
                      onChange={(e) => updateStatus(lead.id, e.target.value)}
                      className={`rounded-lg px-2 py-1 text-xs font-medium border-0 ${STATUS_COLORS[lead.lead_status] || 'bg-gray-100'}`}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(lead.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {lead.lead_status !== 'converted' && (
                      <button
                        onClick={() => router.push(`/admin/bookings/new?lead_id=${lead.id}`)}
                        className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700 transition"
                      >
                        Convert
                      </button>
                    )}
                    {lead.lead_status === 'converted' && (
                      <span className="text-xs text-green-600 font-medium">Converted</span>
                    )}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">No leads found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
