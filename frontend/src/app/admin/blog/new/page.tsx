'use client';

import BlogForm from '@/components/admin/BlogForm';

export default function NewBlogPostPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Create Blog Post</h2>
      <BlogForm />
    </div>
  );
}
