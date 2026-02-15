'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { adminGet } from '@/lib/adminApi';
import BlogForm from '@/components/admin/BlogForm';

export default function EditBlogPostPage() {
  const params = useParams();
  const postId = params.id as string;
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet(`/blog/${postId}`)
      .then(setPost)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [postId]);

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (error) return <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Post: {post?.title}</h2>
      <BlogForm initialData={post} postId={postId} />
    </div>
  );
}
