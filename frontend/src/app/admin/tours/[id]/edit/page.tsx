'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { adminGet } from '@/lib/adminApi';
import TourForm from '@/components/admin/TourForm';

export default function EditTourPage() {
  const params = useParams();
  const tourId = params.id as string;
  const [tour, setTour] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet(`/tours/${tourId}`)
      .then(setTour)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [tourId]);

  if (loading) return <p className="text-gray-500">Loading tour...</p>;
  if (error) return <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Tour: {tour?.name}</h2>
      <TourForm initialData={tour} tourId={tourId} />
    </div>
  );
}
