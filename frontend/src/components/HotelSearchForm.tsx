'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import RoomsGuestsPicker, { defaultHotel, type RoomsGuestsConfig } from './RoomsGuestsPicker';
import { getVisitorUUID } from '@/lib/visitor';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface Destination {
  id: string;
  name: string;
  slug: string;
  location_type: string;
  parent_id: string | null;
}

const STAR_OPTIONS = [
  { value: '', label: 'Any star' },
  { value: '3', label: '3 Star & above' },
  { value: '4', label: '4 Star & above' },
  { value: '5', label: '5 Star' },
];

export default function HotelSearchForm() {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [minStar, setMinStar] = useState('');
  const [roomsGuests, setRoomsGuests] = useState<RoomsGuestsConfig>(defaultHotel);
  const [showStarPicker, setShowStarPicker] = useState(false);
  const checkInRef = useRef<HTMLInputElement>(null);
  const checkOutRef = useRef<HTMLInputElement>(null);

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [suggestions, setSuggestions] = useState<Destination[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/destinations`)
      .then((r) => r.json())
      .then((json) => setDestinations(json.data || []))
      .catch(() => setDestinations([]));
  }, []);

  useEffect(() => {
    if (location.trim().length < 1) {
      setSuggestions([]);
      return;
    }
    const q = location.toLowerCase();
    const matched = destinations
      .filter((d) => d.name.toLowerCase().includes(q))
      .slice(0, 8);
    setSuggestions(matched);
  }, [location, destinations]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
      if (starRef.current && !starRef.current.contains(e.target as Node)) {
        setShowStarPicker(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (checkIn) params.set('check_in', checkIn);
    if (checkOut) params.set('check_out', checkOut);
    if (minStar) params.set('min_star', minStar);
    params.set('rooms', String(roomsGuests.rooms ?? 1));
    params.set('adults', String(roomsGuests.adults));
    params.set('children', String(roomsGuests.children ?? 0));
    try {
      await fetch(`${API_URL}/api/search-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          search_type: 'hotel',
          payload: {
            location,
            check_in: checkIn,
            check_out: checkOut,
            min_star: minStar || undefined,
            rooms: roomsGuests.rooms ?? 1,
            adults: roomsGuests.adults,
            children: roomsGuests.children ?? 0,
            pets: roomsGuests.pets ?? false,
          },
          visitor_uuid: getVisitorUUID(),
        }),
      });
    } catch {
      // continue
    }
    router.push(`/hotels/results?${params.toString()}`);
  };

  const cardText = 'text-sm font-medium';
  const cardTextSelected = 'text-gray-900';
  const cardTextUnselected = 'text-gray-400';
  const starLabel = STAR_OPTIONS.find((o) => o.value === minStar)?.label || 'Any star';

  const formatDate = (d: string) => {
    if (!d) return '';
    try {
      const date = new Date(d + 'T12:00:00');
      if (isNaN(date.getTime())) return d;
      return `${date.getDate()}-${date.toLocaleString('en', { month: 'short' })}-${date.getFullYear()}`;
    } catch {
      return d;
    }
  };

  return (
    <div className="relative z-20 px-2 max-w-6xl mx-auto">
      <form
        onSubmit={handleSearch}
        autoComplete="on"
        className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-4 md:p-2 flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-0"
      >
        {/* ===== City / Location – red icon, title inside, borderless ===== */}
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
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search destination or city"
              className={`flex-1 ${cardText} text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent`}
              autoComplete="off"
            />
          </div>
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 max-h-56 overflow-y-auto"
            >
              {suggestions.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setLocation(d.name);
                    setShowSuggestions(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-primary-50 transition text-left"
                >
                  <span className="text-sm font-medium text-gray-900">{d.name}</span>
                  <span className="text-xs text-gray-500 capitalize">{d.location_type}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ===== Hotel star (min) – dropdown, title inside ===== */}
        <div className="flex-1 relative min-w-0" ref={starRef}>
          <button
            type="button"
            onClick={() => setShowStarPicker(!showStarPicker)}
            className="w-full flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 text-left"
          >
            <span className={`flex-1 ${cardText} whitespace-nowrap min-w-0 ${!minStar ? cardTextUnselected : cardTextSelected}`}>
              {starLabel}
            </span>
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7 7" />
            </svg>
          </button>
          {showStarPicker && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[180px]">
              {STAR_OPTIONS.map((opt) => (
                <button
                  key={opt.value || 'any'}
                  type="button"
                  onClick={() => {
                    setMinStar(opt.value);
                    setShowStarPicker(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 ${cardText} whitespace-nowrap hover:bg-primary-50 transition ${
                    minStar === opt.value ? `${cardTextSelected} bg-primary-50` : 'text-gray-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ===== Check-in – red calendar icon, title inside ===== */}
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative min-w-0 cursor-pointer"
          onClick={() => checkInRef.current?.showPicker?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              checkInRef.current?.showPicker?.();
            }
          }}
          aria-label="Select check-in date"
        >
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <input
            ref={checkInRef}
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
            style={{ colorScheme: 'light' }}
            aria-hidden
            tabIndex={-1}
          />
          {!checkIn ? (
            <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
          ) : (
            <span className={`${cardText} ${cardTextSelected}`}>{formatDate(checkIn)}</span>
          )}
        </div>

        {/* ===== Check-out – red calendar icon, title inside ===== */}
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative min-w-0 cursor-pointer"
          onClick={() => checkOutRef.current?.showPicker?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              checkOutRef.current?.showPicker?.();
            }
          }}
          aria-label="Select check-out date"
        >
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <input
            ref={checkOutRef}
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            min={checkIn || new Date().toISOString().split('T')[0]}
            className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
            style={{ colorScheme: 'light' }}
            aria-hidden
            tabIndex={-1}
          />
          {!checkOut ? (
            <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
          ) : (
            <span className={`${cardText} ${cardTextSelected}`}>{formatDate(checkOut)}</span>
          )}
        </div>

        {/* ===== Rooms & Guests – borderless ===== */}
        <div className="flex-1 min-w-0 md:border-r border-gray-200">
          <RoomsGuestsPicker
            value={roomsGuests}
            onChange={setRoomsGuests}
            variant="hotel"
            className="border-0 bg-transparent shadow-none"
            noBorder
          />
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
