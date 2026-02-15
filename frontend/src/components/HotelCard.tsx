import Image from 'next/image';
import Link from 'next/link';

interface HotelCardProps {
  hotel: {
    id: string;
    name: string;
    slug?: string | null;
    city?: string | null;
    category?: string | null;
    image_url?: string | null;
    base_price?: number;
    total?: number;
  };
}

export default function HotelCard({ hotel }: HotelCardProps) {
  const imageUrl = hotel.image_url || 'https://placehold.co/400x300/e2e8f0/64748b?text=Hotel';
  const price = hotel.total ?? hotel.base_price ?? 0;
  const location = hotel.city || hotel.name || '';
  const href = location ? `/hotels/results?location=${encodeURIComponent(location)}` : '/hotels/results';

  return (
    <Link href={href} className="block">
      <article className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow border border-slate-100 group">
      <div className="aspect-[4/3] bg-gray-200 relative">
        <Image
          src={imageUrl}
          alt={hotel.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-base md:text-lg text-gray-900 group-hover:text-primary-600 line-clamp-2">
          {hotel.name}
        </h3>
        <p className="text-xs md:text-sm text-gray-500 mt-1">
          {hotel.city || hotel.category || ''}
          {hotel.city && hotel.category ? ` • ${hotel.category}` : ''}
        </p>
        {price > 0 && (
          <p className="text-primary-700 font-bold mt-2">
            from ₹{price.toLocaleString('en-IN')}
          </p>
        )}
      </div>
    </article>
    </Link>
  );
}
