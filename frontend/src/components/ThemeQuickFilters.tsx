'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { getThemeIcon } from '@/lib/utils';

export type ThemeType = 'honeymoon' | 'pilgrimage' | 'student' | 'workation' | 'wellness' | 'adventure';

interface Theme {
  id: ThemeType;
  label: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

const THEMES: Theme[] = [
  {
    id: 'honeymoon',
    label: 'Honeymoon',
    description: 'Romantic getaways for couples',
    icon: getThemeIcon('honeymoon'),
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
  },
  {
    id: 'pilgrimage',
    label: 'Pilgrimage',
    description: 'Sacred spiritual journeys',
    icon: getThemeIcon('pilgrimage'),
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
  },
  {
    id: 'student',
    label: 'Student Friendly',
    description: 'Budget-conscious adventures',
    icon: getThemeIcon('student'),
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
  },
  {
    id: 'workation',
    label: 'Workation',
    description: 'Work-life balance blend',
    icon: getThemeIcon('workation'),
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
  },
  {
    id: 'wellness',
    label: 'Wellness',
    description: 'Health and rejuvenation',
    icon: getThemeIcon('wellness'),
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
  },
  {
    id: 'adventure',
    label: 'Adventure',
    description: 'Thrilling experiences',
    icon: getThemeIcon('adventure'),
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
  },
];

interface ThemeQuickFiltersProps {
  onThemeChange?: (theme: ThemeType | null) => void;
  selectedTheme?: ThemeType | null;
  showDescription?: boolean;
  variant?: 'grid' | 'horizontal';
}

export default function ThemeQuickFilters({
  onThemeChange,
  selectedTheme = null,
  showDescription = true,
  variant = 'horizontal',
}: ThemeQuickFiltersProps) {
  const [internalSelection, setInternalSelection] = useState<ThemeType | null>(
    selectedTheme
  );

  const handleThemeClick = (themeId: ThemeType) => {
    const newSelection = internalSelection === themeId ? null : themeId;
    setInternalSelection(newSelection);
    onThemeChange?.(newSelection);
  };

  if (variant === 'grid') {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleThemeClick(theme.id)}
              className={cn(
                'relative p-6 rounded-lg border-2 transition-all duration-200 text-left group overflow-hidden',
                internalSelection === theme.id
                  ? cn(
                      theme.bgColor,
                      `border-primary-500 shadow-primary bg-gradient-to-br ${theme.bgColor}`
                    )
                  : cn(
                      'bg-white border-gray-200 hover:border-gray-300',
                      'hover:shadow-md'
                    )
              )}
            >
              {/* Selected indicator */}
              {internalSelection === theme.id && (
                <div className="absolute top-3 right-3 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}

              {/* Icon */}
              <div className="text-4xl mb-3">{theme.icon}</div>

              {/* Label */}
              <h3 className={cn('text-lg font-bold mb-2', theme.color)}>
                {theme.label}
              </h3>

              {/* Description */}
              {showDescription && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {theme.description}
                </p>
              )}

              {/* Hover effect */}
              <div
                className={cn(
                  'absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-200',
                  theme.bgColor
                )}
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Horizontal variant
  return (
    <div className="w-full overflow-x-auto">
      <div className="flex gap-3 pb-4 min-w-min px-1">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            onClick={() => handleThemeClick(theme.id)}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all duration-200 flex-shrink-0 w-28',
              internalSelection === theme.id
                ? 'border-primary-500 bg-primary-50 shadow-primary'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
            )}
          >
            {/* Icon */}
            <span className="text-3xl">{theme.icon}</span>

            {/* Label */}
            <span
              className={cn(
                'text-xs font-semibold text-center line-clamp-2',
                internalSelection === theme.id ? 'text-primary-700' : 'text-gray-700'
              )}
            >
              {theme.label}
            </span>

            {/* Selection indicator */}
            {internalSelection === theme.id && (
              <div className="absolute bottom-2 right-2 w-4 h-4 bg-primary-500 rounded-full" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
