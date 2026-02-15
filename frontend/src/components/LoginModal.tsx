'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';
import { SOCIAL_ICONS } from '@/lib/socialIcons';

type OAuthProvider = 'google' | 'facebook' | 'linkedin';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  redirectTo?: string;
}

export default function LoginModal({ open, onClose, redirectTo = '/' }: LoginModalProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setError(null);
      setIdentifier('');
      setPassword('');
    }
  }, [open]);

  useEffect(() => {
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', onEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    const email = identifier.trim().includes('@') ? identifier.trim() : null;
    if (!email) {
      setError('Please enter your email address to sign in with password.');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }
      onClose();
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
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${origin}${redirectTo}` },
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

  const inputCls =
    'w-full rounded-lg border border-gray-200 bg-gray-50/60 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition';

  if (!open) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-8 pt-8 pb-2">
          <h2 id="login-modal-title" className="text-2xl font-bold text-gray-900">
            Log In
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition p-1 rounded-lg hover:bg-gray-100"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-8 pb-4 pt-4">
          {error && (
            <div className="mb-4 rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
              {error}
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="relative">
              <input
                id="modal-login-identifier"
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
                id="modal-login-password"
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
              <Link href="/forgot-password" onClick={onClose} className="text-primary-600 hover:text-primary-700 font-medium">
                Reset Password
              </Link>
            </div>
          </form>
        </div>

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
              onClick={() => handleSocialLogin('linkedin')}
              disabled={loadingProvider !== null}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full overflow-hidden bg-white shadow-md hover:scale-105 disabled:opacity-60 transition"
              aria-label="Continue with LinkedIn"
            >
              <Image src={SOCIAL_ICONS.linkedin} alt="" width={40} height={40} className="w-full h-full object-contain p-1.5" />
            </button>
          </div>
          <p className="mt-5 text-center text-sm text-gray-600">
            Do not have an account?{' '}
            <Link href="/signup" onClick={onClose} className="font-semibold text-primary-600 hover:text-primary-700">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}
