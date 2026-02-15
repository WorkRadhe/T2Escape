import TourCard from '@/components/TourCard';
import SearchFilters from '@/components/SearchFilters';
import NoResultsCaterBlock from '@/components/NoResultsCaterBlock';

async function getTours(searchParams: Record<string, string | undefined>) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const params = new URLSearchParams();
  if (searchParams.destination) params.set('destination_id', searchParams.destination);
  if (searchParams.q) params.set('q', searchParams.q);
  if (searchParams.featured) params.set('featured', searchParams.featured);
  if (searchParams.sort) params.set('sort', searchParams.sort);
  if (searchParams.min_price) params.set('min_price', searchParams.min_price);
  if (searchParams.max_price) params.set('max_price', searchParams.max_price);
  params.set('limit', '30');

  const res = await fetch(`${apiUrl}/api/tours?${params}`, { next: { revalidate: 30 } });
  if (!res.ok) return { data: [], count: 0 };
  return res.json();
}

async function getDestinations() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const res = await fetch(`${apiUrl}/api/destinations`, { next: { revalidate: 300 } });
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const [tours, destinations] = await Promise.all([
    getTours(searchParams),
    getDestinations(),
  ]);

  const query = searchParams.q;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">
        {query ? `Results for "${query}"` : 'Search Tours'}
      </h1>
      <p className="text-gray-500 text-sm mb-8">
        {tours.count ?? tours.data?.length ?? 0} tours found
        {searchParams.min_price || searchParams.max_price
          ? ` · Price: ${searchParams.min_price ? `₹${Number(searchParams.min_price).toLocaleString('en-IN')}` : '₹0'} – ${searchParams.max_price ? `₹${Number(searchParams.max_price).toLocaleString('en-IN')}` : 'any'}`
          : ''}
      </p>

      <div className="flex gap-8">
        <aside className="hidden md:block w-64 shrink-0">
          <div className="bg-gray-50 rounded-xl p-5 sticky top-24 border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Filters</h3>
            <SearchFilters destinations={destinations.data || []} />
          </div>
        </aside>

        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(tours.data || []).map((tour: any) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
          {(tours.data?.length === 0) && (
            <div className="space-y-8">
              <div className="text-center py-8">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-gray-500 text-lg font-medium">No tours found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or search terms</p>
              </div>
              <NoResultsCaterBlock source="tour" defaultDesiredLocation={query || searchParams.destination} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
