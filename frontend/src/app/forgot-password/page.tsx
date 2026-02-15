'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const [phone, setPhone] = useState('');
  const [smsLoading, setSmsLoading] = useState(false);
  const [smsError, setSmsError] = useState<string | null>(null);
  const [smsSent, setSmsSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email.');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined,
      });
      if (resetError) {
        setError(resetError.message);
        setLoading(false);
        return;
      }
      setSent(true);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetBySms(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) {
      setSmsError('Please enter your phone number.');
      return;
    }
    setSmsError(null);
    setSmsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/reset-by-sms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setSmsSent(true);
      } else {
        setSmsError(data.message || 'SMS reset is not available.');
      }
    } catch {
      setSmsError('Could not reach server. Try again later.');
    } finally {
      setSmsLoading(false);
    }
  }

  const inputCls =
    'w-full rounded-lg border border-gray-200 bg-gray-50/60 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition';

  if (sent) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50/40 via-white to-primary-50/30">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-3 text-gray-900">Check your email</h1>
          <p className="text-gray-600 mb-4">
            We sent a password reset link to <strong className="text-gray-800">{email}</strong>.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            If you don&apos;t see the email, check your spam folder.
          </p>
          <Link href="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
            Back to Log In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50/40 via-white to-primary-50/30">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-8 pt-8 pb-2">
            <h1 className="text-2xl font-bold text-gray-900">Forgot Password</h1>
            <Link href="/login" className="text-gray-400 hover:text-gray-600 transition" aria-label="Close">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Link>
          </div>
          <div className="px-8 pb-8 pt-4">
            <p className="text-sm text-gray-500 mb-5">
              Enter your email and we&apos;ll send you a link to reset your password.
            </p>

            {error && (
              <div className="mb-4 rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className={inputCls}
                />
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary-500 px-4 py-3 text-sm font-bold text-white uppercase tracking-wider hover:bg-primary-600 disabled:opacity-60 transition shadow-md"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <p className="text-sm font-medium text-gray-700 mb-2">Or reset by SMS</p>
              <p className="text-xs text-gray-500 mb-3">
                If you don&apos;t have access to your email, request a reset via SMS. Configure in Admin &gt; Settings &gt; Auth.
              </p>
              {smsSent ? (
                <p className="text-sm text-primary-600 font-medium">Request received. Check Admin Settings to enable SMS delivery.</p>
              ) : (
                <form onSubmit={handleResetBySms} className="space-y-3">
                  {smsError && (
                    <div className="rounded-lg bg-primary-50 border border-primary-200 px-3 py-2 text-sm text-primary-700">
                      {smsError}
                    </div>
                  )}
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (e.g. +91 9876543210)"
                    className={inputCls}
                    autoComplete="tel"
                  />
                  <button
                    type="submit"
                    disabled={smsLoading}
                    className="w-full rounded-lg border-2 border-primary-500 px-4 py-3 text-sm font-semibold text-primary-600 hover:bg-primary-50 disabled:opacity-60 transition"
                  >
                    {smsLoading ? 'Sending...' : 'Send Reset by SMS'}
                  </button>
                </form>
              )}
            </div>

            <p className="mt-5 text-center text-sm text-gray-600">
              <Link href="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
                Back to Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
