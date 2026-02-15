'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { getVisitorUUID } from '@/lib/visitor';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface HotDealTourCardProps {
  tour: {
    id: string;
    name: string;
    slug: string;
    price: number;
    nights: number;
    days: number;
    image_url?: string | null;
    featured?: boolean;
  };
}

export default function HotDealTourCard({ tour }: HotDealTourCardProps) {
  const router = useRouter();
  const imageUrl = tour.image_url || 'https://placehold.co/400x300/e2e8f0/64748b?text=Tour';

  async function handleClick() {
    try {
      await fetch(`${API_URL}/api/search-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          search_type: 'hot_deal_click',
          payload: {
            tour_id: tour.id,
            tour_slug: tour.slug,
            tour_name: tour.name,
          },
          visitor_uuid: getVisitorUUID(),
        }),
      });
    } catch {
      // non-blocking
    }
    router.push(`/tours/${tour.slug}`);
  }

  return (
    <button type="button" onClick={handleClick} className="block w-full text-left group">
      <article className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow border border-slate-100">
        <div className="aspect-[4/3] bg-gray-200 relative">
          <Image
            src={imageUrl}
            alt={tour.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          {tour.featured && (
            <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-primary-600/90 text-white text-[11px] px-2.5 py-1 rounded-full shadow-sm">
              <span className="text-xs">🔥</span>
              <span className="font-semibold tracking-wide">Hot Deal</span>
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-base md:text-lg text-gray-900 group-hover:text-primary-600 line-clamp-2">
            {tour.name}
          </h3>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {tour.nights} Nights {tour.days} Days
          </p>
          <p className="text-primary-700 font-bold mt-2">
            from ₹{tour.price?.toLocaleString('en-IN')}
          </p>
        </div>
      </article>
    </button>
  );
}
