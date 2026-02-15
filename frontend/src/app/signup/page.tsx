import { Suspense } from 'react';
import SignUpPageClient from './SignUpPageClient';

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
        </div>
      }
    >
      <SignUpPageClient />
    </Suspense>
  );
}
