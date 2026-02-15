'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminGet, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-primary-100 text-primary-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};
const PAY_COLORS: Record<string, string> = {
  unpaid: 'bg-red-100 text-red-700',
  partial: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  refunded: 'bg-gray-100 text-gray-600',
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [payFilter, setPayFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => { load(); }, [statusFilter, payFilter]);
  useEffect(() => { loadStats(); }, []);

  async function load() {
    setLoading(true);
    try {
      let params = '?';
      if (statusFilter) params += `status=${statusFilter}&`;
      if (payFilter) params += `payment_status=${payFilter}&`;
      const res = await adminGet<{ data: any[]; count: number }>(`/bookings${params}`);
      setBookings(res.data); setCount(res.count);
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setLoading(false); }
  }

  async function loadStats() {
    try { setStats(await adminGet('/bookings/stats')); } catch {}
  }

  async function handleCancel(id: string) {
    try {
      await adminDelete(`/bookings/${id}`);
      setToast({ message: 'Booking cancelled', type: 'success' });
      setConfirmId(null); load(); loadStats();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  function fmt(n: number | undefined) {
    if (n === undefined || n === null) return '-';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {confirmId && (
        <ConfirmDialog title="Cancel Booking" message="Are you sure you want to cancel this booking?"
          onConfirm={() => handleCancel(confirmId)} onCancel={() => setConfirmId(null)} />
      )}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bookings ({count})</h2>
        <Link href="/admin/bookings/new" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition">+ New Booking</Link>
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'bg-gray-100' },
            { label: 'Confirmed', value: stats.confirmed, color: 'bg-primary-50' },
            { label: 'Revenue', value: fmt(stats.revenue_total), color: 'bg-green-50' },
            { label: 'Cost', value: fmt(stats.cost_total), color: 'bg-orange-50' },
            { label: 'Profit', value: fmt(stats.profit_total), color: 'bg-emerald-50' },
            { label: 'Collected', value: fmt(stats.payments_received), color: 'bg-teal-50' },
          ].map(c => (
            <div key={c.label} className={`rounded-xl ${c.color} p-3`}>
              <p className="text-xs text-gray-500">{c.label}</p>
              <p className="text-lg font-bold text-gray-800">{c.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500">
          <option value="">All Statuses</option>
          {['pending', 'confirmed', 'completed', 'cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={payFilter} onChange={e => setPayFilter(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500">
          <option value="">All Payment</option>
          {['unpaid', 'partial', 'paid', 'refunded'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Tour</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Dates</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Guests</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Partners</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Payment</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{b.tours?.name || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <div>{b.profiles?.full_name || b.profiles?.email || '-'}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {b.start_date ? new Date(b.start_date).toLocaleDateString() : '-'}
                    {b.end_date ? ` - ${new Date(b.end_date).toLocaleDateString()}` : ''}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{b.adults}A {b.children ? `+ ${b.children}C` : ''}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">{fmt(b.customer_total)}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col gap-1">
                      {(b.hotel_count > 0) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700" title={b.hotel_names?.join(', ')}>
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3H21m-3.75 3H21" />
                          </svg>
                          {b.hotel_count} Hotel{b.hotel_count > 1 ? 's' : ''}
                        </span>
                      )}
                      {(b.transport_count > 0) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700" title={b.transport_names?.join(', ')}>
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                          </svg>
                          {b.transport_count} Transport
                        </span>
                      )}
                      {!b.hotel_count && !b.transport_count && (
                        <span className="text-xs text-gray-400">None</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100'}`}>{b.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${PAY_COLORS[b.payment_status] || 'bg-gray-100'}`}>{b.payment_status}</span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <Link href={`/admin/bookings/${b.id}`} className="text-primary-600 hover:text-primary-800 text-sm font-medium">View</Link>
                    {b.status !== 'cancelled' && (
                      <button onClick={() => setConfirmId(b.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">No bookings found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
