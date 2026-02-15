'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminGet, adminDelete } from '@/lib/adminApi';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import Toast from '@/components/admin/Toast';

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => { loadPosts(); }, [search]);

  async function loadPosts() {
    setLoading(true);
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      const res = await adminGet<{ data: any[]; count: number }>(`/blog${params}`);
      setPosts(res.data); setCount(res.count);
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await adminDelete(`/blog/${deleteId}`);
      setToast({ message: 'Blog post deactivated', type: 'success' });
      setDeleteId(null); loadPosts();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog open={!!deleteId} title="Deactivate Post" message="This will hide the post from the website." confirmLabel="Deactivate" destructive onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Blog Posts ({count})</h2>
        <Link href="/admin/blog/new" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">+ New Post</Link>
      </div>

      <div className="mb-4">
        <input type="text" placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full max-w-sm rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
      </div>

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Published</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{post.title}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${post.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {post.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{post.published_at ? new Date(post.published_at).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={`/admin/blog/${post.id}/edit`} className="rounded bg-primary-50 px-3 py-1 text-xs font-medium text-primary-600 hover:bg-primary-100">Edit</Link>
                      <button onClick={() => setDeleteId(post.id)} className="rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100">Deactivate</button>
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">No posts found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
