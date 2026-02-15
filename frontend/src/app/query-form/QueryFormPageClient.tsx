'use client';

import { useSearchParams } from 'next/navigation';
import QueryForm from '@/components/QueryForm';

const NO_RESULTS_SOURCE: Record<string, string> = {
  tour: 'no_results_tour',
  hotel: 'no_results_hotel',
  ticket: 'no_results_ticket',
  car: 'no_results_car',
};

export default function QueryFormPageClient() {
  const searchParams = useSearchParams();
  const noResults = searchParams.get('no_results') === '1';
  const source = searchParams.get('source') || '';
  const location = searchParams.get('location') || searchParams.get('desired_location') || undefined;
  const sourceType = noResults
    ? (NO_RESULTS_SOURCE[source] || NO_RESULTS_SOURCE.tour)
    : (source === 'ticket' ? 'ticket_search' : source === 'car' ? 'car_search' : 'enquiry');

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Plan Your Trip</h1>
      <p className="text-gray-600 mb-8">
        {noResults
          ? "We currently don't have itinerary for the requirement but don't worry. We are here to cater and give customized solution."
          : "Tell us about your travel preferences and we'll get back with a customized itinerary."}
      </p>
      <QueryForm
        sourceType={sourceType}
        submitLabel={noResults ? 'Submit query' : 'Submit Query'}
        showCaterMessage={noResults}
        successCaterMessage={noResults}
        defaultDesiredLocation={location}
      />
    </div>
  );
}
