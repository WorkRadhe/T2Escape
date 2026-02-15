'use client';

import HotelForm from '@/components/admin/HotelForm';

export default function NewHotelPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Add Hotel</h2>
      <HotelForm />
    </div>
  );
}
