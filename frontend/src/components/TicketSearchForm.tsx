'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import RoomsGuestsPicker, { defaultTicket, type RoomsGuestsConfig } from './RoomsGuestsPicker';
import { getVisitorUUID } from '@/lib/visitor';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const TRAIN_CLASSES = ['SL', '3A', '2A', '1A'];
const FLIGHT_CLASSES = ['Economy', 'Business'];

type Station = { code: string; name: string };
type Airport = { code: string; name: string };

const LocationIcon = () => (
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
);

const CalendarIcon = () => (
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
);

export default function TicketSearchForm() {
  const router = useRouter();
  const [travelType, setTravelType] = useState<'train' | 'flight'>('train');
  const [tripType, setTripType] = useState<'one_way' | 'round_trip'>('one_way');
  const [origin, setOrigin] = useState('');
  const [originCode, setOriginCode] = useState('');
  const [destination, setDestination] = useState('');
  const [destinationCode, setDestinationCode] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [classVal, setClassVal] = useState('SL');
  const [passengers, setPassengers] = useState<RoomsGuestsConfig>(defaultTicket);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [stations, setStations] = useState<Station[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [originSuggestions, setOriginSuggestions] = useState<Station[] | Airport[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<Station[] | Airport[]>([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const [showClassPicker, setShowClassPicker] = useState(false);
  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);
  const classRef = useRef<HTMLDivElement>(null);
  const departureRef = useRef<HTMLInputElement>(null);
  const returnRef = useRef<HTMLInputElement>(null);

  const classes = travelType === 'train' ? TRAIN_CLASSES : FLIGHT_CLASSES;
  useEffect(() => {
    setClassVal(classes[0] ?? '');
  }, [travelType]);

  useEffect(() => {
    fetch('/data/railway-stations.json')
      .then((r) => r.json())
      .then(setStations)
      .catch(() => setStations([]));
    fetch('/data/airports.json')
      .then((r) => r.json())
      .then(setAirports)
      .catch(() => setAirports([]));
  }, []);

  const list = travelType === 'train' ? stations : airports;
  const originQuery = origin.trim().toLowerCase();
  const destQuery = destination.trim().toLowerCase();

  useEffect(() => {
    if (originQuery.length < 1) setOriginSuggestions([]);
    else {
      const filtered = list.filter(
        (item) =>
          item.name.toLowerCase().includes(originQuery) ||
          ('code' in item && item.code.toLowerCase().includes(originQuery))
      );
      setOriginSuggestions(filtered.slice(0, 8));
    }
  }, [originQuery, list, travelType]);

  useEffect(() => {
    if (destQuery.length < 1) setDestSuggestions([]);
    else {
      const filtered = list.filter(
        (item) =>
          item.name.toLowerCase().includes(destQuery) ||
          ('code' in item && item.code.toLowerCase().includes(destQuery))
      );
      setDestSuggestions(filtered.slice(0, 8));
    }
  }, [destQuery, list, travelType]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (originRef.current && !originRef.current.contains(e.target as Node)) setShowOriginSuggestions(false);
      if (destRef.current && !destRef.current.contains(e.target as Node)) setShowDestSuggestions(false);
      if (classRef.current && !classRef.current.contains(e.target as Node)) setShowClassPicker(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function selectOrigin(item: Station | Airport) {
    setOrigin(travelType === 'train' ? item.name : `${item.code} – ${item.name}`);
    setOriginCode(item.code);
    setShowOriginSuggestions(false);
  }
  function selectDest(item: Station | Airport) {
    setDestination(travelType === 'train' ? item.name : `${item.code} – ${item.name}`);
    setDestinationCode(item.code);
    setShowDestSuggestions(false);
  }

  const handleSearch = async () => {
    setValidationError(null);
    if (originCode && destinationCode && originCode === destinationCode) {
      setValidationError('From and To cannot be the same.');
      return;
    }
    if (tripType === 'round_trip' && departureDate && returnDate && returnDate < departureDate) {
      setValidationError('Return date cannot be before departure date.');
      return;
    }
    const originDisplay = origin || undefined;
    const destDisplay = destination || undefined;
    try {
      await fetch(`${API_URL}/api/ticket-searches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          travel_type: travelType,
          trip_type: tripType,
          origin: originDisplay,
          destination: destDisplay,
          departure_date: departureDate || undefined,
          return_date: tripType === 'round_trip' ? returnDate || undefined : undefined,
          class: classVal || undefined,
          adults: passengers.adults,
          children: passengers.children,
          visitor_uuid: getVisitorUUID(),
        }),
      });
    } catch {
      // continue
    }
    const params = new URLSearchParams({ no_results: '1', source: 'ticket' });
    if (destDisplay) params.set('location', destDisplay);
    router.push(`/query-form?${params.toString()}`);
  };

  const cardText = 'text-sm font-medium';
  const cardTextSelected = 'text-gray-900';
  const cardTextUnselected = 'text-gray-400';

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

  const originPlaceholder = travelType === 'train' ? 'Search station' : 'Search airport';
  const destPlaceholder = travelType === 'train' ? 'Search station' : 'Search airport';

  return (
    <div className="relative z-20 px-2 max-w-6xl mx-auto">
      {/* Train/Flight & One-way/Round-trip toggles */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 px-2">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="travelType"
              checked={travelType === 'train'}
              onChange={() => setTravelType('train')}
              className="text-primary-600 focus:ring-primary-500"
            />
            <span className={`${cardText} text-gray-700`}>Train</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="travelType"
              checked={travelType === 'flight'}
              onChange={() => setTravelType('flight')}
              className="text-primary-600 focus:ring-primary-500"
            />
            <span className={`${cardText} text-gray-700`}>Flight</span>
          </label>
        </div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="tripType"
              checked={tripType === 'one_way'}
              onChange={() => setTripType('one_way')}
              className="text-primary-600 focus:ring-primary-500"
            />
            <span className={`${cardText} text-primary-600 font-semibold`}>One way</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="tripType"
              checked={tripType === 'round_trip'}
              onChange={() => setTripType('round_trip')}
              className="text-primary-600 focus:ring-primary-500"
            />
            <span className={`${cardText} text-primary-600 font-semibold`}>Round trip</span>
          </label>
        </div>
      </div>

      {validationError && (
        <div className="mb-4 mx-2 rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
          {validationError}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-4 md:p-2 flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-0"
      >
        {/* From – red location icon, title inside */}
        <div ref={originRef} className="flex-1 relative">
          <div className="flex items-center gap-2 px-4 py-2 md:border-r border-gray-200">
            <LocationIcon />
            <input
              type="text"
              value={origin}
              onChange={(e) => {
                setOrigin(e.target.value);
                setShowOriginSuggestions(true);
              }}
              onFocus={() => setShowOriginSuggestions(true)}
              placeholder={originPlaceholder}
              className={`flex-1 ${cardText} text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent`}
              autoComplete="off"
            />
          </div>
          {showOriginSuggestions && originSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 max-h-56 overflow-y-auto">
              {originSuggestions.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectOrigin(item)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-primary-50 transition text-left"
                >
                  {travelType === 'train' ? (
                    <>
                      <span className={`${cardText} text-primary-600`}>{(item as Station).code}</span>
                      <span className={`${cardText} text-gray-900`}>{(item as Station).name}</span>
                    </>
                  ) : (
                    <>
                      <span className={`${cardText} text-primary-600`}>{(item as Airport).code}</span>
                      <span className={`${cardText} text-gray-900`}>{(item as Airport).name}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* To – red location icon, title inside */}
        <div ref={destRef} className="flex-1 relative">
          <div className="flex items-center gap-2 px-4 py-2 md:border-r border-gray-200">
            <LocationIcon />
            <input
              type="text"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                setShowDestSuggestions(true);
              }}
              onFocus={() => setShowDestSuggestions(true)}
              placeholder={destPlaceholder}
              className={`flex-1 ${cardText} text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent`}
              autoComplete="off"
            />
          </div>
          {showDestSuggestions && destSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 max-h-56 overflow-y-auto">
              {destSuggestions.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectDest(item)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-primary-50 transition text-left"
                >
                  {travelType === 'train' ? (
                    <>
                      <span className={`${cardText} text-primary-600`}>{(item as Station).code}</span>
                      <span className={`${cardText} text-gray-900`}>{(item as Station).name}</span>
                    </>
                  ) : (
                    <>
                      <span className={`${cardText} text-primary-600`}>{(item as Airport).code}</span>
                      <span className={`${cardText} text-gray-900`}>{(item as Airport).name}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Departure date – red calendar icon */}
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative min-w-0 cursor-pointer"
          onClick={() => departureRef.current?.showPicker?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              departureRef.current?.showPicker?.();
            }
          }}
          aria-label="Select departure date"
        >
          <CalendarIcon />
          <input
            ref={departureRef}
            type="date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
            style={{ colorScheme: 'light' }}
            aria-hidden
            tabIndex={-1}
          />
          {!departureDate ? (
            <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
          ) : (
            <span className={`${cardText} ${cardTextSelected}`}>{formatDate(departureDate)}</span>
          )}
        </div>

        {/* Return date – red calendar icon (when round trip) */}
        {tripType === 'round_trip' && (
          <div
            className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative min-w-0 cursor-pointer"
            onClick={() => returnRef.current?.showPicker?.()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                returnRef.current?.showPicker?.();
              }
            }}
            aria-label="Select return date"
          >
            <CalendarIcon />
            <input
              ref={returnRef}
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              min={departureDate || new Date().toISOString().split('T')[0]}
              className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
              style={{ colorScheme: 'light' }}
              aria-hidden
              tabIndex={-1}
            />
            {!returnDate ? (
              <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
            ) : (
              <span className={`${cardText} ${cardTextSelected}`}>{formatDate(returnDate)}</span>
            )}
          </div>
        )}

        {/* Class – dropdown */}
        <div className="flex-1 relative min-w-0" ref={classRef}>
          <button
            type="button"
            onClick={() => setShowClassPicker(!showClassPicker)}
            className="w-full flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 text-left"
          >
            <span className={`flex-1 ${cardText} whitespace-nowrap min-w-0 ${cardTextSelected}`}>
              {classVal}
            </span>
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7 7" />
            </svg>
          </button>
          {showClassPicker && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[120px]">
              {classes.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setClassVal(c);
                    setShowClassPicker(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 ${cardText} whitespace-nowrap hover:bg-primary-50 transition ${
                    classVal === c ? `${cardTextSelected} bg-primary-50` : 'text-gray-500'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Travellers – RoomsGuestsPicker borderless */}
        <div className="flex-1 min-w-0 md:border-r border-gray-200">
          <RoomsGuestsPicker
            value={passengers}
            onChange={setPassengers}
            variant="ticket"
            className="border-0 bg-transparent shadow-none"
            noBorder
          />
        </div>

        {/* Search button */}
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
