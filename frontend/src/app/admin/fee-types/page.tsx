'use client';

import { useEffect, useState } from 'react';
import { adminGet, adminPut, adminPost, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';

interface FeeType {
  id: string;
  name: string;
  description: string | null;
  fee_kind: string;
  value: number;
  applicable_to: string[];
  sort_order: number;
  is_active: boolean;
}

const PRODUCT_TYPES = ['package', 'hotel', 'ticket', 'car'];

export default function AdminFeeTypesPage() {
  const [list, setList] = useState<FeeType[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<FeeType>>({
    name: '',
    description: '',
    fee_kind: 'percent',
    value: 0,
    applicable_to: ['package', 'hotel', 'ticket', 'car'],
    sort_order: 0,
    is_active: true,
  });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await adminGet<{ data: FeeType[] }>('/fee-types');
      setList(res.data || []);
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function saveEdit() {
    if (!editingId) return;
    try {
      await adminPut(`/fee-types/${editingId}`, {
        name: form.name,
        description: form.description || null,
        fee_kind: form.fee_kind,
        value: form.value,
        applicable_to: form.applicable_to,
        sort_order: form.sort_order ?? 0,
        is_active: form.is_active ?? true,
      });
      setToast({ message: 'Fee type updated', type: 'success' });
      setEditingId(null);
      load();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  async function createNew() {
    if (!form.name || form.fee_kind === undefined || form.value === undefined) {
      setToast({ message: 'Name, kind and value are required', type: 'error' });
      return;
    }
    try {
      await adminPost('/fee-types', {
        name: form.name,
        description: form.description || null,
        fee_kind: form.fee_kind,
        value: form.value,
        applicable_to: form.applicable_to ?? ['package', 'hotel', 'ticket', 'car'],
        sort_order: form.sort_order ?? 0,
        is_active: form.is_active ?? true,
      });
      setToast({ message: 'Fee type created', type: 'success' });
      setShowAdd(false);
      setForm({ name: '', description: '', fee_kind: 'percent', value: 0, applicable_to: PRODUCT_TYPES, sort_order: list.length, is_active: true });
      load();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this fee type? It will no longer apply to pricing.')) return;
    try {
      await adminDelete(`/fee-types/${id}`);
      setToast({ message: 'Fee type deleted', type: 'success' });
      load();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  function toggleApplicable(prod: string) {
    const current = form.applicable_to || [];
    const next = current.includes(prod) ? current.filter((p) => p !== prod) : [...current, prod];
    setForm({ ...form, applicable_to: next });
  }

  const inputCls = 'rounded-lg border border-gray-300 px-3 py-1.5 text-sm w-full';
  const labelCls = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Fee types</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          Add fee type
        </button>
      </div>

      <p className="text-gray-600 text-sm mb-4">
        These fees (e.g. GST, Service Fee) apply to package, hotel, ticket and car pricing. Used in the tabulated price table on the site.
      </p>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kind</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applies to</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Active</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {editingId === row.id ? (
                    <>
                      <td colSpan={6} className="px-4 py-4 bg-primary-50/50">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className={labelCls}>Name</label>
                            <input
                              value={form.name ?? ''}
                              onChange={(e) => setForm({ ...form, name: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Kind</label>
                            <select
                              value={form.fee_kind ?? 'percent'}
                              onChange={(e) => setForm({ ...form, fee_kind: e.target.value })}
                              className={inputCls}
                            >
                              <option value="percent">Percent</option>
                              <option value="fixed">Fixed amount</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>Value</label>
                            <input
                              type="number"
                              step="0.01"
                              value={form.value ?? 0}
                              onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })}
                              className={inputCls}
                            />
                          </div>
                          <div className="md:col-span-3">
                            <label className={labelCls}>Applies to</label>
                            <div className="flex gap-4">
                              {PRODUCT_TYPES.map((p) => (
                                <label key={p} className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={(form.applicable_to || []).includes(p)}
                                    onChange={() => toggleApplicable(p)}
                                  />
                                  <span className="text-sm capitalize">{p}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <div className="md:col-span-3 flex gap-2">
                            <button onClick={saveEdit} className="rounded-lg bg-primary-600 px-3 py-1.5 text-sm text-white hover:bg-primary-700">Save</button>
                            <button onClick={() => setEditingId(null)} className="rounded-lg bg-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-300">Cancel</button>
                          </div>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{row.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{row.fee_kind}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{row.fee_kind === 'percent' ? `${row.value}%` : `₹${row.value}`}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{(row.applicable_to || []).join(', ') || '–'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 text-xs rounded ${row.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                          {row.is_active ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => { setEditingId(row.id); setForm(row); }} className="text-primary-600 hover:underline text-sm mr-2">Edit</button>
                        <button onClick={() => remove(row.id)} className="text-red-600 hover:underline text-sm">Delete</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Add fee type</h3>
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Name *</label>
                <input value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="e.g. GST" />
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <input value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="Optional" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Kind</label>
                  <select value={form.fee_kind ?? 'percent'} onChange={(e) => setForm({ ...form, fee_kind: e.target.value })} className={inputCls}>
                    <option value="percent">Percent</option>
                    <option value="fixed">Fixed amount</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Value *</label>
                  <input type="number" step="0.01" value={form.value ?? 0} onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Applies to</label>
                <div className="flex flex-wrap gap-4">
                  {PRODUCT_TYPES.map((p) => (
                    <label key={p} className="flex items-center gap-2">
                      <input type="checkbox" checked={(form.applicable_to || []).includes(p)} onChange={() => toggleApplicable(p)} />
                      <span className="text-sm capitalize">{p}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={createNew} className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700">Create</button>
                <button onClick={() => setShowAdd(false)} className="rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
