'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import HomeSearchBar from './HomeSearchBar';
import HotDealsCarousel from './HotDealsCarousel';
import CustomersSayCarousel from './CustomersSayCarousel';
import HotelSearchForm from './HotelSearchForm';
import HotelHotDealsCarousel from './HotelHotDealsCarousel';
import { prefetchHotels } from '@/lib/hotelCache';
import TicketSearchForm from './TicketSearchForm';
import CarRentalSearchForm from './CarRentalSearchForm';
import LowestFlightsSection from './LowestFlightsSection';
import CarHotDealsCarousel from './CarHotDealsCarousel';
import { logTabVisit } from './tabVisitLog';
import { getVisitorUUID } from '@/lib/visitor';

export type TabId = 'tour' | 'hotel' | 'ticket' | 'car';

const TAB_LABELS: Record<TabId, string> = {
  tour: 'Tour Packages',
  hotel: 'Hotel Booking',
  ticket: 'Ticket Booking',
  car: 'Car Rental',
};

/** Default icon paths (from public/images/tabs/). Use tabIcons prop to override. Icons are 80px. */
const DEFAULT_TAB_ICONS: Record<TabId, string> = {
  tour: '/images/tabs/tour.png',
  hotel: '/images/tabs/hotel.png',
  ticket: '/images/tabs/ticket.png',
  car: '/images/tabs/car.png',
};

function TabIcon({ tab, src, active }: { tab: TabId; src: string; active: boolean }) {
  const [useFallback, setUseFallback] = useState(false);
  if (useFallback || !src) return <TabFallbackIcon tab={tab} active={active} />;
  return (
    <img
      src={src}
      alt=""
      className="w-[80px] h-[80px] object-contain"
      onError={() => setUseFallback(true)}
    />
  );
}

