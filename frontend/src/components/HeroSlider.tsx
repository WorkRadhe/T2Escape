'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface HotDeal {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  price: number;
  nights: number;
  days: number;
  short_description?: string | null;
  location_label?: string | null;
}

interface Props {
  deals: HotDeal[];
  siteName: string;
  fallbackImage: string;
}

export default function HeroSlider({ deals, siteName, fallbackImage }: Props) {
  const [current, setCurrent] = useState(0);
  const count = deals.length;

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Auto-advance every 5 seconds
  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [count, next]);

  const deal = deals[current];
  const bgImage = deal?.image_url || fallbackImage;

  return (
    <section className="relative h-[49vh] min-h-[312px] flex items-center justify-center overflow-hidden">
      {/* Background images - stack all for preloading, show current */}
      {deals.map((d, idx) => (
        <div
          key={d.id}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{
            backgroundImage: `url('${d.image_url || fallbackImage}')`,
            opacity: idx === current ? 1 : 0,
          }}
        />
      ))}

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60" />

      {/* Left / right arrows */}
      {count > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center text-white hover:bg-white/40 transition"
            aria-label="Previous slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center text-white hover:bg-white/40 transition"
            aria-label="Next slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Content */}
      <div className="relative z-10 text-center text-white px-4 max-w-3xl mx-auto">
        <p className="text-sm md:text-base font-semibold uppercase tracking-[0.25em] text-primary-100 mb-4">
          &ldquo;Run towards adventure and not away from it!&rdquo;
        </p>

        {deal ? (
          <>
            <h1 className="text-3xl md:text-5xl font-extrabold mb-3 drop-shadow-lg leading-tight transition-all duration-500">
              {deal.name}
            </h1>
            <p className="text-base md:text-lg text-white/80 mb-2">
              {deal.nights}N / {deal.days}D
              {deal.location_label ? ` — ${deal.location_label}` : ''}
            </p>
            <p className="text-2xl md:text-3xl font-bold text-primary-100 mb-6">
              from ₹{deal.price?.toLocaleString('en-IN')}
            </p>
            <Link
              href={`/tours/${deal.slug}`}
              className="inline-block bg-primary-600 text-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-primary-700 transition shadow-lg"
            >
              View Deal
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 drop-shadow-lg leading-tight">
              Book Now with<br />
              <span className="text-primary-100">{siteName}.com</span>
            </h1>
            <Link
              href="/search"
              className="inline-block bg-primary-600 text-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-primary-700 transition shadow-lg"
            >
              Visit Now
            </Link>
          </>
        )}

        {/* Dots */}
        {count > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {deals.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrent(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`rounded-full transition-all duration-300 ${
                  idx === current
                    ? 'w-3 h-3 bg-primary-500'
                    : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
