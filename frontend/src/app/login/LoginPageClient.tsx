'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { SOCIAL_ICONS } from '@/lib/socialIcons';
import { getRedirectTo } from '@/lib/auth';

type OAuthProvider = 'google' | 'facebook' | 'linkedin_oidc';

export default function LoginPageClient() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [identifier, setIdentifier] = useState(''); // Email or UserName
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    // Supabase signInWithPassword requires email
    const email = identifier.trim().includes('@') ? identifier.trim() : null;
    if (!email) {
      setError('Please enter your email address to sign in with password.');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }
      window.location.href = redirectTo;
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  async function handleSocialLogin(provider: OAuthProvider) {
    try {
      setError(null);
      setLoadingProvider(provider);
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: getRedirectTo(redirectTo),
        },
      });
      if (signInError) {
        setError(signInError.message);
        setLoadingProvider(null);
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong while signing in. Please try again.');
      setLoadingProvider(null);
    }
  }

  const reason = searchParams.get('reason');
  const errorParam = searchParams.get('error');

  const inputCls =
    'w-full rounded-lg border border-gray-200 bg-gray-50/60 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition';

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50/40 via-white to-primary-50/30">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-8 pt-8 pb-2">
            <h1 className="text-2xl font-bold text-gray-900">Log In</h1>
            <Link href="/" className="text-gray-400 hover:text-gray-600 transition" aria-label="Close">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Link>
          </div>

          {/* Body */}
          <div className="px-8 pb-4 pt-4">
            {reason === 'not_admin' && (
              <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                Your account is not an admin. Log out and log in again after running the admin SQL script.
              </div>
            )}
            {reason === 'no_profile' && (
              <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                No profile found. Run the set_admin_by_email.sql script in Supabase SQL Editor, then log in again.
              </div>
            )}
            {errorParam && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                {decodeURIComponent(errorParam)}
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="relative">
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Email or Username"
                  className={inputCls}
                />
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className={inputCls}
                />
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary-500 px-4 py-3 text-sm font-bold text-white uppercase tracking-wider hover:bg-primary-600 disabled:opacity-60 transition shadow-md"
              >
                {loading ? 'Signing in...' : 'Log In'}
              </button>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-500 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
                  />
                  Remember me
                </label>
                <Link href="/forgot-password" className="text-primary-600 hover:text-primary-700 font-medium">
                  Reset Password
                </Link>
              </div>
            </form>
          </div>

          {/* Social – icon only (same as SignUp/Home), red theme consistency */}
          <div className="border-t border-gray-100 bg-gray-50/50 px-8 py-6">
            <p className="text-center text-sm text-gray-500 mb-4">or continue with</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleSocialLogin('facebook')}
                disabled={loadingProvider !== null}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
                aria-label="Continue with Facebook"
              >
                <Image src={SOCIAL_ICONS.facebook} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('google')}
                disabled={loadingProvider !== null}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
                aria-label="Continue with Google"
              >
                <Image src={SOCIAL_ICONS.google} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('linkedin_oidc')}
                disabled={loadingProvider !== null}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
                aria-label="Continue with LinkedIn"
              >
                <Image src={SOCIAL_ICONS.linkedin} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
              </button>
            </div>

            <p className="mt-5 text-center text-sm text-gray-600">
              Do not have an account?{' '}
              <Link href={redirectTo !== '/' ? `/signup?redirect=${encodeURIComponent(redirectTo)}` : '/signup'} className="font-semibold text-primary-600 hover:text-primary-700">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
