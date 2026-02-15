import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import PublicShell from '@/components/PublicShell';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Ticket2Escape - Your Travel Navigator',
  description:
    'Explore tours to Kashmir, Kerala, Himachal, Rajasthan and more. Book travel packages with Ticket2Escape.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
