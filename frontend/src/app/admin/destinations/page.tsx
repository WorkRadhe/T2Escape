'use client';

import { useEffect, useState } from 'react';
import { adminGet, adminPost, adminPut, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

interface Destination {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  location_type: string;
  code: string | null;
  is_active: boolean;
  sort_order: number;
  description: string | null;
  image_url: string | null;
}

const LOCATION_TYPES = ['country', 'state', 'city', 'region'];

export default function AdminDestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editItem, setEditItem] = useState<Destination | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formParentId, setFormParentId] = useState('');
  const [formType, setFormType] = useState('region');
  const [formCode, setFormCode] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSortOrder, setFormSortOrder] = useState(0);
  const [formActive, setFormActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const res = await adminGet<{ data: Destination[] }>('/destinations');
      setDestinations(res.data);
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  function openNew() {
    setEditItem(null);
    setFormName(''); setFormSlug(''); setFormParentId(''); setFormType('region');
    setFormCode(''); setFormDescription(''); setFormSortOrder(0); setFormActive(true);
    setShowForm(true);
  }

  function openEdit(dest: Destination) {
    setEditItem(dest);
    setFormName(dest.name); setFormSlug(dest.slug); setFormParentId(dest.parent_id || '');
    setFormType(dest.location_type); setFormCode(dest.code || '');
    setFormDescription(dest.description || ''); setFormSortOrder(dest.sort_order); setFormActive(dest.is_active);
    setShowForm(true);
  }

  async function handleSave() {
    if (!formName || !formSlug) { setToast({ message: 'Name and slug are required', type: 'error' }); return; }
    setSaving(true);
    try {
      const body = {
        name: formName, slug: formSlug, parent_id: formParentId || null,
        location_type: formType, code: formCode || null,
        description: formDescription || null, sort_order: formSortOrder, is_active: formActive,
      };
      if (editItem) {
        await adminPut(`/destinations/${editItem.id}`, body);
        setToast({ message: 'Destination updated', type: 'success' });
      } else {
        await adminPost('/destinations', body);
        setToast({ message: 'Destination created', type: 'success' });
      }
      setShowForm(false);
      loadData();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await adminDelete(`/destinations/${deleteId}`);
      setToast({ message: 'Destination deactivated', type: 'success' });
      setDeleteId(null);
      loadData();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  // Build tree
  function getChildren(parentId: string | null): Destination[] {
    return destinations.filter((d) => d.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order);
  }

  function renderTree(parentId: string | null, level: number): JSX.Element[] {
    return getChildren(parentId).map((dest) => (
      <div key={dest.id}>
        <div className={`flex items-center justify-between py-2 px-4 hover:bg-gray-50 border-b border-gray-100`} style={{ paddingLeft: `${level * 24 + 16}px` }}>
          <div className="flex items-center gap-3">
            <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
              dest.location_type === 'country' ? 'bg-blue-100 text-blue-700' :
              dest.location_type === 'state' ? 'bg-green-100 text-green-700' :
              dest.location_type === 'city' ? 'bg-purple-100 text-purple-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {dest.location_type}
            </span>
            <span className={`text-sm font-medium ${dest.is_active ? 'text-gray-900' : 'text-gray-400 line-through'}`}>
              {dest.name}
            </span>
            {dest.code && <span className="text-xs text-gray-400">({dest.code})</span>}
          </div>
          <div className="flex gap-2">
            <button onClick={() => openEdit(dest)} className="rounded bg-primary-50 px-3 py-1 text-xs font-medium text-primary-600 hover:bg-primary-100">Edit</button>
            <button onClick={() => setDeleteId(dest.id)} className="rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100">Deactivate</button>
          </div>
        </div>
        {renderTree(dest.id, level + 1)}
      </div>
    ));
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog open={!!deleteId} title="Deactivate Destination" message="This will hide the destination from the website." confirmLabel="Deactivate" destructive onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Destinations ({destinations.length})</h2>
        <button onClick={openNew} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">+ New Destination</button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit' : 'New'} Destination</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" value={formName} onChange={(e) => { setFormName(e.target.value); if (!editItem) setFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')); }} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
                <input type="text" value={formSlug} onChange={(e) => setFormSlug(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location Type</label>
                <select value={formType} onChange={(e) => setFormType(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                  {LOCATION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent</label>
                <select value={formParentId} onChange={(e) => setFormParentId(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                  <option value="">None (top-level)</option>
                  {destinations.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.location_type})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                <input type="text" value={formCode} onChange={(e) => setFormCode(e.target.value)} placeholder="e.g. IN, HP, DL" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={formDescription} onChange={(e) => setFormDescription(e.target.value)} rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                  <input type="number" value={formSortOrder} onChange={(e) => setFormSortOrder(Number(e.target.value))} className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                </div>
                <label className="flex items-center gap-2 mt-6">
                  <input type="checkbox" checked={formActive} onChange={(e) => setFormActive(e.target.checked)} className="rounded border-gray-300 text-primary-600" />
                  <span className="text-sm text-gray-700">Active</span>
                </label>
              </div>
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button onClick={() => setShowForm(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">
                {saving ? 'Saving...' : editItem ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tree view */}
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          {renderTree(null, 0)}
          {destinations.length === 0 && (
            <p className="p-6 text-center text-gray-400">No destinations yet</p>
          )}
        </div>
      )}
    </div>
  );
}
