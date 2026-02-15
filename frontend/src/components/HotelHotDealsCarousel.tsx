'use client';

import { useRef, useState, useEffect } from 'react';
import HotelCard from './HotelCard';
import { getCachedHotels, fetchHotelsForCity } from '@/lib/hotelCache';

interface Props {
  trendingSearches?: string[];
}

export default function HotelHotDealsCarousel({ trendingSearches = ['Manali', 'Goa', 'Shimla', 'Rishikesh'] }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string | null>(
    trendingSearches.length > 0 ? trendingSearches[0] : null
  );
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadHotelsForCity(city: string) {
    const cached = getCachedHotels(city);
    if (cached) {
      setHotels(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchHotelsForCity(city);
      setHotels(data);
    } catch {
      setHotels([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (selectedCity) {
      loadHotelsForCity(selectedCity);
    } else {
      setHotels([]);
      setLoading(false);
    }
  }, [selectedCity]);

  function updateArrows() {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 10);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  }

  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (el) el.addEventListener('scroll', updateArrows, { passive: true });
    return () => el?.removeEventListener('scroll', updateArrows);
  }, [hotels]);

  function scroll(dir: 'left' | 'right') {
    const el = scrollRef.current;
    if (!el) return;
    const cardW = 300;
    el.scrollBy({ left: dir === 'left' ? -cardW : cardW, behavior: 'smooth' });
  }

  return (
    <div className="relative group mb-8">
      {/* Trending cities - bold, centered, slightly bigger */}
      <h3 className="text-center text-xl md:text-2xl font-bold text-gray-900 mb-4">
        Trending cities
      </h3>
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {trendingSearches.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => setSelectedCity(city)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              selectedCity === city
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200'
            }`}
          >
            {city}
          </button>
        ))}
      </div>

      {/* Hot Deals section */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <span className="text-2xl">🔥</span>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Hot Deals</h2>
        <span className="text-2xl">🔥</span>
      </div>
      <p className="text-center text-gray-500 mb-6 text-sm">
        {selectedCity ? `Top hotels in ${selectedCity}` : 'Select a city to see hot deals'}
      </p>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
        </div>
      ) : hotels.length > 0 ? (
        <>
          {canLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 shadow-lg rounded-full w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition -ml-4"
              aria-label="Scroll left"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {canRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 shadow-lg rounded-full w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition -mr-4"
              aria-label="Scroll right"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto scrollbar-hide scroll-smooth pb-2 -mx-2 px-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {hotels.map((hotel: any) => (
              <div key={hotel.id} className="w-[280px] shrink-0">
                <HotelCard hotel={hotel} />
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <p>No hotels found for {selectedCity}. Try another city.</p>
        </div>
      )}
    </div>
  );
}
