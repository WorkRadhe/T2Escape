'use client';

import { useEffect, useState } from 'react';
import { adminGet, adminPut, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => { loadReviews(); }, [filter]);

  async function loadReviews() {
    setLoading(true);
    try {
      const params = filter === 'all' ? '' : `?is_approved=${filter === 'approved'}`;
      const res = await adminGet<{ data: any[]; count: number }>(`/reviews${params}`);
      setReviews(res.data); setCount(res.count);
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function toggleApproval(id: string, currentlyApproved: boolean) {
    try {
      await adminPut(`/reviews/${id}`, { is_approved: !currentlyApproved });
      setToast({ message: currentlyApproved ? 'Review rejected' : 'Review approved', type: 'success' });
      loadReviews();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await adminDelete(`/reviews/${deleteId}`);
      setToast({ message: 'Review deleted', type: 'success' });
      setDeleteId(null); loadReviews();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  function renderStars(rating: number) {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog open={!!deleteId} title="Delete Review" message="This will permanently delete the review." confirmLabel="Delete" destructive onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reviews ({count})</h2>
        <div className="flex gap-2">
          {['all', 'pending', 'approved'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                filter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl bg-white border border-gray-200 shadow-sm p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-sm font-semibold text-gray-900">{review.reviewer_name || 'Anonymous'}</span>
                    <span className="text-yellow-500 text-sm">{renderStars(review.rating)}</span>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${review.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  {review.tours && <p className="text-xs text-gray-400 mb-1">Tour: {review.tours.name}</p>}
                  {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
                  <p className="text-xs text-gray-400 mt-1">{new Date(review.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => toggleApproval(review.id, review.is_approved)}
                    className={`rounded px-3 py-1 text-xs font-medium transition ${
                      review.is_approved ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    {review.is_approved ? 'Reject' : 'Approve'}
                  </button>
                  <button
                    onClick={() => setDeleteId(review.id)}
                    className="rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {reviews.length === 0 && <p className="text-center text-gray-400 py-8">No reviews found</p>}
        </div>
      )}
    </div>
  );
}
