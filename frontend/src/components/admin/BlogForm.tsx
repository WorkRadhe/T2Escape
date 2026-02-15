'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminPost, adminPut, adminUpload } from '@/lib/adminApi';
import ImageUploader from './ImageUploader';
import Toast from './Toast';

interface BlogFormProps {
  initialData?: any;
  postId?: string;
}

export default function BlogForm({ initialData, postId }: BlogFormProps) {
  const router = useRouter();
  const isEdit = !!postId;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '');
  const [publishedAt, setPublishedAt] = useState(initialData?.published_at?.substring(0, 10) || '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  useEffect(() => {
    if (!isEdit && title) {
      setSlug(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    }
  }, [title, isEdit]);

  async function handleImageUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'blog');
      const res = await adminUpload('/upload', formData);
      setImageUrl(res.url);
      setToast({ message: 'Image uploaded', type: 'success' });
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!title || !slug) { setToast({ message: 'Title and slug are required', type: 'error' }); return; }
    setSaving(true);
    try {
      const body = {
        title, slug, content: content || null, excerpt: excerpt || null,
        image_url: imageUrl || null,
        published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
        is_active: isActive,
      };
      if (isEdit) {
        await adminPut(`/blog/${postId}`, body);
        setToast({ message: 'Post updated', type: 'success' });
      } else {
        await adminPost('/blog', body);
        setToast({ message: 'Post created', type: 'success' });
        setTimeout(() => router.push('/admin/blog'), 1000);
      }
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
            <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Publish Date</label>
            <input type="date" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
            <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={12} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Featured Image</label>
          {imageUrl && (
            <div className="mb-3">
              <img src={imageUrl} alt="Preview" className="h-40 rounded-lg object-cover" />
            </div>
          )}
          <ImageUploader onUpload={handleImageUpload} uploading={uploading} label="Upload Featured Image" />
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded border-gray-300 text-primary-600" />
          <span className="text-sm text-gray-700">Active</span>
        </label>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">{saving ? 'Saving...' : isEdit ? 'Update Post' : 'Create Post'}</button>
        <button onClick={() => router.push('/admin/blog')} className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
      </div>
    </div>
  );
}
