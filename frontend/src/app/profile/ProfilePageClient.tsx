'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { userGet, userPut, userPost } from '@/lib/userApi';

const TABS = ['Profile', 'My Bookings', 'Change Password'];

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-primary-100 text-primary-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};
const PAY_COLORS: Record<string, string> = {
  unpaid: 'bg-red-100 text-red-700',
  partial: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  refunded: 'bg-gray-100 text-gray-600',
};

export default function ProfilePageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam === 'bookings' ? 1 : tabParam === 'password' ? 2 : 0);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Profile edit
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);

  // Bookings
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingsCount, setBookingsCount] = useState(0);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingFilter, setBookingFilter] = useState('');

  // Password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    let resolved = false;

    async function loadProfileWithSession(session: { access_token: string }) {
      if (resolved) return;
      try {
        const p = await userGet('/me');
        setProfile(p);
        setFullName(p.full_name || '');
        setPhone(p.phone || '');
        setAvatarUrl(p.avatar_url || '');
        setLoading(false);
        resolved = true;
      } catch {
        if (!resolved) {
          resolved = true;
          router.replace('/login?redirect=/profile');
        }
      }
    }

    function handleSession(session: { access_token: string } | null) {
      if (resolved) return;
      if (session) {
        loadProfileWithSession(session);
      } else {
        resolved = true;
        setLoading(false);
        router.replace('/login?redirect=/profile');
      }
    }

    // Wait for auth state to be ready (avoids redirect when session hasn't hydrated yet)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') {
        handleSession(session);
      }
    });

    // Fallback: if INITIAL_SESSION already fired before we subscribed, check session now
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!resolved && session) {
        loadProfileWithSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  // Load bookings when tab switches
  useEffect(() => {
    if (activeTab === 1 && profile) {
      loadBookings();
    }
  }, [activeTab, bookingFilter, profile]);

  async function loadBookings() {
    setBookingsLoading(true);
    try {
      const params = bookingFilter ? `?status=${bookingFilter}` : '';
      const res = await userGet<{ data: any[]; count: number }>(`/me/bookings${params}`);
      setBookings(res.data);
      setBookingsCount(res.count);
    } catch (e: any) {
      setToast({ msg: e.message, type: 'error' });
    } finally {
      setBookingsLoading(false);
    }
  }

  async function handleProfileSave() {
    setSaving(true);
    try {
      const updated = await userPut('/me', {
        full_name: fullName || null,
        phone: phone || null,
        avatar_url: avatarUrl || null,
      });
      setProfile(updated);
      setToast({ msg: 'Profile updated successfully', type: 'success' });
    } catch (e: any) {
      setToast({ msg: e.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange() {
    if (newPassword.length < 6) {
      setToast({ msg: 'Password must be at least 6 characters', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setToast({ msg: 'Passwords do not match', type: 'error' });
      return;
    }
    setChangingPw(true);
    try {
      await userPost('/me/change-password', { new_password: newPassword });
      setToast({ msg: 'Password changed successfully', type: 'success' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (e: any) {
      setToast({ msg: e.message, type: 'error' });
    } finally {
      setChangingPw(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  function fmt(n: number | undefined | null) {
    if (n === undefined || n === null) return '-';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  const inputCls =
    'w-full rounded-lg border border-gray-200 bg-gray-50/60 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50/30 via-white to-primary-50/20">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg border px-4 py-3 shadow-lg ${toast.type === 'success' ? 'bg-green-50 border-green-400 text-green-800' : 'bg-red-50 border-red-400 text-red-800'}`}>
          <span className="text-sm font-medium">{toast.msg}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-lg leading-none opacity-60 hover:opacity-100">&times;</button>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-2xl font-bold shadow-sm border-2 border-primary-200 overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                (profile?.full_name || profile?.email || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {profile?.full_name || 'My Profile'}
              </h1>
              <p className="text-sm text-gray-500">{profile?.email}</p>
              {profile?.role === 'admin' && (
                <Link href="/admin" className="text-xs text-primary-600 hover:underline font-medium">
                  Go to Admin Panel
                </Link>
              )}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
          {TABS.map((tab, idx) => (
            <button
              key={tab}
              onClick={() => setActiveTab(idx)}
              className={`px-5 py-3 text-sm font-medium whitespace-nowrap transition border-b-2 ${
                activeTab === idx
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ==================== TAB 0: Profile Info ==================== */}
        {activeTab === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 cursor-not-allowed"
                />
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed here</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Avatar URL</label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Account Type</label>
                <input
                  type="text"
                  value={profile?.user_type === 'partner' ? 'Partner' : 'Normal User'}
                  disabled
                  className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Member Since</label>
                <input
                  type="text"
                  value={profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                  disabled
                  className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleProfileSave}
                disabled={saving}
                className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60 transition shadow-sm"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB 1: My Bookings ==================== */}
        {activeTab === 1 && (
          <div>
            {/* Filters */}
            <div className="flex gap-2 mb-5 flex-wrap">
              {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
                <button
                  key={s}
                  onClick={() => setBookingFilter(s)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    bookingFilter === s
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
                </button>
              ))}
            </div>

            {bookingsLoading ? (
              <div className="text-center py-12 text-gray-400">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No bookings yet</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Explore our tours and book your next adventure!
                </p>
                <Link
                  href="/search"
                  className="inline-block bg-primary-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-primary-700 transition shadow-sm"
                >
                  Explore Tours
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">{bookingsCount} booking{bookingsCount !== 1 ? 's' : ''} found</p>
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition"
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Tour image */}
                      <div className="w-full md:w-28 h-20 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                        {b.tours?.image_url ? (
                          <img src={b.tours.image_url} alt={b.tours.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                            No Image
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-semibold text-gray-900 truncate">
                              {b.tours?.name || 'Tour'}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {b.tours?.days}D / {b.tours?.nights}N
                              {b.tours?.destinations?.name ? ` — ${b.tours.destinations.name}` : ''}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-600'}`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-gray-600">
                          <div>
                            <span className="text-gray-400">Dates: </span>
                            {b.start_date
                              ? `${new Date(b.start_date).toLocaleDateString('en-IN')}${b.end_date ? ` - ${new Date(b.end_date).toLocaleDateString('en-IN')}` : ''}`
                              : 'TBD'}
                          </div>
                          <div>
                            <span className="text-gray-400">Guests: </span>
                            {b.adults}A{b.children ? ` + ${b.children}C` : ''}
                          </div>
                          {b.customer_total && (
                            <div>
                              <span className="text-gray-400">Amount: </span>
                              <span className="font-medium text-gray-800">{fmt(b.customer_total)}</span>
                            </div>
                          )}
                          {b.payment_status && (
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${PAY_COLORS[b.payment_status] || 'bg-gray-100'}`}
                            >
                              {b.payment_status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 shrink-0">
                        {b.tours?.slug && (
                          <Link
                            href={`/tours/${b.tours.slug}`}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
                          >
                            View Tour
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Booking ID and date */}
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                      <span>Booking ID: {b.id?.substring(0, 8)}...</span>
                      <span>Booked on {new Date(b.created_at).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: Change Password ==================== */}
        {activeTab === 2 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Change Password</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className={inputCls}
                />
              </div>
              <button
                onClick={handlePasswordChange}
                disabled={changingPw}
                className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60 transition shadow-sm"
              >
                {changingPw ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
