'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { getVisitorUUID } from '@/lib/visitor';
import RoomsGuestsPicker, { type RoomsGuestsConfig } from './RoomsGuestsPicker';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const PRICE_RANGES = [
  { label: 'Any', min: '', max: '' },
  { label: 'Under ₹10,000', min: '', max: '10000' },
  { label: '₹10,000 – ₹25,000', min: '10000', max: '25000' },
  { label: '₹25,000 – ₹50,000', min: '25000', max: '50000' },
  { label: '₹50,000 – ₹1,00,000', min: '50000', max: '100000' },
  { label: 'Above ₹1,00,000', min: '100000', max: '' },
];

interface Destination {
  id: string;
  name: string;
  slug: string;
  location_type: string;
  parent_id: string | null;
}

export default function HomeSearchBar() {
  const router = useRouter();

  // State – tour guests aligned with hotel (RoomsGuestsPicker, ticket variant = adults + children only)
  const [query, setQuery] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [tourGuests, setTourGuests] = useState<RoomsGuestsConfig>({ adults: 2, children: 0 });
  const [priceIdx, setPriceIdx] = useState(0);
  const [showPricePicker, setShowPricePicker] = useState(false);

  // Geolocation (hasGeolocation set after mount to avoid hydration mismatch)
  const [hasGeolocation, setHasGeolocation] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [browserCity, setBrowserCity] = useState<string | null>(null);

  // Autocomplete
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [suggestions, setSuggestions] = useState<Destination[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  // After mount, detect if geolocation is available (avoids SSR/client HTML mismatch)
  useEffect(() => {
    setHasGeolocation(typeof navigator !== 'undefined' && !!navigator.geolocation);
  }, []);

  // Load destinations once
  useEffect(() => {
    fetch(`${API_URL}/api/destinations`)
      .then((r) => r.json())
      .then((json) => setDestinations(json.data || []))
      .catch(() => {});
  }, []);

  // Filter suggestions as user types
  useEffect(() => {
    if (query.trim().length < 1) {
      setSuggestions([]);
      return;
    }
    const q = query.toLowerCase();
    const matched = destinations
      .filter((d) => d.name.toLowerCase().includes(q))
      .slice(0, 8);
    setSuggestions(matched);
  }, [query, destinations]);

  // Close suggestions/price on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
      if (priceRef.current && !priceRef.current.contains(e.target as Node)) {
        setShowPricePicker(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // ─── Detect browser location on first load ───
  useEffect(() => {
    // Try to auto-detect city from browser geolocation (only once)
    if (typeof window === 'undefined' || !navigator.geolocation) return;

    // Check if we already have a cached city
    const cached = sessionStorage.getItem('t2e_browser_city');
    if (cached) {
      setBrowserCity(cached);
      return;
    }

    // Silently try to get position (will prompt user for permission)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          // Reverse-geocode using OpenStreetMap Nominatim (free, no key needed)
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1&zoom=10`,
            { headers: { 'Accept-Language': 'en' } }
          );
          if (!res.ok) return;
          const data = await res.json();
          const addr = data.address || {};
          const city =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.county ||
            addr.state_district ||
            '';
          const state = addr.state || '';
          const label = [city, state].filter(Boolean).join(', ');
          if (label) {
            setBrowserCity(label);
            sessionStorage.setItem('t2e_browser_city', label);
          }
        } catch {
          // ignore reverse geocode failures
        }
      },
      () => {
        // Permission denied or error – silently ignore
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
    );
  }, []);

  // ─── Manual "Use my location" click ───
  const handleDetectLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1&zoom=10`,
            { headers: { 'Accept-Language': 'en' } }
          );
          if (!res.ok) throw new Error('Geocode failed');
          const data = await res.json();
          const addr = data.address || {};
          const city =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.county ||
            addr.state_district ||
            '';
          const state = addr.state || '';
          const label = [city, state].filter(Boolean).join(', ');
          if (label) {
            setQuery(label);
            setBrowserCity(label);
            sessionStorage.setItem('t2e_browser_city', label);
            setShowSuggestions(true); // show matching DB suggestions
          }
        } catch {
          // fallback: use cached city if available
          if (browserCity) setQuery(browserCity);
        } finally {
          setDetectingLocation(false);
        }
      },
      () => {
        setDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [browserCity]);

  function selectDestination(dest: Destination) {
    setQuery(dest.name);
    setShowSuggestions(false);
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();

    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (travelDate) params.set('travel_date', travelDate);
    const totalGuests = tourGuests.adults + (tourGuests.children ?? 0);
    if (totalGuests > 0) {
      params.set('guests', String(totalGuests));
      params.set('adults', String(tourGuests.adults));
      params.set('children', String(tourGuests.children ?? 0));
    }
    const price = PRICE_RANGES[priceIdx];
    if (price.min) params.set('min_price', price.min);
    if (price.max) params.set('max_price', price.max);

    // Log search for analytics + auto-create lead if logged in
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      // Attach auth token so backend can auto-create lead from logged-in user profile
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
      fetch(`${API_URL}/api/tours/search-log`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          visitor_uuid: getVisitorUUID(),
          search_query: query.trim() || null,
          destination: query.trim() || null,
          travel_date: travelDate || null,
          guests: totalGuests > 0 ? totalGuests : null,
          min_price: price.min ? parseFloat(price.min) : null,
          max_price: price.max ? parseFloat(price.max) : null,
          source: 'homepage',
        }),
      }).catch(() => {});
    } catch {
      // Silently fail – don't block search
    }

    router.push(`/search?${params.toString()}`);
  }

  // Location type icon color
  function typeIcon(type: string) {
    switch (type) {
      case 'country':
        return 'text-primary-600';
      case 'state':
        return 'text-green-600';
      case 'city':
        return 'text-purple-600';
      default:
        return 'text-amber-600';
    }
  }

  // Show "Use my location" row when field is focused & empty or browser city available
  const showLocationDetect = showSuggestions && query.trim().length === 0 && hasGeolocation;

  const cardText = 'text-sm font-medium';
  const cardTextSelected = 'text-gray-900';
  const cardTextUnselected = 'text-gray-400';

  return (
    <div className="relative z-20 px-2 max-w-6xl mx-auto">
      <form
        onSubmit={handleSearch}
        autoComplete="on"
        className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-4 md:p-2 flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-0"
      >
        {/* ===== Destination with autocomplete + geolocation ===== */}
        <div className="flex-1 relative">
          <div className="flex items-center gap-2 px-4 py-2 md:border-r border-gray-200">
            <svg
              className="w-5 h-5 text-primary-500 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <input
              ref={inputRef}
              type="search"
              name="destination"
              placeholder={browserCity ? `Near ${browserCity}` : 'Where are you going?'}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              autoComplete="address-level2"
              className={`flex-1 ${cardText} text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent`}
            />
            {/* Detect location button - only after mount to avoid hydration mismatch */}
            {hasGeolocation && (
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detectingLocation}
                className="shrink-0 p-1 rounded-full hover:bg-primary-50 transition group"
                title="Use my current location"
                aria-label="Detect my location"
              >
                {detectingLocation ? (
                  <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg
                    className="w-4 h-4 text-gray-400 group-hover:text-primary-500 transition"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="3" strokeWidth={2} />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 2v3m0 14v3M2 12h3m14 0h3"
                    />
                  </svg>
                )}
              </button>
            )}
          </div>

          {/* Autocomplete dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 max-h-64 overflow-y-auto"
            >
              {suggestions.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => selectDestination(dest)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-primary-50 transition text-left"
                >
                  <svg
                    className={`w-4 h-4 shrink-0 ${typeIcon(dest.location_type)}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{dest.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{dest.location_type}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* "Use my location" when input is focused but empty */}
          {showLocationDetect && suggestions.length === 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50"
            >
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detectingLocation}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition text-left"
              >
                {detectingLocation ? (
                  <div className="w-5 h-5 border-2 border-primary-400 border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <svg
                    className="w-5 h-5 text-primary-500 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="3" strokeWidth={2} />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 2v3m0 14v3M2 12h3m14 0h3"
                    />
                  </svg>
                )}
                <div>
                  <p className="text-sm font-medium text-primary-600">Use my current location</p>
                  {browserCity && (
                    <p className="text-xs text-gray-400">
                      Detected: {browserCity}
                    </p>
                  )}
                </div>
              </button>
              {browserCity && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery(browserCity);
                    setShowSuggestions(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-primary-50 transition text-left border-t border-gray-50"
                >
                  <svg
                    className="w-4 h-4 text-purple-500 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{browserCity}</p>
                    <p className="text-xs text-gray-400">Your detected location</p>
                  </div>
                </button>
              )}
            </div>
          )}
        </div>

        {/* ===== When - Date picker (red icon, clickable; opens native picker) ===== */}
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative bg-white min-w-0 cursor-pointer"
          onClick={() => dateRef.current?.showPicker?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dateRef.current?.showPicker?.(); } }}
          aria-label="Select travel date"
        >
          <svg
            className="w-5 h-5 text-primary-500 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <input
            ref={dateRef}
            type="date"
            name="travel_date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            autoComplete="off"
            className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
            style={{ colorScheme: 'light' }}
            aria-hidden
            tabIndex={-1}
          />
          {!travelDate ? (
            <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
          ) : (
            <span className={`${cardText} ${cardTextSelected}`}>
              {(() => {
                try {
                  const d = new Date(travelDate + 'T12:00:00');
                  if (isNaN(d.getTime())) return travelDate;
                  const day = d.getDate();
                  const month = d.toLocaleString('en', { month: 'short' });
                  const year = d.getFullYear();
                  return `${day}-${month}-${year}`;
                } catch {
                  return travelDate;
                }
              })()}
            </span>
          )}
        </div>

        {/* ===== Guests – no border on guest box ===== */}
        <div className="flex-1 min-w-0 md:border-r border-gray-200">
          <RoomsGuestsPicker
            value={tourGuests}
            onChange={setTourGuests}
            variant="ticket"
            className="border-0 bg-transparent shadow-none"
            noBorder
          />
        </div>

        {/* ===== Price (₹ Rupee) – grey unselected, black selected; full range on one line ===== */}
        <div className="flex-1 relative min-w-[260px] md:min-w-[280px]" ref={priceRef}>
          <button
            type="button"
            onClick={() => setShowPricePicker(!showPricePicker)}
            className="w-full flex items-center gap-2 px-4 py-2 text-left"
          >
            <span className="w-5 h-5 flex items-center justify-center text-primary-500 font-bold text-base shrink-0">
              ₹
            </span>
            <span className={`flex-1 ${cardText} whitespace-nowrap min-w-0 ${priceIdx === 0 ? cardTextUnselected : cardTextSelected}`}>
              {priceIdx === 0 ? 'Budget' : PRICE_RANGES[priceIdx].label}
            </span>
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showPricePicker && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[280px]">
              {PRICE_RANGES.map((range, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPriceIdx(idx);
                    setShowPricePicker(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 ${cardText} whitespace-nowrap hover:bg-primary-50 transition ${
                    priceIdx === idx ? `${cardTextSelected} bg-primary-50` : 'text-gray-500'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ===== Search button ===== */}
        <button
          type="submit"
          className="bg-primary-600 text-white px-8 py-3 rounded-xl text-sm font-bold uppercase tracking-wider hover:bg-primary-700 transition shadow-md shrink-0 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          Search
        </button>
      </form>
    </div>
  );
}
