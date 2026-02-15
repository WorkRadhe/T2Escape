'use client';

import { useState, useRef, useEffect } from 'react';

export type RoomsGuestsConfig = {
  rooms?: number;
  adults: number;
  children: number;
  pets?: boolean;
};

type Props = {
  value: RoomsGuestsConfig;
  onChange: (v: RoomsGuestsConfig) => void;
  onApply?: () => void;
  /** If true, show rooms and pets (hotel). If false, only adults/children (ticket). */
  variant?: 'hotel' | 'ticket';
  className?: string;
  /** If true, remove border from the trigger button (e.g. for inline search bar). */
  noBorder?: boolean;
};

const defaultHotel: RoomsGuestsConfig = { rooms: 1, adults: 2, children: 0, pets: false };
const defaultTicket: RoomsGuestsConfig = { adults: 1, children: 0 };

export default function RoomsGuestsPicker({ value, onChange, onApply, variant = 'hotel', className = '', noBorder = false }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isHotel = variant === 'hotel';

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);
  const summary = isHotel
    ? `${value.rooms ?? 1} Room, ${value.adults} Adults${(value.children ?? 0) > 0 ? `, ${value.children} Children` : ''}`
    : `${value.adults} Adults${(value.children ?? 0) > 0 ? `, ${value.children} Children` : ''}`;

  const update = (patch: Partial<RoomsGuestsConfig>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full text-left px-4 rounded-lg bg-white text-sm font-medium text-gray-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${noBorder ? 'border-0 shadow-none py-2' : 'border border-gray-300 py-3'}`}
      >
        {summary}
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full min-w-[280px] rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
          {isHotel && (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium text-gray-900">Rooms</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => update({ rooms: Math.max(1, (value.rooms ?? 1) - 1) })}
                  className="w-8 h-8 rounded border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium text-gray-900">{value.rooms ?? 1}</span>
                <button
                  type="button"
                  onClick={() => update({ rooms: (value.rooms ?? 1) + 1 })}
                  className="w-8 h-8 rounded border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-gray-900">Adults</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => update({ adults: Math.max(1, value.adults - 1) })}
                className="w-8 h-8 rounded border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-medium text-gray-900">{value.adults}</span>
              <button
                type="button"
                onClick={() => update({ adults: value.adults + 1 })}
                className="w-8 h-8 rounded border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-gray-900">Children (0–17 years)</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => update({ children: Math.max(0, value.children - 1) })}
                className="w-8 h-8 rounded border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-medium text-gray-900">{value.children}</span>
              <button
                type="button"
                onClick={() => update({ children: value.children + 1 })}
                className="w-8 h-8 rounded border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </div>
          {isHotel && (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium text-gray-900">Travelling with pets?</span>
              <input
                type="checkbox"
                checked={value.pets ?? false}
                onChange={(e) => update({ pets: e.target.checked })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>
          )}
          {onApply && (
            <button
              type="button"
              onClick={() => { onApply(); setOpen(false); }}
              className="mt-3 w-full py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              APPLY
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export { defaultHotel, defaultTicket };
