'use client';

import { useState, useEffect } from 'react';
import TourCard from './TourCard';

interface RelatedToursProps {
  tourSlug: string;
}

export default function RelatedTours({ tourSlug }: RelatedToursProps) {
  const [tours, setTours] = useState<any[]>([]);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    async function fetchRelated() {
      try {
        const res = await fetch(`${apiUrl}/api/tours/${tourSlug}/related?limit=4`);
        if (res.ok) {
          const json = await res.json();
          setTours(json.data || []);
        }
      } catch {
        // silently fail
      }
    }
    fetchRelated();
  }, [tourSlug, apiUrl]);

  if (tours.length === 0) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">You Might Also Like</h3>
      <div className="space-y-4">
        {tours.map((tour) => (
          <TourCard key={tour.id} tour={tour} />
        ))}
      </div>
    </div>
  );
}
