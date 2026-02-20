'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import SocialAuthSidebar from '@/components/SocialAuthSidebar';
import AuthErrorHandler from '@/components/AuthErrorHandler';
import ContactCTA from '@/components/ContactCTA';

export default function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  // Admin pages have their own layout – skip public Header/Footer/SocialAuth
  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <AuthErrorHandler />
      <Header />
      <SocialAuthSidebar />
      <main className="min-h-screen">{children}</main>
      <ContactCTA />
    </>
  );
}
