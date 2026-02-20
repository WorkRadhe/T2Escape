'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Handles OAuth errors returned in the URL hash after redirect.
 * Supabase redirects with #error_code=...&error_description=... on failure.
 */
export default function AuthErrorHandler() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash) return;

    const params = new URLSearchParams(hash.slice(1)); // Remove #
    const errorCode = params.get('error_code');
    const errorDesc = params.get('error_description');

    if (errorCode || errorDesc) {
      const msg = errorDesc || `Authentication failed (${errorCode || 'unknown'})`;
      // Clear hash and redirect to login with error
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      router.push(`/login?error=${encodeURIComponent(msg)}`);
    }
  }, [router]);

  return null;
}
