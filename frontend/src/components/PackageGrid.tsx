'use client';

import React, { useState, useMemo } from 'react';
import { cn, formatPrice } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Heart, MapPin, Calendar, Users, ChevronDown } from 'lucide-react';

export interface GridPackage {
  id: string;
  title: string;
  destination: string;
  image: string;
  duration: number;
  minPrice: number;
  maxPrice: number;
  rating: number;
  reviews: number;
  theme?: string;
  domestic?: boolean; // true = domestic, false = international
  minPax?: number;
  maxPax?: number;
  tags?: string[];
}

type SortOption = 'price-low' | 'price-high' | 'rating' | 'newest';

interface PackageGridProps {
  packages: GridPackage[];
  onPackageClick?: (packageId: string) => void;
  onWishlistClick?: (packageId: string) => void;
  showFilters?: boolean;
}

export default function PackageGrid({
  packages,
  onPackageClick,
  onWishlistClick,
  showFilters = true,
}: PackageGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('price-low');
  const [domesticFilter, setDomesticFilter] = useState<'all' | 'domestic' | 'international'>('all');
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [wishlisted, setWishlisted] = useState<Set<string>>(new Set());

  // Filter and sort packages
  const filteredAndSortedPackages = useMemo(() => {
    let result = [...packages];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (pkg) =>
          pkg.title.toLowerCase().includes(query) ||
          pkg.destination.toLowerCase().includes(query)
      );
    }

    // Domestic/International filter
    if (domesticFilter !== 'all') {
      result = result.filter((pkg) =>
        domesticFilter === 'domestic' ? pkg.domestic : !pkg.domestic
      );
    }

    // Price range filter
    result = result.filter((pkg) => pkg.minPrice >= priceRange[0] && pkg.minPrice <= priceRange[1]);

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.minPrice - b.minPrice;
        case 'price-high':
          return b.minPrice - a.minPrice;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          // Assuming newer packages come later in the array
          return packages.indexOf(b) - packages.indexOf(a);
        default:
          return 0;
      }
    });

    return result;
  }, [packages, searchQuery, sortBy, domesticFilter, priceRange]);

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

  const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Top Rated' },
    { value: 'newest', label: 'Newest' },
  ];

  return (
    <div className="w-full py-12 sm:py-16 px-6 sm:px-12 lg:px-20">
      {/* Filters Section */}
      {showFilters && (
        <div className="mb-12 space-y-6">
          {/* Search Bar */}
          <Input
            placeholder="Search destinations or package names..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<span>🔍</span>}
            className="max-w-2xl"
          />

          {/* Filter Row */}
          <div className="flex flex-wrap gap-4 items-center">
            {/* D/I Filter */}
            <div className="flex gap-2">
              {[
                { value: 'all' as const, label: 'All' },
                { value: 'domestic' as const, label: 'Domestic' },
                { value: 'international' as const, label: 'International' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setDomesticFilter(option.value)}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium transition-all duration-200',
                    domesticFilter === option.value
                      ? 'bg-primary-500 text-white shadow-primary'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200"
              >
                {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
                <ChevronDown size={16} />
              </button>

              {showSortDropdown && (
                <div className="absolute top-full mt-2 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value);
                        setShowSortDropdown(false);
                      }}
                      className={cn(
                        'block w-full text-left px-4 py-2 first:rounded-t-lg last:rounded-b-lg hover:bg-gray-50 transition-colors duration-150',
                        sortBy === option.value && 'bg-primary-50 text-primary-700 font-semibold'
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Results Count */}
          <p className="text-gray-600 text-sm">
            Showing {filteredAndSortedPackages.length} of {packages.length} packages
          </p>
        </div>
      )}

      {/* Grid */}
      {filteredAndSortedPackages.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredAndSortedPackages.map((pkg) => (
            <Card
              key={pkg.id}
              hoverable
              className="overflow-hidden flex flex-col h-full transition-all duration-200"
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                {/* Top Right Badges */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                  {/* Rating Badge */}
                  <div className="bg-white rounded-lg px-3 py-1 shadow-md">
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
                      'p-2 rounded-full transition-all duration-200 shadow-md',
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
                </div>

                {/* Top Left Theme Badge */}
                {pkg.theme && (
                  <div className="absolute top-4 left-4">
                    <Badge variant="primary" className="text-xs">
                      {pkg.theme}
                    </Badge>
                  </div>
                )}

                {/* D/I Label */}
                <div className="absolute bottom-4 left-4">
                  <Badge
                    variant={pkg.domestic ? 'success' : 'info'}
                    className="text-xs"
                  >
                    {pkg.domestic ? '🇮🇳 Domestic' : '✈️ International'}
                  </Badge>
                </div>
              </div>

              {/* Content */}
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900 line-clamp-2">
                  {pkg.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-grow">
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
                      <span>{pkg.minPax}-{pkg.maxPax}</span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {pkg.tags && pkg.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {pkg.tags.slice(0, 2).map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {pkg.tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{pkg.tags.length - 2} more
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>

              {/* Footer with Price and CTA */}
              <CardFooter className="flex-col gap-3 pt-0 border-t border-gray-100 mt-auto">
                {/* Price */}
                <div className="w-full">
                  <p className="text-xs text-gray-600 mb-1">Starting from</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {formatPrice(pkg.minPrice)}
                  </p>
                </div>

                {/* CTA Button */}
                <Button
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPackageClick?.(pkg.id);
                  }}
                >
                  Explore Package
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-600 text-lg mb-2">No packages found</p>
          <p className="text-gray-500">Try adjusting your filters or search query</p>
        </div>
      )}
    </div>
  );
}
