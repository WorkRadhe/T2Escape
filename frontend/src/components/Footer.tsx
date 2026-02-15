'use client';

import Link from 'next/link';
import Image from 'next/image';
import { SOCIAL_ICONS } from '@/lib/socialIcons';

export default function Footer() {
  return (
    <footer className="mt-auto bg-slate-950 text-slate-200">
      <div className="border-t-4 border-primary-600 bg-gradient-to-t from-slate-950 via-slate-900 to-slate-900/95">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <div className="inline-flex items-baseline gap-1">
                <span className="text-2xl font-extrabold tracking-tight text-primary-100">
                  Ticket
                  <span className="text-primary-400">2</span>
                  Escape
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Curated tour packages and handcrafted itineraries across India. Warm stays, safe transport,
                and end-to-end support for your family, friends, and corporate trips.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide mb-3">Quick Links</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/" className="hover:text-primary-200">Home</Link></li>
                  <li><Link href="/search" className="hover:text-primary-200">Destinations</Link></li>
                  <li><Link href="/query-form" className="hover:text-primary-200">Plan a Trip</Link></li>
                  <li><Link href="/about" className="hover:text-primary-200">About</Link></li>
                  <li><Link href="/blog" className="hover:text-primary-200">Blog</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide mb-3">Need Help?</h3>
                <p className="text-sm text-slate-300">Call / WhatsApp:</p>
                <p className="text-sm font-semibold text-primary-100 mb-2">+91 88866 91008</p>
                <p className="text-sm text-slate-300">Email:</p>
                <p className="text-sm font-semibold text-primary-100 break-all">
                  ticket2escape@gmail.com
                </p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide mb-3">Stay Connected</h3>
              <p className="text-sm text-slate-400 mb-4">
                Follow us for new itineraries, seasonal offers and travel tips.
              </p>
              <div className="flex gap-3">
                <a
                  href="https://facebook.com/ticket2escape"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full overflow-hidden bg-white hover:scale-105 transition-transform"
                  aria-label="Ticket2Escape on Facebook"
                >
                  <Image src={SOCIAL_ICONS.facebook} alt="" width={36} height={36} className="w-full h-full object-contain p-1" />
                </a>
                <a
                  href="https://instagram.com/ticket_2_escape"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full overflow-hidden bg-white hover:scale-105 transition-transform"
                  aria-label="Ticket2Escape on Instagram"
                >
                  <Image src={SOCIAL_ICONS.instagram} alt="" width={36} height={36} className="w-full h-full object-contain p-1" />
                </a>
                <a
                  href="https://linkedin.com/in/ticket2escape"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full overflow-hidden bg-white hover:scale-105 transition-transform"
                  aria-label="Ticket2Escape on LinkedIn"
                >
                  <Image src={SOCIAL_ICONS.linkedin} alt="" width={36} height={36} className="w-full h-full object-contain p-1" />
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-10 pt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} Ticket2Escape. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
