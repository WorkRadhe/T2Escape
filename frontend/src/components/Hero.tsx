'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  backgroundImage: string;
  cta: {
    label: string;
    href?: string;
  };
  badge?: string;
}

interface HeroProps {
  slides: HeroSlide[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export default function Hero({
  slides,
  autoPlay = true,
  autoPlayInterval = 5000,
}: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [isAutoPlaying, slides.length, autoPlayInterval]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    // Resume autoplay after 10 seconds of no interaction
    setTimeout(() => setIsAutoPlaying(autoPlay), 10000);
  };

  const nextSlide = () => {
    goToSlide((currentSlide + 1) % slides.length);
  };

  const prevSlide = () => {
    goToSlide((currentSlide - 1 + slides.length) % slides.length);
  };

  if (slides.length === 0) {
    return <div className="w-full h-96 bg-gray-200 rounded-lg" />;
  }

  const slide = slides[currentSlide];

  return (
    <div className="relative w-full h-screen max-h-[600px] overflow-hidden rounded-lg">
      {/* Slide Container */}
      <div className="relative w-full h-full">
        {slides.map((item, index) => (
          <div
            key={item.id}
            className={cn(
              'absolute inset-0 transition-opacity duration-700 ease-in-out',
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            )}
          >
            {/* Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url('${item.backgroundImage}')`,
              }}
            >
              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />
            </div>

            {/* Content */}
            <div className="relative h-full flex items-center px-6 sm:px-12 lg:px-20">
              <div className="max-w-2xl animate-slideInUp">
                {/* Badge */}
                {item.badge && (
                  <div className="mb-4">
                    <span className="inline-block px-4 py-2 bg-primary-500 text-white text-sm font-semibold rounded-full">
                      {item.badge}
                    </span>
                  </div>
                )}

                {/* Title */}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
                  {item.title}
                </h1>

                {/* Subtitle */}
                <p className="text-lg sm:text-xl text-gray-200 mb-8 max-w-xl leading-relaxed">
                  {item.subtitle}
                </p>

                {/* CTA Button */}
                <Button
                  size="lg"
                  className="text-lg font-semibold shadow-lg hover:shadow-primary-lg"
                >
                  {item.cta.label}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-6 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
          >
            <ChevronLeft size={28} />
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-6 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
          >
            <ChevronRight size={28} />
          </button>
        </>
      )}

      {/* Dot Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex gap-3">
          {slides.map((_, index) => (
            <button
              key={`dot-${index}`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={cn(
                'h-3 rounded-full transition-all duration-300',
                index === currentSlide
                  ? 'bg-primary-500 w-8'
                  : 'bg-white/50 w-3 hover:bg-white/70'
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
