'use client';

import { useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';
import { SOCIAL_ICONS } from '@/lib/socialIcons';
import { getRedirectTo } from '@/lib/auth';

type OAuthProvider = 'google' | 'facebook' | 'linkedin_oidc';

// Social auth providers disabled - users can log in with email/password only
const providers: { id: OAuthProvider; label: string; iconSrc: string }[] = [];

export default function SocialAuthSidebar() {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);

  async function handleAuth(provider: OAuthProvider) {
    try {
      setLoadingProvider(provider);
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: getRedirectTo('/'),
        },
      });
      if (signInError) setLoadingProvider(null);
    } catch {
      setLoadingProvider(null);
    }
  }

  // Sidebar hidden when no providers are configured
  if (providers.length === 0) return null;

  return (
    <div className="fixed right-0 top-1/3 z-40 hidden md:flex flex-col">
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => handleAuth(p.id)}
          disabled={loadingProvider !== null}
          aria-label={`Sign in with ${p.label}`}
          className={`flex items-center justify-center w-10 h-10 bg-white shadow-md transition-transform hover:scale-110 overflow-hidden ${
            p.id === 'facebook' ? 'rounded-tl-lg' : ''
          } ${p.id === 'linkedin_oidc' ? 'rounded-bl-lg' : ''}`}
        >
          <Image src={p.iconSrc} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
        </button>
      ))}
    </div>
  );
}
