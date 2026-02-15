'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState<{ email: string; full_name: string } | null>(null);

  useEffect(() => {
    let resolved = false;

    async function loadAdminWithSession(session: { user: { id: string } }) {
      if (resolved) return;
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name, role')
          .eq('id', session.user.id)
          .single();

        if (!profile) {
          resolved = true;
          router.replace('/login?redirect=/admin&reason=no_profile');
          return;
        }
        if (profile.role !== 'admin') {
          resolved = true;
          router.replace('/login?redirect=/admin&reason=not_admin');
          return;
        }

        setAdmin({ email: profile.email, full_name: profile.full_name });
        resolved = true;
      } catch {
        if (!resolved) {
          resolved = true;
          router.replace('/login?redirect=/admin');
        }
      } finally {
        setLoading(false);
      }
    }

    function handleSession(session: { user: { id: string } } | null) {
      if (resolved) return;
      if (session) {
        loadAdminWithSession(session);
      } else {
        resolved = true;
        setLoading(false);
        router.replace('/login?redirect=/admin');
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') {
        handleSession(session);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!resolved && session) {
        loadAdminWithSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent mx-auto"></div>
          <p className="mt-3 text-gray-500">Checking admin access...</p>
        </div>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
          <h1 className="text-lg font-semibold text-gray-800">Ticket2Escape Admin</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{admin.full_name || admin.email}</span>
            <button
              onClick={handleLogout}
              className="rounded bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200 transition"
            >
              Logout
            </button>
          </div>
        </header>
        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
