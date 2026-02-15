interface TourQuickInfoProps {
  nights: number;
  days: number;
  tourType?: string | null;
  groupSize?: string | null;
  languages?: string | null;
  googleRating?: number | null;
  googleRatingCount?: number | null;
  locationLabel?: string | null;
}

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: full }).map((_, i) => (
        <svg key={`f${i}`} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      {half && (
        <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
          <defs>
            <linearGradient id="halfStar">
              <stop offset="50%" stopColor="currentColor" />
              <stop offset="50%" stopColor="#D1D5DB" />
            </linearGradient>
          </defs>
          <path fill="url(#halfStar)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      )}
      {Array.from({ length: empty }).map((_, i) => (
        <svg key={`e${i}`} className="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

export default function TourQuickInfo({
  nights,
  days,
  tourType,
  groupSize,
  languages,
  googleRating,
  googleRatingCount,
  locationLabel,
}: TourQuickInfoProps) {
  const stats = [
    { label: 'Duration', value: `${nights} Nights ${days} Days`, icon: '🕒' },
    tourType ? { label: 'Tour Type', value: tourType, icon: '📋' } : null,
    groupSize ? { label: 'Group Size', value: groupSize, icon: '👥' } : null,
    languages ? { label: 'Languages', value: languages, icon: '🗣️' } : null,
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Location label */}
      {locationLabel && (
        <p className="text-sm text-gray-500 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          {locationLabel}
        </p>
      )}

      {/* Google Rating */}
      {googleRating != null && googleRating > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{googleRating}</span>
          <StarRating rating={googleRating} />
          {googleRatingCount != null && (
            <span className="text-sm text-gray-500">({googleRatingCount} reviews)</span>
          )}
        </div>
      )}

      {/* Stats chips */}
      <div className="flex flex-wrap gap-3">
        {stats.map((stat) => (
          <div
            key={stat!.label}
            className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm"
          >
            <span>{stat!.icon}</span>
            <div>
              <p className="text-xs text-gray-500">{stat!.label}</p>
              <p className="font-medium text-gray-900">{stat!.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