function TabFallbackIcon({ tab, active }: { tab: TabId; active: boolean }) {
  const color = active ? 'currentColor' : '#6b7280';
  switch (tab) {
    case 'tour':
      return (
        <svg className="w-[80px] h-[80px] shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0h.5a2.5 2.5 0 002.5-2.5V3.935M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'hotel':
      return (
        <svg className="w-[80px] h-[80px] shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      );
    case 'ticket':
      return (
        <svg className="w-[80px] h-[80px] shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
      );
    case 'car':
      return (
        <svg className="w-[80px] h-[80px] shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8m-8 4h8m-8 4h8M5 7v10a1 1 0 001 1h12a1 1 0 001-1V7M5 7H4a1 1 0 00-1 1v9a1 1 0 001 1m13-11l-2-4H8L6 7m0 0l-2 4" />
        </svg>
      );
    default:
      return null;
  }
}

type Props = {
  defaultTab?: TabId;
  tours: any[];
  siteName?: string;
  tabIcons?: Partial<Record<TabId, string>>;
  trendingSearches?: string[];
  testimonials?: { id: string; name: string; text: string; avatar_url?: string | null; rating: number; slider_images?: string[] | null; tour?: boolean; hotel?: boolean; ticket?: boolean; car?: boolean }[];
  lowestFlights?: any[];
  carHotDeals?: any[];
};

export default function HomeTabs({
  defaultTab = 'tour',
  tours,
  siteName = 'Ticket2Escape',
  tabIcons = {},
  trendingSearches = ['Manali', 'Goa', 'Shimla', 'Rishikesh'],
  testimonials = [],
  lowestFlights = [],
  carHotDeals = [],
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>(defaultTab);
  const [previousTab, setPreviousTab] = useState<TabId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const initialLogDone = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(typeof window !== 'undefined' && window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const switchTab = useCallback(
    (tab: TabId) => {
      if (tab === activeTab) return;
      setPreviousTab(activeTab);
      setActiveTab(tab);
      logTabVisit({
        tab,
        visitor_uuid: getVisitorUUID(),
        page_url: typeof window !== 'undefined' ? window.location.href : undefined,
        referrer: typeof document !== 'undefined' ? document.referrer || undefined : undefined,
        previous_tab: activeTab,
      });
    },
    [activeTab]
  );

  // Log initial tab view once on mount (tour is default)
  useEffect(() => {
    if (initialLogDone.current) return;
    initialLogDone.current = true;
    logTabVisit({
      tab: activeTab,
      visitor_uuid: getVisitorUUID(),
      page_url: typeof window !== 'undefined' ? window.location.href : undefined,
      referrer: typeof document !== 'undefined' ? document.referrer || undefined : undefined,
    });
  }, [activeTab]);

  // Prefetch hotel hot deals for first city on page load (so Hotel tab loads fast)
  useEffect(() => {
    if (trendingSearches[0]) prefetchHotels(trendingSearches[0]);
  }, [trendingSearches]);

  const hotDeals = tours.filter((t: any) => t.featured && t.image_url);
  const heroDeals = hotDeals.length > 0 ? hotDeals : tours.filter((t: any) => t.image_url).slice(0, 5);

  const getTestimonialsForTab = (tab: TabId) =>
    testimonials.filter((t) => t[tab] === true);

  return (
    <div className="-mt-16 relative z-20">
      {/* Tab bar – icon-only, transparent bg so icons float over hero image */}
      <div className={`sticky top-0 z-10 transition-colors duration-200 ${scrolled ? 'bg-white/95 border-b border-gray-200' : 'bg-transparent'}`}>
        <div className="max-w-6xl mx-auto w-[56%] min-w-0 flex justify-between items-center py-4 px-2">
        {(['tour', 'hotel', 'ticket', 'car'] as TabId[]).map((tab) => {
          const iconSrc = (tabIcons && tabIcons[tab]) || DEFAULT_TAB_ICONS[tab];
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => switchTab(tab)}
              onMouseEnter={() => tab === 'hotel' && trendingSearches[0] && prefetchHotels(trendingSearches[0])}
              title={TAB_LABELS[tab]}
              aria-label={TAB_LABELS[tab]}
              className={`inline-flex items-center justify-center shrink-0 p-2.5 rounded-lg font-medium transition ${
                isActive
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200'
              }`}
            >
              <span className="w-[80px] h-[80px] flex items-center justify-center shrink-0 overflow-hidden rounded">
                <TabIcon tab={tab} src={iconSrc} active={isActive} />
              </span>
            </button>
          );
        })}
        </div>
      </div>

      {/* Tab content - only Tour tab shows the tours search bar; clear spacing below tabs */}
      <div className="min-h-[400px] pt-6 px-2">
        {activeTab === 'tour' && (
          <>
            <HomeSearchBar />
            <section className="py-14 px-4 max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl">🔥</span>
                <h2 className="text-3xl font-bold text-gray-900">Hot Deals</h2>
                <span className="text-2xl">🔥</span>
              </div>
              <p className="text-center text-gray-500 mb-8 text-sm">
                Limited-time offers on our most loved itineraries
              </p>
              {tours.length > 0 ? (
                <HotDealsCarousel tours={tours} />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No tours yet. Add tours via admin or run seed script.</p>
                  <Link href="/search" className="text-primary-600 hover:underline mt-4 inline-block">
                    Browse Search
                  </Link>
                </div>
              )}
              <div className="text-center mt-10">
                <Link
                  href="/search"
                  className="inline-flex items-center gap-1 text-primary-700 font-semibold hover:underline text-sm"
                >
                  View all tours &amp; packages
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </section>
            <section className="py-14 px-4 max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl">💬</span>
                <h2 className="text-3xl font-bold text-gray-900">Customers Say</h2>
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-center text-gray-500 mb-8 text-sm">
                What our happy travelers have to say
              </p>
              {getTestimonialsForTab('tour').length > 0 ? (
                <CustomersSayCarousel testimonials={getTestimonialsForTab('tour')} />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No testimonials yet. Add them via admin.</p>
                </div>
              )}
            </section>
            <section className="bg-primary-50 py-16 px-4">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl font-bold mb-3 text-gray-900">100% Customizable Packages</h2>
                <p className="text-gray-600 mb-6">
                  To get the best of your adventure you just need to leave and go where you like. We are waiting for you.
                </p>
                <Link
                  href="/query-form"
                  className="inline-block bg-primary-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-700 transition shadow-md"
                >
                  Plan a trip
                </Link>
              </div>
            </section>
          </>
        )}
        {activeTab === 'hotel' && (
          <>
            <div className="py-8 px-4 max-w-6xl mx-auto">
              <HotelSearchForm />
              <section className="mt-10 py-8 px-4 max-w-7xl mx-auto">
                <HotelHotDealsCarousel trendingSearches={trendingSearches} />
              </section>
            </div>
            <section className="py-14 px-4 max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl">💬</span>
                <h2 className="text-3xl font-bold text-gray-900">Customers Say</h2>
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-center text-gray-500 mb-8 text-sm">
                What our happy travelers have to say
              </p>
              {getTestimonialsForTab('hotel').length > 0 ? (
                <CustomersSayCarousel testimonials={getTestimonialsForTab('hotel')} />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No testimonials yet. Add them via admin.</p>
                </div>
              )}
            </section>
            <section className="bg-primary-50 py-16 px-4">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl font-bold mb-3 text-gray-900">100% Customizable Packages</h2>
                <p className="text-gray-600 mb-6">
                  To get the best of your adventure you just need to leave and go where you like. We are waiting for you.
                </p>
                <Link
                  href="/query-form"
                  className="inline-block bg-primary-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-700 transition shadow-md"
                >
                  Plan a trip
                </Link>
              </div>
            </section>
          </>
        )}
        {activeTab === 'ticket' && (
          <>
            <div className="py-8 px-4 max-w-6xl mx-auto">
              <TicketSearchForm />
            </div>
            <LowestFlightsSection flights={lowestFlights} />
            <section className="py-14 px-4 max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl">💬</span>
                <h2 className="text-3xl font-bold text-gray-900">Customers Say</h2>
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-center text-gray-500 mb-8 text-sm">
                What our happy travelers have to say
              </p>
              {getTestimonialsForTab('ticket').length > 0 ? (
                <CustomersSayCarousel testimonials={getTestimonialsForTab('ticket')} />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No testimonials yet. Add them via admin.</p>
                </div>
              )}
            </section>
            <section className="bg-primary-50 py-16 px-4">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl font-bold mb-3 text-gray-900">100% Customizable Packages</h2>
                <p className="text-gray-600 mb-6">
                  To get the best of your adventure you just need to leave and go where you like. We are waiting for you.
                </p>
                <Link
                  href="/query-form"
                  className="inline-block bg-primary-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-700 transition shadow-md"
                >
                  Plan a trip
                </Link>
              </div>
            </section>
          </>
        )}
        {activeTab === 'car' && (
          <>
            <div className="py-8 px-4 max-w-6xl mx-auto">
              <CarRentalSearchForm />
            </div>
            <section className="py-14 px-4 max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl">🔥</span>
                <h2 className="text-3xl font-bold text-gray-900">Hot Deals</h2>
                <span className="text-2xl">🔥</span>
              </div>
              <p className="text-center text-gray-500 mb-8 text-sm">
                Limited-time offers on featured car rentals
              </p>
              {carHotDeals.length > 0 ? (
                <CarHotDealsCarousel cars={carHotDeals} />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No car deals yet. Add featured cars via admin.</p>
                </div>
              )}
              <div className="text-center mt-10">
                <Link
                  href="/query-form"
                  className="inline-flex items-center gap-1 text-primary-700 font-semibold hover:underline text-sm"
                >
                  Plan a trip
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </section>
            <section className="py-14 px-4 max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl">💬</span>
                <h2 className="text-3xl font-bold text-gray-900">Customers Say</h2>
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-center text-gray-500 mb-8 text-sm">
                What our happy travelers have to say
              </p>
              {getTestimonialsForTab('car').length > 0 ? (
                <CustomersSayCarousel testimonials={getTestimonialsForTab('car')} />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No testimonials yet. Add them via admin.</p>
                </div>
              )}
            </section>
            <section className="bg-primary-50 py-16 px-4">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl font-bold mb-3 text-gray-900">100% Customizable Packages</h2>
                <p className="text-gray-600 mb-6">
                  To get the best of your adventure you just need to leave and go where you like. We are waiting for you.
                </p>
                <Link
                  href="/query-form"
                  className="inline-block bg-primary-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-700 transition shadow-md"
                >
                  Plan a trip
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
