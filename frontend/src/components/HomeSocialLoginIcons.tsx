'use client';

import { useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';
import { SOCIAL_ICONS } from '@/lib/socialIcons';

type OAuthProvider = 'google' | 'facebook' | 'linkedin';

const providers: { id: OAuthProvider; label: string; iconSrc: string }[] = [
  { id: 'facebook', label: 'Continue with Facebook', iconSrc: SOCIAL_ICONS.facebook },
  { id: 'google', label: 'Continue with Google', iconSrc: SOCIAL_ICONS.google },
  { id: 'linkedin', label: 'Continue with LinkedIn', iconSrc: SOCIAL_ICONS.linkedin },
];

export default function HomeSocialLoginIcons() {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAuth(provider: OAuthProvider) {
    try {
      setError(null);
      setLoadingProvider(provider);

      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/` : undefined,
        },
      });

      if (signInError) {
        setError(signInError.message);
        setLoadingProvider(null);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError('Unable to start social login. Please try again.');
      setLoadingProvider(null);
    }
  }

  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => handleAuth(p.id)}
          disabled={loadingProvider !== null}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 transition-transform"
          aria-label={p.label}
        >
          <Image src={p.iconSrc} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
        </button>
      ))}
      {error && (
        <span className="ml-3 text-xs text-primary-100 bg-primary-500/30 rounded px-2 py-1">
          {error}
        </span>
      )}
    </div>
  );
}

