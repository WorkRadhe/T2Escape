'use client';

import { useState } from 'react';

interface TourEnquirySidebarProps {
  price: number;
  tourName: string;
  tourId: string;
}

export default function TourEnquirySidebar({ price, tourName, tourId }: TourEnquirySidebarProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const body = {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      desired_location: tourName,
      date_of_journey: formData.get('date_of_journey') || null,
      adults: parseInt(formData.get('adults') as string) || 1,
      children_above_12: 0,
      children_5_to_12: 0,
      duration_nights: null,
      hotel_category: null,
      meal_plan: null,
      services_required: [],
      source_type: 'tour_enquiry',
    };

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const res = await fetch(`${apiUrl}/api/query-forms/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setSuccess(true);
        form.reset();
      } else {
        alert('Something went wrong. Please try again.');
      }
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border p-5 space-y-4">
      {/* Price */}
      <div className="text-center border-b pb-4">
        <p className="text-sm text-gray-500">Starting from</p>
        <p className="text-2xl font-bold text-primary-600">
          ₹{price?.toLocaleString('en-IN')}
        </p>
        <p className="text-xs text-gray-400">per person</p>
      </div>

      {/* Enquiry form */}
      {success ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-green-800 font-medium text-sm">Enquiry submitted!</p>
          <p className="text-green-600 text-xs mt-1">We&apos;ll get back to you soon.</p>
          <button
            onClick={() => setSuccess(false)}
            className="mt-2 text-primary-600 text-xs hover:underline"
          >
            Submit another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} autoComplete="on" className="space-y-3">
          <h4 className="font-semibold text-gray-900 text-sm">Enquire Now</h4>
          <input type="hidden" name="tour_id" value={tourId} />
          <div>
            <input
              name="full_name"
              autoComplete="name"
              required
              placeholder="Full Name *"
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Email *"
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="Phone *"
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <input
              name="date_of_journey"
              type="date"
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <input
              name="adults"
              type="number"
              min="1"
              defaultValue={1}
              placeholder="Adults"
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Enquiry'}
          </button>
        </form>
      )}
    </div>
  );
}
