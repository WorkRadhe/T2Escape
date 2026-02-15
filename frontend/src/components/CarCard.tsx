import Image from 'next/image';
import Link from 'next/link';

interface CarCardProps {
  car: {
    id: string;
    name: string;
    slug: string;
    city?: string | null;
    vehicle_type?: string | null;
    price: number;
    price_label?: string | null;
    image_url?: string | null;
    featured?: boolean;
  };
}

export default function CarCard({ car }: CarCardProps) {
  const imageUrl = car.image_url || 'https://placehold.co/400x300/e2e8f0/64748b?text=Car';
  const params = new URLSearchParams({ source: 'car' });
  if (car.city) params.set('location', car.city);
  const href = `/query-form?${params.toString()}`;

  return (
    <Link href={href} className="block">
      <article className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow border border-slate-100 group">
      <div className="aspect-[4/3] bg-gray-200 relative">
        <Image
          src={imageUrl}
          alt={car.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
        {car.featured && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-primary-600/90 text-white text-[11px] px-2.5 py-1 rounded-full shadow-sm">
            <span className="text-xs">🔥</span>
            <span className="font-semibold tracking-wide">Hot Deal</span>
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-base md:text-lg text-gray-900 group-hover:text-primary-600 line-clamp-2">
          {car.name}
        </h3>
        <p className="text-xs md:text-sm text-gray-500 mt-1">
          {car.vehicle_type || car.city || ''}
          {car.vehicle_type && car.city ? ` • ${car.city}` : ''}
        </p>
        <p className="text-primary-700 font-bold mt-2">
          from ₹{car.price?.toLocaleString('en-IN')}
          {car.price_label ? ` ${car.price_label}` : ''}
        </p>
      </div>
    </article>
    </Link>
  );
}
