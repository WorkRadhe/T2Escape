'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader, AlertCircle, Share2 } from 'lucide-react';
import Link from 'next/link';

export default function SharePage() {
  const params = useParams();
  const token = params.token as string;
  const [tripData, setTripData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSharedTrip = async () => {
      try {
        const response = await fetch(`/api/share/${token}`);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to load shared trip');
        }

        const data = await response.json();
        setTripData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load shared trip');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchSharedTrip();
    }
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader className="w-12 h-12 text-primary-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading shared trip...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-md text-center bg-white rounded-lg shadow-lg p-8">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Oops!</h2>
          <p className="text-slate-600 mb-6">{error}</p>
          <Link href="/" className="inline-block bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors">
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  if (!tripData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center text-slate-600">
          No trip data found
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-slate-900">Trip Details</h1>
            <Share2 className="w-8 h-8 text-primary-500" />
          </div>

          {/* Trip Summary */}
          <div className="space-y-4 mb-6">
            <div>
              <p className="text-sm text-slate-600">Tour</p>
              <p className="text-xl font-bold text-slate-900">{tripData.tour?.name || 'Custom Trip'}</p>
            </div>

            <div>
              <p className="text-sm text-slate-600">Destination</p>
              <p className="text-lg font-semibold text-slate-900">{tripData.destination?.name}</p>
            </div>

            <div>
              <p className="text-sm text-slate-600">Shared by</p>
              <p className="text-lg font-semibold text-slate-900">{tripData.shared_by}</p>
            </div>

            <div>
              <p className="text-sm text-slate-600">Shared on</p>
              <p className="text-lg font-semibold text-slate-900">
                {new Date(tripData.shared_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Trip Configuration */}
          <div className="bg-slate-50 rounded-lg p-6 mb-6">
            <h3 className="font-bold text-slate-900 mb-4">Trip Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">Travelers</p>
                <p className="font-semibold text-slate-900">{tripData.trip_config?.pax} people</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Nights</p>
                <p className="font-semibold text-slate-900">{tripData.trip_config?.nights} nights</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Category</p>
                <p className="font-semibold text-slate-900">{tripData.trip_config?.category}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Rooms</p>
                <p className="font-semibold text-slate-900">{tripData.trip_config?.rooms} rooms</p>
              </div>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="bg-primary-50 rounded-lg p-6 border-2 border-primary-200">
            <h3 className="font-bold text-slate-900 mb-4">Cost Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-700">Accommodation:</span>
                <span className="font-semibold text-slate-900">₹{tripData.trip_config?.accommodationCost?.toLocaleString() || 'N/A'}</span>
              </div>
              {tripData.trip_config?.includeTransport && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-700">Transport:</span>
                  <span className="font-semibold text-slate-900">₹{tripData.trip_config?.transportCost?.toLocaleString() || 'N/A'}</span>
                </div>
              )}
              <div className="border-t border-primary-300 pt-3 flex justify-between items-center">
                <span className="font-bold text-slate-900">Total Cost:</span>
                <span className="text-2xl font-bold text-primary-600">₹{tripData.trip_config?.totalCost?.toLocaleString() || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-700">Per Person:</span>
                <span className="font-semibold text-slate-900">₹{Math.ceil((tripData.trip_config?.totalCost || 0) / (tripData.trip_config?.pax || 1)).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-slate-600 mb-4">Want to book this trip?</p>
          <Link
            href="/"
            className="inline-block bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
