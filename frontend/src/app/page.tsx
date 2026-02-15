import HeroSlider from '@/components/HeroSlider';
import HomeTabs from '@/components/HomeTabs';

async function getTours() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/tours?limit=20`, { next: { revalidate: 60 } });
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

export default async function HomePage() {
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

  return (
    <div>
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
