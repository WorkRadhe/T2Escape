'use client';

import { useEffect, useRef, useState } from 'react';

interface TourLocation {
  label: string;
  lat: number;
  lng: number;
  day?: number;
  map_url?: string;
}

interface TourMapSectionProps {
  locations: TourLocation[];
  locationLabel?: string | null;
}

export default function TourMapSection({ locations, locationLabel }: TourMapSectionProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  // Lazy load
  useEffect(() => {
    if (!mapRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);

  if (!locations || locations.length === 0) return null;

  const locationsWithDay = locations.map((loc, idx) => ({
    ...loc,
    day: loc.day ?? idx + 1,
  }));

  // Deduplicate by lat/lng for map pins
  const uniqueLocations = locations.filter(
    (loc, idx, arr) =>
      arr.findIndex((l) => l.lat === loc.lat && l.lng === loc.lng) === idx
  );

  // Build embed URL
  let embedUrl: string;

  if (apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY') {
    // --- Google Maps Embed API (with API key) ---
    // Use lat,lng for all points so pins render reliably at each stop
    if (uniqueLocations.length === 1) {
      // Single location: use place mode
      embedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${uniqueLocations[0].lat},${uniqueLocations[0].lng}&zoom=10`;
    } else {
      // Multiple locations: use directions mode with waypoints as coordinates
      // Using lat,lng ensures pins display at origin, destination, and each waypoint
      const origin = `${uniqueLocations[0].lat},${uniqueLocations[0].lng}`;
      const destination = `${uniqueLocations[uniqueLocations.length - 1].lat},${uniqueLocations[uniqueLocations.length - 1].lng}`;
      const waypoints =
        uniqueLocations.length > 2
          ? uniqueLocations
              .slice(1, -1)
              .map((l) => `${l.lat},${l.lng}`)
              .join('|')
          : '';

      embedUrl = `https://www.google.com/maps/embed/v1/directions?key=${apiKey}&origin=${origin}&destination=${destination}${
        waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ''
      }&mode=driving`;
    }
  } else {
    // --- Fallback: free embed (single pin at center) ---
    const avgLat = uniqueLocations.reduce((s, l) => s + l.lat, 0) / uniqueLocations.length;
    const avgLng = uniqueLocations.reduce((s, l) => s + l.lng, 0) / uniqueLocations.length;
    const latSpan = Math.max(...uniqueLocations.map((l) => l.lat)) - Math.min(...uniqueLocations.map((l) => l.lat));
    const lngSpan = Math.max(...uniqueLocations.map((l) => l.lng)) - Math.min(...uniqueLocations.map((l) => l.lng));
    const maxSpan = Math.max(latSpan, lngSpan);
    let zoom = 7;
    if (maxSpan < 1) zoom = 10;
    else if (maxSpan < 3) zoom = 8;
    else if (maxSpan < 6) zoom = 7;
    else zoom = 5;
    embedUrl = `https://maps.google.com/maps?q=${avgLat},${avgLng}&z=${zoom}&output=embed`;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold">Tour Locations</h3>

      {locationLabel && (
        <p className="text-sm text-gray-500 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          {locationLabel}
        </p>
      )}

      {/* Map embed with all pins (lazy loaded) */}
      <div ref={mapRef} className="rounded-xl overflow-hidden border bg-gray-100" style={{ height: 400 }}>
        {isVisible && (
          <iframe
            src={embedUrl}
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Tour locations map"
          />
        )}
      </div>

      {/* Horizontal scrollable location chips with day numbers and red pin */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {locationsWithDay.map((loc, idx) => (
          <a
            key={idx}
            href={loc.map_url || `https://maps.google.com/?q=${loc.lat},${loc.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-white border border-gray-200 hover:border-primary-400 hover:bg-primary-50 rounded-lg px-3 py-2 shrink-0 transition shadow-sm"
          >
            {/* Red pin with day number on top */}
            <div className="relative flex flex-col items-center shrink-0">
              <div className="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-6 h-6 text-red-500"
                >
                  <path
                    fillRule="evenodd"
                    d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold text-white bg-red-600 rounded-full border-2 border-white shadow-sm">
                  {loc.day}
                </span>
              </div>
            </div>
            <span className="font-medium text-sm text-gray-800 whitespace-nowrap">{loc.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
