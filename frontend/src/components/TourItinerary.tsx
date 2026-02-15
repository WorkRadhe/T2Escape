'use client';

import { useState } from 'react';

interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

interface TourItineraryProps {
  itinerary: ItineraryDay[];
}

export default function TourItinerary({ itinerary }: TourItineraryProps) {
  const [openDay, setOpenDay] = useState<number | null>(itinerary.length > 0 ? itinerary[0].day : null);

  if (!itinerary || itinerary.length === 0) return null;

  return (
    <div className="space-y-3">
      {itinerary.map((item) => {
        const isOpen = openDay === item.day;
        return (
          <div key={item.day} className="border rounded-lg overflow-hidden">
            <button
              onClick={() => setOpenDay(isOpen ? null : item.day)}
              className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition text-left"
            >
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-600 text-white text-sm font-bold">
                  {item.day}
                </span>
                <span className="font-semibold text-gray-900">
                  Day {String(item.day).padStart(2, '0')}: {item.title}
                </span>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
            {isOpen && (
              <div className="px-4 py-3 border-t text-gray-700 text-sm leading-relaxed">
                {item.description}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
