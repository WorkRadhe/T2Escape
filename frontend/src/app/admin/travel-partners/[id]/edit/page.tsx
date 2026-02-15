'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { adminGet } from '@/lib/adminApi';
import TravelPartnerForm from '@/components/admin/TravelPartnerForm';

export default function EditTravelPartnerPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet(`/travel-partners/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>;
  if (!data) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Partner: {data.name}</h2>
      <TravelPartnerForm initialData={data} partnerId={id} />
    </div>
  );
}
