'use client';

import { useState } from 'react';

const CATER_MESSAGE = "We currently don't have itinerary for the requirement but don't worry. We are here to cater and give customized solution.";
const CATER_SUCCESS_MESSAGE = "We're here to cater and give you a customized solution. We've noted your details and will get back to you shortly.";

export interface QueryFormProps {
  sourceType?: string;
  submitLabel?: string;
  showCaterMessage?: boolean;
  successCaterMessage?: boolean;
  defaultDesiredLocation?: string;
}

export default function QueryForm({
  sourceType = 'enquiry',
  submitLabel = 'Submit Query',
  showCaterMessage = false,
  successCaterMessage = false,
  defaultDesiredLocation,
}: QueryFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [caterMessageFromApi, setCaterMessageFromApi] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);

    const body = {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      desired_location: formData.get('desired_location') || null,
      date_of_journey: formData.get('date_of_journey') || null,
      duration_nights: formData.get('duration_nights') ? parseInt(formData.get('duration_nights') as string) : null,
      adults: parseInt(formData.get('adults') as string) || 1,
      children_above_12: parseInt(formData.get('children_above_12') as string) || 0,
      children_5_to_12: parseInt(formData.get('children_5_to_12') as string) || 0,
      hotel_category: formData.get('hotel_category') || null,
      meal_plan: formData.get('meal_plan') || null,
      services_required: [],
      source_type: sourceType,
      message: showCaterMessage ? CATER_MESSAGE : undefined,
    };

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/api/query-forms/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    setLoading(false);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data.cater_message) setCaterMessageFromApi(data.cater_message);
      setSuccess(true);
      form.reset();
    } else {
      alert('Something went wrong. Please try again.');
    }
  }

  if (success) {
    const message = successCaterMessage ? (caterMessageFromApi || CATER_SUCCESS_MESSAGE) : "We've received your query and will get back to you soon.";
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold text-green-800">Thank you!</h3>
        <p className="text-green-700 mt-2">{message}</p>
        <button onClick={() => { setSuccess(false); setCaterMessageFromApi(null); }} className="mt-4 text-primary-600 hover:underline">
          Submit another query
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} autoComplete="on" className="space-y-6">
      {showCaterMessage && (
        <p className="text-gray-600 bg-slate-50 rounded-lg p-4 border border-slate-100">
          {CATER_MESSAGE}
        </p>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
        <input name="full_name" autoComplete="name" required className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
        <input name="phone" type="tel" autoComplete="tel" required className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
        <input name="email" type="email" autoComplete="email" required className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Desired Location</label>
        <input name="desired_location" autoComplete="address-level2" className="w-full border rounded px-3 py-2" placeholder="e.g. Kashmir, Kerala" defaultValue={defaultDesiredLocation} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date of Journey</label>
          <input name="date_of_journey" type="date" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Nights)</label>
          <input name="duration_nights" type="number" min="1" className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Adults</label>
          <input name="adults" type="number" min="1" defaultValue={1} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Children (12+)</label>
          <input name="children_above_12" type="number" min="0" defaultValue={0} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Children (5-12)</label>
          <input name="children_5_to_12" type="number" min="0" defaultValue={0} className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Category</label>
        <select name="hotel_category" className="w-full border rounded px-3 py-2">
          <option value="">Select</option>
          <option value="2-star">2 Star</option>
          <option value="3-star">3 Star</option>
          <option value="4-star">4 Star</option>
          <option value="5-star">5 Star</option>
          <option value="homestay">Homestay</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Meal Plan</label>
        <select name="meal_plan" className="w-full border rounded px-3 py-2">
          <option value="">Select</option>
          <option value="breakfast">Breakfast</option>
          <option value="lunch">Lunch</option>
          <option value="dinner">Dinner</option>
          <option value="all">All Meals</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50"
      >
        {loading ? 'Submitting...' : submitLabel}
      </button>
    </form>
  );
}
