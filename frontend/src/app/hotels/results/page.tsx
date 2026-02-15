import Link from 'next/link';
import PriceTable from '@/components/PriceTable';
import type { PriceRow } from '@/components/PriceTable';
import NoResultsCaterBlock from '@/components/NoResultsCaterBlock';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function getHotelsSearch(params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  if (params.location) sp.set('location', params.location);
  if (params.destination_id) sp.set('destination_id', params.destination_id);
  if (params.min_star) sp.set('min_star', params.min_star);
  if (params.check_in) sp.set('check_in', params.check_in);
  if (params.check_out) sp.set('check_out', params.check_out);
  if (params.rooms) sp.set('rooms', params.rooms);
  if (params.adults) sp.set('adults', params.adults);
  const res = await fetch(`${API_URL}/api/hotels/search?${sp.toString()}`, { cache: 'no-store' });
  if (!res.ok) return { data: [] };
  return res.json();
}

async function getFeeTypes() {
  const res = await fetch(`${API_URL}/api/config/fee-types?product_type=hotel`, { cache: 'no-store' });
  if (!res.ok) return { data: [] };
  const json = await res.json();
  return json.data || [];
}

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function HotelResultsPage({ searchParams }: Props) {
  const params = await searchParams;
  const [hotelsRes, feeTypes] = await Promise.all([getHotelsSearch(params), getFeeTypes()]);
  const rows: PriceRow[] = (hotelsRes.data || []).map((h: any) => ({
    id: h.id,
    product_type: 'hotel',
    name: h.name || 'Hotel',
    base_price: h.base_price ?? 0,
    fee_breakdown: h.fee_breakdown || [],
    total: h.total ?? h.base_price ?? 0,
  }));
  const feeColumns = (feeTypes || []).map((f: any) => f.name);

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-2">Hotel search results</h1>
      {params.location && (
        <p className="text-gray-600 mb-6">
          Location: {params.location}
          {params.check_in && ` • Check-in: ${params.check_in}`}
          {params.check_out && ` • Check-out: ${params.check_out}`}
        </p>
      )}
      {rows.length > 0 ? (
        <PriceTable rows={rows} feeColumns={feeColumns} />
      ) : (
        <>
          <p className="text-gray-500">No hotels found. Try a different location.</p>
          <NoResultsCaterBlock source="hotel" defaultDesiredLocation={params.location} />
        </>
      )}
      <Link href="/" className="inline-block mt-6 text-primary-600 hover:underline">
        ← Back to home
      </Link>
    </div>
  );
}
