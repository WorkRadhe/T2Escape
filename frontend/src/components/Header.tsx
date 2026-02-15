'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import LoginModal from '@/components/LoginModal';

interface UserInfo {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role?: string;
}

export default function Header() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadProfile(session.user.id, session.user.email || '');
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadProfile(session.user.id, session.user.email || '');
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(uid: string, email: string) {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url, role')
        .eq('id', uid)
        .maybeSingle();
      if (data) {
        setUser(data);
      } else {
        setUser({ id: uid, email, full_name: '', role: 'user' });
      }
    } catch {
      setUser({ id: uid, email, full_name: '', role: 'user' });
    }
  }

  // Close menu on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setMenuOpen(false);
    window.location.href = '/';
  }

  const initials = (user?.full_name || user?.email || 'U').charAt(0).toUpperCase();
  const pathname = usePathname();

  // Auto-show login on first visit to home page (user can cancel and proceed)
  useEffect(() => {
    const timer = setTimeout(() => {
      const isHome = pathname === '/' || pathname === '' || (typeof window !== 'undefined' && window.location.pathname === '/');
      if (!isHome) return;
      if (user) return;
      if (typeof window === 'undefined') return;
      if (sessionStorage.getItem('t2e_login_prompt_shown')) return;
      setLoginModalOpen(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [pathname, user]);

  function handleLoginModalClose() {
    if (typeof window !== 'undefined') sessionStorage.setItem('t2e_login_prompt_shown', '1');
    setLoginModalOpen(false);
  }

  return (
    <header className={`bg-white/95 backdrop-blur sticky top-0 z-50 border-b border-primary-50 shadow-sm ${pathname === '/' || pathname === '' ? 'overflow-visible' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        {/* Logo – 60% larger on home, overlaps hero like tabs */}
        <Link href="/" className={`flex items-center gap-2 shrink-0 ${pathname === '/' || pathname === '' ? '-mb-8 relative z-20' : ''}`}>
          <Image
            src="/logo.png"
            alt="Ticket2Escape"
            width={243}
            height={65}
            className={pathname === '/' || pathname === '' ? 'h-[7.28rem] w-auto object-contain' : 'h-[3.5rem] w-auto object-contain'}
            priority
          />
        </Link>

        {/* Desktop Nav: Home, Destination, Plan a Trip, Contact, Blog, Login (no SignUp) */}
        <nav className="hidden md:flex items-center gap-5">
          <Link href="/" className="text-gray-700 hover:text-primary-600 text-sm font-medium uppercase tracking-wide">
            Home
          </Link>
          <Link href="/about" className="text-gray-700 hover:text-primary-600 text-sm font-medium uppercase tracking-wide">
            About Us
          </Link>
          <Link href="/search" className="text-gray-700 hover:text-primary-600 text-sm font-medium uppercase tracking-wide">
            Destination
          </Link>
          <Link href="/query-form" className="text-gray-700 hover:text-primary-600 text-sm font-medium uppercase tracking-wide">
            Plan a Trip
          </Link>
          <Link href="/contact" className="text-gray-700 hover:text-primary-600 text-sm font-medium uppercase tracking-wide">
            Contact
          </Link>
          <Link href="/blog" className="text-gray-700 hover:text-primary-600 text-sm font-medium uppercase tracking-wide">
            Blog
          </Link>

          {user ? (
            /* Logged-in user menu */
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-full border border-gray-200 pl-3 pr-1 py-1 hover:border-primary-300 hover:bg-primary-50/40 transition"
              >
                <span className="text-sm font-medium text-gray-700 max-w-[120px] truncate">
                  {user.full_name || user.email?.split('@')[0]}
                </span>
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-sm font-bold overflow-hidden">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  {/* User info */}
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900 truncate">{user.full_name || 'User'}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    My Profile
                  </Link>

                  <Link
                    href="/profile?tab=bookings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    My Bookings
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Admin Panel
                    </Link>
                  )}

                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-primary-600 hover:bg-primary-50 transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Login as popup so user can cancel and proceed */
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="bg-primary-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-primary-700 shadow-sm transition uppercase tracking-wide"
            >
              Login
            </button>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-2">
          <Link href="/" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">Home</Link>
          <Link href="/about" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">About Us</Link>
          <Link href="/search" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">Destination</Link>
          <Link href="/query-form" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">Plan a Trip</Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">Contact</Link>
          <Link href="/blog" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">Blog</Link>
          {user ? (
            <>
              <div className="border-t border-gray-100 pt-2 mt-2">
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">My Profile</Link>
                <Link href="/profile?tab=bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">My Bookings</Link>
                {user.role === 'admin' && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 text-sm font-medium">Admin Panel</Link>
                )}
                <button onClick={handleLogout} className="block py-2 text-primary-600 text-sm font-medium hover:text-primary-700">Logout</button>
              </div>
            </>
          ) : (
            <div className="border-t border-gray-100 pt-2 mt-2">
              <button
                type="button"
                onClick={() => { setMobileOpen(false); setLoginModalOpen(true); }}
                className="inline-block bg-primary-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-primary-700"
              >
                Login
              </button>
            </div>
          )}
        </div>
      )}

      {/* Login popup – single instance for desktop and mobile */}
      <LoginModal
        open={loginModalOpen}
        onClose={handleLoginModalClose}
        redirectTo={pathname || '/'}
      />
    </header>
  );
}
