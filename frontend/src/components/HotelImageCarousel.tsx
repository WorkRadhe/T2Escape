'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';

const HOTEL_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1542314831-068cd1dbfe0f?w=800', alt: 'Luxury hotel' },
  { src: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800', alt: 'Resort pool' },
  { src: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', alt: 'Beach resort' },
  { src: 'https://images.unsplash.com/photo-1578683010236-ed716f484a44?w=800', alt: 'Hotel room' },
  { src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', alt: 'Hotel exterior' },
];

export default function HotelImageCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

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
  }, []);

  function scroll(dir: 'left' | 'right') {
    const el = scrollRef.current;
    if (!el) return;
    const cardW = 320;
    el.scrollBy({ left: dir === 'left' ? -cardW : cardW, behavior: 'smooth' });
  }

  return (
    <div className="relative group mb-8">
      {canLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 shadow-lg rounded-full w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition -ml-2"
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
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 shadow-lg rounded-full w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition -mr-2"
          aria-label="Scroll right"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2 -mx-2 px-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {HOTEL_IMAGES.map((img, idx) => (
          <div key={idx} className="w-[300px] shrink-0 rounded-xl overflow-hidden border border-gray-100 shadow-md">
            <Image
              src={img.src}
              alt={img.alt}
              width={300}
              height={195}
              className="w-full h-48 object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
