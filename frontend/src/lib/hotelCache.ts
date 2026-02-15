const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const cache: Record<string, { data: any[]; ts: number }> = {};
const CACHE_TTL_MS = 60_000;

export function getCachedHotels(city: string): any[] | null {
  const entry = cache[city];
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    delete cache[city];
    return null;
  }
  return entry.data;
}

function setCachedHotels(city: string, data: any[]) {
  cache[city] = { data, ts: Date.now() };
}

export async function fetchHotelsForCity(city: string): Promise<any[]> {
  const cached = getCachedHotels(city);
  if (cached) return cached;
  try {
    const res = await fetch(`${API_URL}/api/hotels/search?location=${encodeURIComponent(city)}&limit=12`);
    const json = await res.json();
    const data = json.data || [];
    setCachedHotels(city, data);
    return data;
  } catch {
    return [];
  }
}

export const prefetchHotels = fetchHotelsForCity;
