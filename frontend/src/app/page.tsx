import HeroSlider from '@/components/HeroSlider';
import HomeTabs from '@/components/HomeTabs';
import HomePage from '@/components/pages/HomePage';

async function getTours() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/tours?limit=50`, { next: { revalidate: 60 } });
    if (!res.ok) return { data: [] };
    return res.json();
  } catch {
    return { data: [] };
  }
}

async function getConfig() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/config/public`, { next: { revalidate: 300 } });
    if (!res.ok) return {};
    return res.json();
  } catch {
    return {};
  }
}

async function getTestimonials() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/testimonials/top?limit=20`, { next: { revalidate: 60 } });
    if (!res.ok) return { data: [] };
    return res.json();
  } catch {
    return { data: [] };
  }
}

async function getLowestFlights() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/lowest-flights?featured=true&limit=10`, { next: { revalidate: 60 } });
    if (!res.ok) return { data: [] };
    return res.json();
  } catch {
    return { data: [] };
  }
}

async function getCarRentals() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/car-rentals?featured=true&limit=10`, { next: { revalidate: 60 } });
    if (!res.ok) return { data: [] };
    return res.json();
  } catch {
    return { data: [] };
  }
}

export default async function Page() {
  const [tours, config, testimonialsRes, lowestFlightsRes, carRentalsRes] = await Promise.all([
    getTours(),
    getConfig(),
    getTestimonials(),
    getLowestFlights(),
    getCarRentals(),
  ]);

  const siteName = config.site_name || 'Ticket2Escape';
  const allTours = tours.data || [];
  const hotDeals = allTours.filter((t: any) => t.featured && t.image_url);
  const heroDeals = hotDeals.length > 0 ? hotDeals : allTours.filter((t: any) => t.image_url).slice(0, 5);
  const trendingSearches = Array.isArray(config.hotel_trending_searches)
    ? config.hotel_trending_searches
    : ['Manali', 'Goa', 'Shimla', 'Rishikesh'];
  const testimonials = testimonialsRes?.data || [];
  const lowestFlights = lowestFlightsRes?.data || [];
  const carHotDeals = carRentalsRes?.data || [];

  // Transform tours to match Phase 2.1 component interfaces
  const packagesForPhase21 = allTours.slice(0, 12).map((tour: any) => ({
    id: tour.id?.toString() || Math.random().toString(),
    title: tour.name || 'Untitled Package',
    destination: tour.destination?.name || 'Unknown',
    image: tour.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&h=300&fit=crop',
    duration: tour.duration || 5,
    minPrice: tour.price || 35000,
    maxPrice: tour.price ? Math.floor(tour.price * 1.5) : 60000,
    rating: tour.rating || 4.5,
    reviews: tour.review_count || 0,
    domestic: tour.is_domestic !== false,
    theme: tour.theme || 'adventure',
    tags: tour.tags?.split(',').map((t: string) => t.trim()).slice(0, 3) || ['Popular', 'Verified'],
  }));

  // Featured packages for carousel
  const featuredPackages = packagesForPhase21.filter((p: any) => p.duration >= 4 && p.reviews > 0).slice(0, 6);

  return (
    <div className="w-full">
      {/* Existing Homepage Structure - PRESERVED */}
      <HeroSlider
        deals={heroDeals}
        siteName={siteName}
        fallbackImage="/hero-bg.png"
      />
      <HomeTabs
        defaultTab="tour"
        tours={allTours}
        siteName={siteName}
        trendingSearches={trendingSearches}
        testimonials={testimonials}
        lowestFlights={lowestFlights}
        carHotDeals={carHotDeals}
      />
    </div>
  );
}
