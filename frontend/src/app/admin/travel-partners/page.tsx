'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminGet, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminTravelPartnersPage() {
  const [partners, setPartners] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => { load(); }, [search]);

  async function load() {
    setLoading(true);
    try {
      let params = '?';
      if (search) params += `search=${encodeURIComponent(search)}&`;
      const res = await adminGet<{ data: any[]; count: number }>(`/travel-partners${params}`);
      setPartners(res.data); setCount(res.count);
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setLoading(false); }
  }

  async function handleDeactivate(id: string) {
    try {
      await adminDelete(`/travel-partners/${id}`);
      setToast({ message: 'Partner deactivated', type: 'success' });
      setConfirmId(null);
      load();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {confirmId && (
        <ConfirmDialog
          title="Deactivate Partner"
          message="Are you sure you want to deactivate this travel partner?"
          onConfirm={() => handleDeactivate(confirmId)}
          onCancel={() => setConfirmId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Travel Partners ({count})</h2>
        <Link href="/admin/travel-partners/new" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition">+ Add Partner</Link>
      </div>

      <div className="mb-4">
        <input type="text" placeholder="Search partners..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full max-w-sm rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
      </div>

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">City</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Destination</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {partners.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.partner_type || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.city || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.destinations?.name || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <div>{p.contact_name || '-'}</div>
                    <div className="text-xs text-gray-400">{p.contact_phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                    {p.is_verified && <span className="ml-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700">Verified</span>}
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <Link href={`/admin/travel-partners/${p.id}/edit`} className="text-primary-600 hover:text-primary-800 text-sm font-medium">Edit</Link>
                    <button onClick={() => setConfirmId(p.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Deactivate</button>
                  </td>
                </tr>
              ))}
              {partners.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No travel partners found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
