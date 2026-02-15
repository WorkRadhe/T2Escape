'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getVisitorUUID } from '@/lib/visitor';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Tempo Traveller', 'Bus'];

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

export default function CarRentalSearchForm() {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const [pickUp, setPickUp] = useState('');
  const [dropOff, setDropOff] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [showVehiclePicker, setShowVehiclePicker] = useState(false);
  const [showPassengerPicker, setShowPassengerPicker] = useState(false);
  const vehicleRef = useRef<HTMLDivElement>(null);
  const passengerRef = useRef<HTMLDivElement>(null);
  const pickUpRef = useRef<HTMLInputElement>(null);
  const dropOffRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (vehicleRef.current && !vehicleRef.current.contains(e.target as Node)) setShowVehiclePicker(false);
      if (passengerRef.current && !passengerRef.current.contains(e.target as Node)) setShowPassengerPicker(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = async () => {
    try {
      await fetch(`${API_URL}/api/car-searches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: location || undefined,
          pick_up_date: pickUp || undefined,
          drop_off_date: dropOff || undefined,
          vehicle_type: vehicleType || undefined,
          passengers,
          visitor_uuid: getVisitorUUID(),
        }),
      });
    } catch {
      // continue
    }
    const params = new URLSearchParams({ no_results: '1', source: 'car' });
    if (location) params.set('location', location);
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

  const vehicleLabel = vehicleType || 'Any vehicle';
  const passengerLabel = passengers === 1 ? '1 Passenger' : `${passengers} Passengers`;

  return (
    <div className="relative z-20 px-2 max-w-6xl mx-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-4 md:p-2 flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-0"
      >
        {/* Pick-up location – red location icon, title inside */}
        <div className="flex-1 relative">
          <div className="flex items-center gap-2 px-4 py-2 md:border-r border-gray-200">
            <LocationIcon />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or address"
              className={`flex-1 ${cardText} text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent`}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Pick-up date – red calendar icon */}
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative min-w-0 cursor-pointer"
          onClick={() => pickUpRef.current?.showPicker?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pickUpRef.current?.showPicker?.();
            }
          }}
          aria-label="Select pick-up date"
        >
          <CalendarIcon />
          <input
            ref={pickUpRef}
            type="date"
            value={pickUp}
            onChange={(e) => setPickUp(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
            style={{ colorScheme: 'light' }}
            aria-hidden
            tabIndex={-1}
          />
          {!pickUp ? (
            <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
          ) : (
            <span className={`${cardText} ${cardTextSelected}`}>{formatDate(pickUp)}</span>
          )}
        </div>

        {/* Drop-off date – red calendar icon */}
        <div
          className="flex-1 flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 relative min-w-0 cursor-pointer"
          onClick={() => dropOffRef.current?.showPicker?.()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              dropOffRef.current?.showPicker?.();
            }
          }}
          aria-label="Select drop-off date"
        >
          <CalendarIcon />
          <input
            ref={dropOffRef}
            type="date"
            value={dropOff}
            onChange={(e) => setDropOff(e.target.value)}
            min={pickUp || new Date().toISOString().split('T')[0]}
            className={`flex-1 min-w-0 w-full ${cardText} text-gray-900 focus:outline-none bg-transparent border-0 p-0 [color-scheme:light] pointer-events-none date-input-custom`}
            style={{ colorScheme: 'light' }}
            aria-hidden
            tabIndex={-1}
          />
          {!dropOff ? (
            <span className={`${cardText} ${cardTextUnselected} select-none`}>Select date</span>
          ) : (
            <span className={`${cardText} ${cardTextSelected}`}>{formatDate(dropOff)}</span>
          )}
        </div>

        {/* Vehicle type – dropdown */}
        <div className="flex-1 relative min-w-0" ref={vehicleRef}>
          <button
            type="button"
            onClick={() => setShowVehiclePicker(!showVehiclePicker)}
            className="w-full flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 text-left"
          >
            <span className={`flex-1 ${cardText} whitespace-nowrap min-w-0 ${!vehicleType ? cardTextUnselected : cardTextSelected}`}>
              {vehicleLabel}
            </span>
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7 7" />
            </svg>
          </button>
          {showVehiclePicker && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[180px]">
              <button
                type="button"
                onClick={() => {
                  setVehicleType('');
                  setShowVehiclePicker(false);
                }}
                className={`w-full text-left px-4 py-2.5 ${cardText} whitespace-nowrap hover:bg-primary-50 transition ${
                  !vehicleType ? `${cardTextSelected} bg-primary-50` : 'text-gray-500'
                }`}
              >
                Any vehicle
              </button>
              {VEHICLE_TYPES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setVehicleType(v);
                    setShowVehiclePicker(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 ${cardText} whitespace-nowrap hover:bg-primary-50 transition ${
                    vehicleType === v ? `${cardTextSelected} bg-primary-50` : 'text-gray-500'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Passengers – dropdown */}
        <div className="flex-1 relative min-w-0" ref={passengerRef}>
          <button
            type="button"
            onClick={() => setShowPassengerPicker(!showPassengerPicker)}
            className="w-full flex items-center gap-2 px-4 py-2 md:border-r border-gray-200 text-left"
          >
            <span className={`flex-1 ${cardText} whitespace-nowrap min-w-0 ${cardTextSelected}`}>
              {passengerLabel}
            </span>
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7 7" />
            </svg>
          </button>
          {showPassengerPicker && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[140px]">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setPassengers(n);
                    setShowPassengerPicker(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 ${cardText} whitespace-nowrap hover:bg-primary-50 transition ${
                    passengers === n ? `${cardTextSelected} bg-primary-50` : 'text-gray-500'
                  }`}
                >
                  {n} {n === 1 ? 'Passenger' : 'Passengers'}
                </button>
              ))}
            </div>
          )}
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
