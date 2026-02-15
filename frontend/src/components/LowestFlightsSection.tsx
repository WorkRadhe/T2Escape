'use client';

import Link from 'next/link';

interface FlightDeal {
  id: string;
  origin: string;
  origin_code?: string | null;
  destination: string;
  destination_code?: string | null;
  flight_date: string;
  price: number;
  travel_type?: string;
  class?: string | null;
}

interface Props {
  flights: FlightDeal[];
}

function formatDate(d: string) {
  if (!d) return '';
  try {
    const date = new Date(d + 'T12:00:00');
    if (isNaN(date.getTime())) return d;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return d;
  }
}

export default function LowestFlightsSection({ flights }: Props) {
  if (!flights?.length) return null;

  return (
    <section className="py-14 px-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="text-2xl">✈️</span>
        <h2 className="text-3xl font-bold text-gray-900">Lowest Flights</h2>
        <span className="text-2xl">✈️</span>
      </div>
      <p className="text-center text-gray-500 mb-8 text-sm">
        Best fares from and to popular destinations
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {flights.map((f) => {
          const params = new URLSearchParams({ source: 'ticket' });
          const route = `${f.origin_code || f.origin} to ${f.destination_code || f.destination}`;
          params.set('location', route);
          return (
            <Link key={f.id} href={`/query-form?${params.toString()}`} className="block">
              <article className="bg-white rounded-2xl shadow-md p-4 hover:shadow-lg transition-shadow border border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {f.origin_code || f.origin} → {f.destination_code || f.destination}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {formatDate(f.flight_date)}
                      {f.class ? ` • ${f.class}` : ''}
                    </p>
                  </div>
                  <p className="text-primary-700 font-bold shrink-0">
                    from ₹{Number(f.price).toLocaleString('en-IN')}
                  </p>
                </div>
              </article>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
