'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import QueryForm from '@/components/QueryForm';
import TripCostEstimator from '@/components/TripCostEstimator';

const NO_RESULTS_SOURCE: Record<string, string> = {
  tour: 'no_results_tour',
  hotel: 'no_results_hotel',
  ticket: 'no_results_ticket',
  car: 'no_results_car',
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function QueryFormPageClient() {
  const searchParams = useSearchParams();
  const noResults = searchParams.get('no_results') === '1';
  const source = searchParams.get('source') || '';
  const location = searchParams.get('location') || searchParams.get('desired_location') || undefined;
  const sourceType = noResults
    ? (NO_RESULTS_SOURCE[source] || NO_RESULTS_SOURCE.tour)
    : (source === 'ticket' ? 'ticket_search' : source === 'car' ? 'car_search' : 'enquiry');

  const [tours, setTours] = useState<Array<{ id: string; name: string; slug: string; nights: number; destination_id: string; price?: number }>>([]);
  const [selectedTour, setSelectedTour] = useState<typeof tours[0] | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/tours?featured=true&limit=10`)
      .then((res) => res.json())
      .then((data) => {
        const list = (data.data || []).filter((t: { destination_id?: string }) => t.destination_id);
        setTours(list);
        if (list.length > 0) setSelectedTour((prev) => prev || list[0]);
      })
      .catch(() => setTours([]));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Plan Your Trip</h1>
      <p className="text-gray-600 mb-8">
        {noResults
          ? "We currently don't have itinerary for the requirement but don't worry. We are here to cater and give customized solution."
          : "Tell us about your travel preferences and we'll get back with a customized itinerary."}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <QueryForm
            sourceType={sourceType}
            submitLabel={noResults ? 'Submit query' : 'Submit Query'}
            showCaterMessage={noResults}
            successCaterMessage={noResults}
            defaultDesiredLocation={location}
          />
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Trip Cost Estimator</h2>
          <p className="text-sm text-slate-600">
            Get an instant cost estimate for our popular tour packages.
          </p>
          {tours.length > 0 ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select a tour</label>
                <select
                  value={selectedTour?.slug || ''}
                  onChange={(e) => {
                    const t = tours.find((x) => x.slug === e.target.value);
                    setSelectedTour(t || null);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  {tours.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              {selectedTour && (
                <TripCostEstimator
                  tour={selectedTour}
                  destinationId={selectedTour.destination_id}
                  nights={selectedTour.nights}
                  prefilledConfig={{ nights: selectedTour.nights }}
                  showExportButtons={true}
                />
              )}
            </>
          ) : (
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 text-center">
              <p className="text-slate-600 mb-4">Browse our tour packages to see cost estimates.</p>
              <Link
                href="/search"
                className="inline-block bg-primary-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-primary-700"
              >
                View Tours
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
