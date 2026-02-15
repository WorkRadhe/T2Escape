'use client';

import QueryForm from './QueryForm';

const SOURCE_MAP: Record<string, string> = {
  tour: 'no_results_tour',
  hotel: 'no_results_hotel',
  ticket: 'no_results_ticket',
  car: 'no_results_car',
};

interface NoResultsCaterBlockProps {
  source: 'tour' | 'hotel' | 'ticket' | 'car';
  defaultDesiredLocation?: string;
}

export default function NoResultsCaterBlock({ source, defaultDesiredLocation }: NoResultsCaterBlockProps) {
  const sourceType = SOURCE_MAP[source] || 'no_results_tour';
  return (
    <div className="max-w-2xl mx-auto py-8">
      <QueryForm
        sourceType={sourceType}
        submitLabel="Submit query"
        showCaterMessage
        successCaterMessage
        defaultDesiredLocation={defaultDesiredLocation}
      />
    </div>
  );
}
