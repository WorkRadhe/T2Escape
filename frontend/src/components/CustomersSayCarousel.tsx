'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';

const DEFAULT_SLIDER_IMAGES = ['/images/tabs/tour.png', '/images/tabs/hotel.png', '/images/tabs/ticket.png', '/images/tabs/car.png'];

interface Testimonial {
  id: string;
  name: string;
  text: string;
  avatar_url?: string | null;
  rating: number;
  slider_images?: string[] | null;
}

interface Props {
  testimonials: Testimonial[];
}

function TabIconsSlider({ images }: { images: string[] }) {
  const list = images.length > 0 ? images : DEFAULT_SLIDER_IMAGES;
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % list.length), 2500);
    return () => clearInterval(t);
  }, [list.length]);
  return (
    <div className="h-16 flex items-center justify-center overflow-hidden rounded-lg bg-gray-50">
      <Image
        src={list[current]}
        alt=""
        width={64}
        height={64}
        className="w-14 h-14 object-contain transition-opacity duration-500"
      />
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? 'text-primary-500' : 'text-gray-200'}
          aria-hidden
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function CustomersSayCarousel({ testimonials }: Props) {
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
    const cardW = 300;
    el.scrollBy({ left: dir === 'left' ? -cardW : cardW, behavior: 'smooth' });
  }

  if (!testimonials.length) return null;

  return (
    <div className="relative group">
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
        {testimonials.map((t) => (
          <article
            key={t.id}
            className="w-[280px] shrink-0 bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex flex-col"
          >
            <TabIconsSlider images={Array.isArray(t.slider_images) ? t.slider_images : []} />
            <div className="mt-3"><StarRating rating={t.rating} /></div>
            <p className="text-sm font-bold text-gray-900 mt-3 line-clamp-4 flex-1">&ldquo;{t.text}&rdquo;</p>
            <div className="mt-4 flex items-center gap-3">
              {t.avatar_url ? (
                <Image
                  src={t.avatar_url}
                  alt=""
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-semibold text-sm">
                  {t.name.charAt(0)}
                </div>
              )}
              <span className="font-semibold text-gray-900 text-sm">{t.name}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
