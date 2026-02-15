import { Suspense } from 'react';
import ProfilePageClient from './ProfilePageClient';

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
        </div>
      }
    >
      <ProfilePageClient />
    </Suspense>
  );
}
