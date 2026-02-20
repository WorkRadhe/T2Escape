'use client';

import { useState } from 'react';
import TourItinerary from './TourItinerary';
import TourInclusionsExclusions from './TourInclusionsExclusions';
import TripCostEstimator from './TripCostEstimator';

interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

interface TourForEstimator {
  id: string;
  name: string;
  slug: string;
  nights: number;
  destination_id: string;
  price?: number;
}

interface TourContentTabsProps {
  overview?: string | null;
  description?: string | null;
  highlights?: string[] | null;
  itinerary?: ItineraryDay[] | null;
  inclusions?: string[] | null;
  exclusions?: string[] | null;
  tour?: TourForEstimator | null;
}

type TabId = 'overview' | 'highlights' | 'itinerary' | 'inclusions' | 'cost-estimator';

export default function TourContentTabs({
  overview,
  description,
  highlights,
  itinerary,
  inclusions,
  exclusions,
  tour,
}: TourContentTabsProps) {
  const overviewText = overview || description;

  // Build tabs dynamically: only show tabs that have data
  const tabs: { id: TabId; label: string }[] = [];
  if (overviewText) tabs.push({ id: 'overview', label: 'Overview' });
  if (highlights && highlights.length > 0) tabs.push({ id: 'highlights', label: 'Highlights' });
  if (itinerary && itinerary.length > 0) tabs.push({ id: 'itinerary', label: 'Itinerary' });
  if ((inclusions && inclusions.length > 0) || (exclusions && exclusions.length > 0)) {
    tabs.push({ id: 'inclusions', label: 'Included / Excluded' });
  }
  if (tour?.destination_id) tabs.push({ id: 'cost-estimator', label: 'Cost Estimator' });

  const [activeTab, setActiveTab] = useState<TabId>(tabs[0]?.id || 'overview');

  if (tabs.length === 0) return null;

  return (
    <div>
      {/* Tab headers */}
      <div className="flex border-b overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="py-5">
        {activeTab === 'overview' && overviewText && (
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
            {overviewText.split('\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        )}

        {activeTab === 'highlights' && highlights && highlights.length > 0 && (
          <ul className="space-y-2">
            {highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-primary-600 mt-0.5 shrink-0">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        )}

        {activeTab === 'itinerary' && itinerary && itinerary.length > 0 && (
          <TourItinerary itinerary={itinerary} />
        )}

        {activeTab === 'inclusions' && (
          <TourInclusionsExclusions
            inclusions={inclusions || []}
            exclusions={exclusions || []}
          />
        )}

        {activeTab === 'cost-estimator' && tour?.destination_id && (
          <TripCostEstimator
            tour={{
              id: tour.id,
              name: tour.name,
              slug: tour.slug,
              nights: tour.nights,
              destination_id: tour.destination_id,
              price: tour.price,
            }}
            destinationId={tour.destination_id}
            nights={tour.nights}
            prefilledConfig={{ nights: tour.nights }}
            showExportButtons={true}
          />
        )}
      </div>
    </div>
  );
}
