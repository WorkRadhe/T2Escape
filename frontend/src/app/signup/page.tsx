'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { SOCIAL_ICONS } from '@/lib/socialIcons';

type OAuthProvider = 'google' | 'facebook' | 'linkedin';

export default function SignUpPage() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  // First field: USERNAME (accepts Username / Email / Phone). For Supabase we use email when value contains @
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState<'normal' | 'partner'>('normal');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Derive email for display/success: if username looks like email, use it
  const emailForSignUp = username.trim().includes('@') ? username.trim() : '';

  async function handleEmailSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter your username/email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms and Privacy Policy.');
      return;
    }
    // Supabase requires email for signUp; use username as email when it contains @
    if (!username.trim().includes('@')) {
      setError('Please enter a valid email address for sign up.');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const { error: signUpError } = await supabase.auth.signUp({
        email: username.trim(),
        password,
        options: {
          data: {
            ...(fullName ? { full_name: fullName } : {}),
            user_type: userType,
          },
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}${redirectTo}` : undefined,
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }
      setSuccess(true);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  async function handleSocialSignUp(provider: OAuthProvider) {
    try {
      setError(null);
      setLoadingProvider(provider);
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}${redirectTo}` : undefined,
        },
      });
      if (signInError) {
        setError(signInError.message);
        setLoadingProvider(null);
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong while signing up. Please try again.');
      setLoadingProvider(null);
    }
  }

  const inputCls =
    'w-full rounded-lg border border-gray-200 bg-gray-50/60 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition';

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50/40 via-white to-primary-50/30">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-3 text-gray-900">Check your email</h1>
          <p className="text-gray-600 mb-4">
            We sent a confirmation link to <strong className="text-gray-800">{emailForSignUp || username}</strong>. Click the link to verify your account.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            If you don&apos;t see the email, check your spam folder.
          </p>
          <Link href="/login" className="inline-block text-primary-600 hover:text-primary-700 font-semibold">
            Back to Log In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50/40 via-white to-primary-50/30">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-8 pt-8 pb-2">
            <h1 className="text-2xl font-bold text-gray-900">Sign Up</h1>
            <Link href="/" className="text-gray-400 hover:text-gray-600 transition" aria-label="Close">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Link>
          </div>

          {/* Body */}
          <div className="px-8 pb-4 pt-4">
            {error && (
              <div className="mb-4 rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailSignUp} className="space-y-4">
              {/* USERNAME (all caps label) – accepts Email / Username / Phone; for sign up we require email */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">USERNAME</label>
                <div className="relative">
                  <input
                    type="text"
                    autoComplete="username email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Email, username, or phone"
                    className={inputCls}
                  />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>

              {/* Full Name – optional */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Full Name <span className="font-normal normal-case text-gray-400">(optional)</span></label>
                <div className="relative">
                  <input
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className={inputCls}
                  />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">PASSWORD</label>
                <div className="relative">
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password *"
                    className={inputCls}
                  />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>

              {/* User Type */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Select User Type</p>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="userType"
                      value="normal"
                      checked={userType === 'normal'}
                      onChange={() => setUserType('normal')}
                      className="text-primary-600 focus:ring-primary-500 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Normal User</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="userType"
                      value="partner"
                      checked={userType === 'partner'}
                      onChange={() => setUserType('partner')}
                      className="text-primary-600 focus:ring-primary-500 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Partner User</span>
                  </label>
                </div>
              </div>

              {/* Terms & Privacy – PDF only, no hardcoded text */}
              <label className="flex items-start gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
                />
                <span className="text-sm text-gray-600">
                  I have read and accept the{' '}
                  <a href="/TermsPolicy.pdf" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700 font-medium underline">
                    Terms and Privacy Policy
                  </a>{' '}
                  (PDF).
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary-500 px-4 py-3 text-sm font-bold text-white uppercase tracking-wider hover:bg-primary-600 disabled:opacity-60 transition shadow-md"
              >
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>
          </div>

          {/* Social – icon only (no text), same style as Login/Home */}
          <div className="border-t border-gray-100 bg-gray-50/50 px-8 py-6">
            <p className="text-center text-sm text-gray-500 mb-4">or continue with</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleSocialSignUp('facebook')}
                disabled={loadingProvider !== null}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
                aria-label="Continue with Facebook"
              >
                <Image src={SOCIAL_ICONS.facebook} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSocialSignUp('google')}
                disabled={loadingProvider !== null}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
                aria-label="Continue with Google"
              >
                <Image src={SOCIAL_ICONS.google} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSocialSignUp('linkedin')}
                disabled={loadingProvider !== null}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
                aria-label="Continue with LinkedIn"
              >
                <Image src={SOCIAL_ICONS.linkedin} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
              </button>
            </div>

            <p className="mt-5 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link href={redirectTo !== '/' ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login'} className="font-semibold text-primary-600 hover:text-primary-700">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
