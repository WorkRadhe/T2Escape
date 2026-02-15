'use client';

import { useEffect, useState } from 'react';
import { adminGet, adminPost, adminPut, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  // Form
  const [formName, setFormName] = useState('');
  const [formText, setFormText] = useState('');
  const [formRating, setFormRating] = useState(5);
  const [formAvatarUrl, setFormAvatarUrl] = useState('');
  const [formSliderImages, setFormSliderImages] = useState('');
  const [formSortOrder, setFormSortOrder] = useState(0);
  const [formActive, setFormActive] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const res = await adminGet<{ data: any[] }>('/testimonials');
      setTestimonials(res.data);
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setLoading(false); }
  }

  function openNew() {
    setEditItem(null); setFormName(''); setFormText(''); setFormRating(5); setFormAvatarUrl(''); setFormSliderImages(''); setFormSortOrder(0); setFormActive(true);
    setShowForm(true);
  }

  function openEdit(item: any) {
    setEditItem(item);
    setFormName(item.name); setFormText(item.text); setFormRating(item.rating);
    setFormAvatarUrl(item.avatar_url || '');
    setFormSliderImages(Array.isArray(item.slider_images) ? item.slider_images.join('\n') : '');
    setFormSortOrder(item.sort_order); setFormActive(item.is_active);
    setShowForm(true);
  }

  async function handleSave() {
    if (!formName || !formText) { setToast({ message: 'Name and text are required', type: 'error' }); return; }
    setSaving(true);
    try {
      const sliderImages = formSliderImages.trim().split(/\n/).map(s => s.trim()).filter(Boolean);
    const body = { name: formName, text: formText, rating: formRating, avatar_url: formAvatarUrl || null, slider_images: sliderImages, sort_order: formSortOrder, is_active: formActive };
      if (editItem) {
        await adminPut(`/testimonials/${editItem.id}`, body);
        setToast({ message: 'Testimonial updated', type: 'success' });
      } else {
        await adminPost('/testimonials', body);
        setToast({ message: 'Testimonial created', type: 'success' });
      }
      setShowForm(false); loadData();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await adminDelete(`/testimonials/${deleteId}`);
      setToast({ message: 'Testimonial deleted', type: 'success' });
      setDeleteId(null); loadData();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog open={!!deleteId} title="Delete Testimonial" message="This will permanently delete the testimonial." confirmLabel="Delete" destructive onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Testimonials ({testimonials.length})</h2>
        <button onClick={openNew} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">+ New Testimonial</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg mx-4">
            <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit' : 'New'} Testimonial</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Text *</label><textarea value={formText} onChange={(e) => setFormText(e.target.value)} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" /></div>
              <div className="flex gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Rating</label><select value={formRating} onChange={(e) => setFormRating(Number(e.target.value))} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">{[1,2,3,4,5].map(r=><option key={r} value={r}>{r} Star{r>1?'s':''}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label><input type="number" value={formSortOrder} onChange={(e) => setFormSortOrder(Number(e.target.value))} className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label><input type="text" value={formAvatarUrl} onChange={(e) => setFormAvatarUrl(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Slider images (one URL per line)</label><textarea value={formSliderImages} onChange={(e) => setFormSliderImages(e.target.value)} placeholder="/images/tabs/tour.png
/images/tabs/hotel.png
/images/tabs/ticket.png
/images/tabs/car.png" rows={4} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono" /></div>
              <label className="flex items-center gap-2"><input type="checkbox" checked={formActive} onChange={(e) => setFormActive(e.target.checked)} className="rounded border-gray-300 text-primary-600" /><span className="text-sm text-gray-700">Active</span></label>
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button onClick={() => setShowForm(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">{saving ? 'Saving...' : editItem ? 'Update' : 'Create'}</button>
            </div>
          </div>
        </div>
      )}

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-xl bg-white border border-gray-200 shadow-sm p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{t.name}</p>
                  <p className="text-yellow-500 text-sm">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</p>
                </div>
                <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${t.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{t.is_active ? 'Active' : 'Inactive'}</span>
              </div>
              <p className="mt-2 text-sm text-gray-600 line-clamp-3">{t.text}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(t)} className="rounded bg-primary-50 px-3 py-1 text-xs font-medium text-primary-600 hover:bg-primary-100">Edit</button>
                <button onClick={() => setDeleteId(t.id)} className="rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100">Delete</button>
              </div>
            </div>
          ))}
          {testimonials.length === 0 && <p className="text-gray-400 col-span-2 text-center py-8">No testimonials yet</p>}
        </div>
      )}
    </div>
  );
}
