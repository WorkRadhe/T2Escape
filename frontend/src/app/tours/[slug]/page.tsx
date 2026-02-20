import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import TourImageGallery from '@/components/TourImageGallery';
import TourQuickInfo from '@/components/TourQuickInfo';
import TourContentTabs from '@/components/TourContentTabs';
import TourMapSection from '@/components/TourMapSection';
import TourReviews from '@/components/TourReviews';
import TourEnquirySidebar from '@/components/TourEnquirySidebar';
import RelatedTours from '@/components/RelatedTours';

async function getTour(slug: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const res = await fetch(`${apiUrl}/api/tours/${slug}`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const tour = await getTour(params.slug);
  if (!tour) return { title: 'Tour Not Found' };

  return {
    title: `${tour.name} | Ticket2Escape`,
    description: tour.short_description || tour.overview || tour.description || '',
    openGraph: {
      title: tour.name,
      description: tour.short_description || tour.overview || '',
      images: tour.image_url ? [{ url: tour.image_url }] : [],
    },
  };
}

export default async function TourDetailPage({ params }: { params: { slug: string } }) {
  const tour = await getTour(params.slug);
  if (!tour) notFound();

  const heroImage = tour.image_url || 'https://placehold.co/800x400/e2e8f0/64748b?text=Tour';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link href="/search" className="hover:text-primary-600">Tours</Link>
        <span>/</span>
        <span className="text-gray-900">{tour.name}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* ===== MAIN CONTENT (left) ===== */}
        <div className="flex-1 min-w-0 space-y-8">
          {/* Image Gallery */}
          <TourImageGallery
            heroImage={heroImage}
            tourName={tour.name}
            images={tour.tour_images || []}
          />

          {/* Title + Price */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{tour.name}</h1>
              {tour.featured && (
                <span className="inline-block mt-2 bg-primary-100 text-primary-700 text-xs font-semibold px-2 py-1 rounded">
                  Featured
                </span>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm text-gray-500">Starting from</p>
              <p className="text-2xl font-bold text-primary-600">
                ₹{tour.price?.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Quick Info Bar */}
          <TourQuickInfo
            nights={tour.nights}
            days={tour.days}
            tourType={tour.tour_type}
            groupSize={tour.group_size}
            languages={tour.languages}
            googleRating={tour.google_rating}
            googleRatingCount={tour.google_rating_count}
            locationLabel={tour.location_label}
          />

          {/* Tabbed Content */}
          <TourContentTabs
            overview={tour.overview}
            description={tour.description}
            highlights={tour.highlights}
            itinerary={tour.itinerary}
            inclusions={tour.inclusions}
            exclusions={tour.exclusions}
            tour={
              tour.destination_id
                ? {
                    id: tour.id,
                    name: tour.name,
                    slug: tour.slug,
                    nights: tour.nights,
                    destination_id: tour.destination_id,
                    price: tour.price,
                  }
                : null
            }
          />

          {/* Map Section */}
          <TourMapSection
            locations={tour.tour_locations || []}
            locationLabel={tour.location_label}
          />

          {/* Reviews */}
          <TourReviews tourSlug={params.slug} />
        </div>

        {/* ===== SIDEBAR (right, desktop) ===== */}
        <aside className="w-full lg:w-80 shrink-0 space-y-6">
          <div className="lg:sticky lg:top-24">
            {/* Enquiry form */}
            <TourEnquirySidebar
              price={tour.price}
              tourName={tour.name}
              tourId={tour.id}
            />

            {/* Related tours */}
            <div className="mt-6">
              <RelatedTours tourSlug={params.slug} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
