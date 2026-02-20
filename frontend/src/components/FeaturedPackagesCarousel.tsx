'use client';

import React, { useRef, useState } from 'react';
import { cn, formatPrice, formatPriceRange } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ChevronLeft, ChevronRight, Heart, MapPin, Calendar, Users } from 'lucide-react';

export interface Package {
  id: string;
  title: string;
  destination: string;
  image: string;
  duration: number; // in days
  minPrice: number;
  maxPrice: number;
  rating: number;
  reviews: number;
  isFeatured?: boolean;
  theme?: string;
  minPax?: number;
  maxPax?: number;
  bestFor?: string;
}

interface FeaturedPackagesCarouselProps {
  packages: Package[];
  onPackageClick?: (packageId: string) => void;
  onWishlistClick?: (packageId: string) => void;
  title?: string;
  subtitle?: string;
}

export default function FeaturedPackagesCarousel({
  packages,
  onPackageClick,
  onWishlistClick,
  title = 'Featured Packages',
  subtitle = 'Hand-picked experiences for your next adventure',
}: FeaturedPackagesCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [wishlisted, setWishlisted] = useState<Set<string>>(new Set());

  const checkScroll = () => {
    if (!scrollContainerRef.current) return;

    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  React.useEffect(() => {
    checkScroll();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);

      return () => {
        container.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;

    const scrollAmount = 320; // Approximate card width + gap
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleWishlistClick = (packageId: string) => {
    const newWishlisted = new Set(wishlisted);
    if (newWishlisted.has(packageId)) {
      newWishlisted.delete(packageId);
    } else {
      newWishlisted.add(packageId);
    }
    setWishlisted(newWishlisted);
    onWishlistClick?.(packageId);
  };

  if (packages.length === 0) {
    return (
      <div className="w-full py-12 text-center">
        <p className="text-gray-600 text-lg">No featured packages available</p>
      </div>
    );
  }

  return (
    <section className="w-full py-12 sm:py-16 px-6 sm:px-12 lg:px-20">
      {/* Header */}
      <div className="mb-12">
        <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3">
          {title}
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl">
          {subtitle}
        </p>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Scroll Buttons */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute -left-6 lg:-left-12 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-primary-500 text-white hover:bg-primary-600 transition-all duration-200 shadow-lg hover:shadow-primary-lg"
            aria-label="Scroll left"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute -right-6 lg:-right-12 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-primary-500 text-white hover:bg-primary-600 transition-all duration-200 shadow-lg hover:shadow-primary-lg"
            aria-label="Scroll right"
          >
            <ChevronRight size={24} />
          </button>
        )}

        {/* Cards Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto scroll-smooth pb-4"
          style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
        >
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              hoverable
              featured={pkg.isFeatured}
              className="flex-shrink-0 w-full sm:w-80 overflow-hidden cursor-pointer transition-all duration-200"
              onClick={() => onPackageClick?.(pkg.id)}
            >
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden bg-gray-200">
                <img
                  src={pkg.image}
                  alt={pkg.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                {/* Rating Badge */}
                <div className="absolute top-4 right-4 bg-white rounded-lg px-3 py-1 shadow-md">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">★</span>
                    <span className="font-bold text-gray-900">{pkg.rating}</span>
                    <span className="text-xs text-gray-600">({pkg.reviews})</span>
                  </div>
                </div>

                {/* Wishlist Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWishlistClick(pkg.id);
                  }}
                  className={cn(
                    'absolute bottom-4 right-4 p-2 rounded-full transition-all duration-200 shadow-md',
                    wishlisted.has(pkg.id)
                      ? 'bg-primary-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  )}
                >
                  <Heart
                    size={20}
                    fill={wishlisted.has(pkg.id) ? 'currentColor' : 'none'}
                  />
                </button>

                {/* Theme Badge */}
                {pkg.theme && (
                  <div className="absolute top-4 left-4">
                    <Badge variant="primary" className="text-xs">
                      {pkg.theme}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Content */}
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900 line-clamp-2">
                  {pkg.title}
                </CardTitle>
              </CardHeader>

              <CardContent>
                {/* Destination */}
                <div className="flex items-center gap-2 text-gray-600 mb-4">
                  <MapPin size={16} className="text-primary-500 flex-shrink-0" />
                  <span className="text-sm">{pkg.destination}</span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* Duration */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar size={16} className="text-primary-500 flex-shrink-0" />
                    <span>{pkg.duration} days</span>
                  </div>

                  {/* PAX */}
                  {pkg.minPax && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users size={16} className="text-primary-500 flex-shrink-0" />
                      <span>{pkg.minPax}-{pkg.maxPax} people</span>
                    </div>
                  )}
                </div>

                {/* Best For Tag */}
                {pkg.bestFor && (
                  <div className="mb-4 inline-block">
                    <Badge variant="secondary" className="text-xs">
                      Best for {pkg.bestFor}
                    </Badge>
                  </div>
                )}
              </CardContent>

              {/* Footer with Price and CTA */}
              <CardFooter className="flex-col gap-3 pt-0 border-t border-gray-100">
                {/* Price */}
                <div className="w-full">
                  <p className="text-xs text-gray-600 mb-1">Starting from</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {formatPrice(pkg.minPrice)}
                  </p>
                  {pkg.maxPrice > pkg.minPrice && (
                    <p className="text-xs text-gray-500">
                      up to {formatPrice(pkg.maxPrice)}
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                <Button
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPackageClick?.(pkg.id);
                  }}
                >
                  View Details
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
