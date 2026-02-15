import { Suspense } from 'react';
import QueryFormPageClient from './QueryFormPageClient';

export default function QueryFormPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-12 animate-pulse">Loading...</div>}>
      <QueryFormPageClient />
    </Suspense>
  );
}
