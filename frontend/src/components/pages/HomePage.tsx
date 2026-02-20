'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Hero from '@/components/Hero';
import ThemeQuickFilters, { ThemeType } from '@/components/ThemeQuickFilters';
import FeaturedPackagesCarousel, { Package } from '@/components/FeaturedPackagesCarousel';
import PackageGrid, { GridPackage } from '@/components/PackageGrid';
import { Button } from '@/components/ui/Button';

interface HomePageProps {
  tours: GridPackage[];
  featuredPackages: Package[];
  siteName: string;
}

export default function HomePage({ tours, featuredPackages, siteName }: HomePageProps) {
  const router = useRouter();
  const [selectedTheme, setSelectedTheme] = useState<ThemeType | null>(null);

  // Filter packages by selected theme
  const filteredFeaturedPackages = selectedTheme
    ? featuredPackages.filter((pkg) => {
        if (!pkg.theme) return false;
        return (
          pkg.theme.toLowerCase().replace(/\s+/g, '') ===
          selectedTheme.toLowerCase().replace(/\s+/g, '')
        );
      })
    : featuredPackages;

  const filteredAllPackages = selectedTheme
    ? tours.filter((pkg) => {
        if (!pkg.theme) return false;
        return (
          pkg.theme.toLowerCase().replace(/\s+/g, '') ===
          selectedTheme.toLowerCase().replace(/\s+/g, '')
        );
      })
    : tours;

  const handlePackageClick = (packageId: string) => {
    router.push(`/tours/${packageId}`);
  };

  const handleWishlistClick = (packageId: string) => {
    // TODO: Implement wishlist functionality in Phase 4
    // For now, just log the action
    console.log('Added to wishlist:', packageId);
    // In Phase 4, this will:
    // 1. Check if user is logged in
    // 2. Add package to their wishlist via API
    // 3. Show toast notification
    // 4. Update UI state
  };

  const handleThemeChange = (theme: ThemeType | null) => {
    setSelectedTheme(theme);
    // Optionally scroll to packages section
    setTimeout(() => {
      document.getElementById('packages-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Hero slides using featured packages or fallback
  const heroSlides = (featuredPackages.length > 0 ? featuredPackages : tours)
    .slice(0, 3)
    .map((pkg, idx) => ({
      id: `hero-${idx}`,
      title: `Discover ${pkg.destination}`,
      subtitle: pkg.title || 'Explore this amazing destination with our curated packages',
      backgroundImage: pkg.image,
      badge: idx === 0 ? '🎉 Special Offers' : undefined,
      cta: {
        label: 'Explore Packages',
        href: '/tours',
      },
    }));

  return (
    <main className="w-full">
      {/* ============================================================ */}
      {/* HERO SECTION */}
      {/* ============================================================ */}
      {heroSlides.length > 0 && (
        <Hero
          slides={heroSlides}
          autoPlay={true}
          autoPlayInterval={5000}
        />
      )}

      {/* ============================================================ */}
      {/* THEME QUICK FILTERS SECTION */}
      {/* ============================================================ */}
      <section className="w-full py-12 sm:py-16 px-6 sm:px-12 lg:px-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Find Your Perfect Trip Type
            </h2>
            <p className="text-lg text-gray-600">
              Browse packages curated for your travel style and preferences
            </p>
          </div>

          {/* Theme Filters */}
          <ThemeQuickFilters
            variant="horizontal"
            selectedTheme={selectedTheme}
            onThemeChange={handleThemeChange}
            showDescription={false}
          />

          {/* Selected Theme Info */}
          {selectedTheme && (
            <div className="mt-6 p-4 bg-primary-50 border-l-4 border-primary-500 rounded-md">
              <p className="text-primary-700 text-sm">
                ✨ Showing{' '}
                <span className="font-semibold">
                  {selectedTheme
                    .split(/(?=[A-Z])/)
                    .join(' ')
                    .toLowerCase()}
                </span>{' '}
                packages only.{' '}
                <button
                  onClick={() => handleThemeChange(null)}
                  className="ml-2 text-primary-600 font-semibold hover:text-primary-700 underline"
                >
                  Clear filter
                </button>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* FEATURED PACKAGES CAROUSEL SECTION */}
      {/* ============================================================ */}
      {filteredFeaturedPackages.length > 0 && (
        <FeaturedPackagesCarousel
          packages={filteredFeaturedPackages}
          title="Featured Packages"
          subtitle="Handpicked travel experiences with exceptional value and reviews"
          onPackageClick={handlePackageClick}
          onWishlistClick={handleWishlistClick}
        />
      )}

      {/* ============================================================ */}
      {/* ALL PACKAGES GRID SECTION */}
      {/* ============================================================ */}
      <section id="packages-section" className="w-full bg-gray-50">
        <div className="px-6 sm:px-12 lg:px-20 pt-12 sm:pt-16">
          <div className="max-w-7xl mx-auto mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              All Packages
            </h2>
            <p className="text-lg text-gray-600">
              Explore our complete collection of travel experiences
            </p>
          </div>
        </div>

        <PackageGrid
          packages={filteredAllPackages}
          showFilters={true}
          onPackageClick={handlePackageClick}
          onWishlistClick={handleWishlistClick}
        />
      </section>

      {/* ============================================================ */}
      {/* CTA SECTION */}
      {/* ============================================================ */}
      <section className="w-full py-16 sm:py-20 px-6 sm:px-12 lg:px-20 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg text-primary-100 mb-8">
            Let our travel experts help you plan the perfect getaway. Browse packages, compare
            prices, or contact us for custom itineraries tailored to your dreams.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/tours')}
              className="text-lg font-semibold"
            >
              Browse All Packages
            </Button>
            <button
              onClick={() => router.push('/contact')}
              className="px-8 py-3 border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition-all duration-200"
            >
              Contact Our Experts
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* STATS SECTION (OPTIONAL) */}
      {/* ============================================================ */}
      <section className="w-full py-12 sm:py-16 px-6 sm:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {/* Packages */}
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-primary-600 mb-2">
                {tours.length}+
              </div>
              <p className="text-gray-600 text-lg">Travel Packages</p>
            </div>

            {/* Travelers */}
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-primary-600 mb-2">
                10K+
              </div>
              <p className="text-gray-600 text-lg">Happy Travelers</p>
            </div>

            {/* Destinations */}
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-primary-600 mb-2">
                100+
              </div>
              <p className="text-gray-600 text-lg">Destinations</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
