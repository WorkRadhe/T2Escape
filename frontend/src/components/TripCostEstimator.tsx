'use client';

import { useState, useEffect } from 'react';
import { Download, Mail, Share2, Smartphone, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import AuthGateModal from './AuthGateModal';
import TripShareModal from './TripShareModal';

interface TripConfig {
  pax: number;
  category: string;
  rooms: number;
  nights: number;
  extraBeds: number;
  childrenNoBed: number;
  includeTransport: boolean;
}

interface Tour {
  id: string;
  name: string;
  slug: string;
  nights: number;
  destination_id: string;
  price?: number;
}

interface TripCostEstimatorProps {
  tour?: Tour;
  destinationId: string;
  nights?: number;
  prefilledConfig?: Partial<TripConfig>;
  onExport?: (config: TripConfig) => void;
  showExportButtons?: boolean;
}

export default function TripCostEstimator({
  tour,
  destinationId,
  nights = 3,
  prefilledConfig,
  showExportButtons = true,
}: TripCostEstimatorProps) {
  const [config, setConfig] = useState<TripConfig>({
    pax: prefilledConfig?.pax || 2,
    category: prefilledConfig?.category || 'Standard',
    rooms: prefilledConfig?.rooms || 1,
    nights: prefilledConfig?.nights || nights,
    extraBeds: prefilledConfig?.extraBeds || 0,
    childrenNoBed: prefilledConfig?.childrenNoBed || 0,
    includeTransport: prefilledConfig?.includeTransport ?? true,
  });

  const [costEstimate, setCostEstimate] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [categories] = useState(['Standard', 'Deluxe', 'Premium', 'Luxury']);

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) {
          setIsAuthenticated(false);
          return;
        }
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const response = await fetch(`${apiUrl}/api/users/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        setIsAuthenticated(response.ok);
      } catch (err) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Calculate cost estimate
  useEffect(() => {
    const calculateCost = async () => {
      if (!tour) return;

      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          pax: config.pax.toString(),
          category: config.category,
          nights: config.nights.toString(),
          rooms: config.rooms.toString(),
          extra_beds: config.extraBeds.toString(),
          children_no_bed: config.childrenNoBed.toString(),
          include_transport: config.includeTransport.toString(),
        });

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const response = await fetch(`${apiUrl}/api/tours/${tour.slug}/cost-estimate?${params}`);

        if (!response.ok) {
          const errBody = await response.json().catch(() => ({}));
          const detail = errBody?.detail || `Server error (${response.status})`;
          throw new Error(typeof detail === 'string' ? detail : 'Failed to calculate cost');
        }

        const data = await response.json();
        setCostEstimate(data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to calculate cost';
        setError(msg);

        // Fallback: show simple estimate from tour price when API fails
        if (tour?.price && tour.price > 0) {
          const basePrice = tour.price;
          const transport = config.includeTransport ? 100 * config.pax : 0;
          const total = basePrice * config.pax + transport;
          const perPerson = total / config.pax;
          setCostEstimate({
            breakdown: {
              accommodation: `₹${Math.round(basePrice * config.pax).toLocaleString('en-IN')}`,
              transport: config.includeTransport ? `₹${transport.toLocaleString('en-IN')}` : null,
              total: `₹${Math.round(total).toLocaleString('en-IN')}`,
              per_person: `₹${Math.round(perPerson).toLocaleString('en-IN')}`,
            },
          });
          setError('');
        }
      } finally {
        setLoading(false);
      }
    };

    calculateCost();
  }, [config, tour]);

  const handleConfigChange = (field: keyof TripConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleExport = (type: 'pdf' | 'email' | 'whatsapp' | 'telegram') => {
    if (!isAuthenticated) {
      setShowAuthGate(true);
      return;
    }

    setShowShareModal(true);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
      <h3 className="text-xl font-bold text-slate-900 mb-6">Trip Cost Estimator</h3>

      {/* Config Inputs */}
      <div className="space-y-4 mb-6">
        {/* PAX */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Number of Travelers
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={config.pax}
            onChange={e => handleConfigChange('pax', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        {/* Rooms */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Number of Rooms
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={config.rooms}
            onChange={e => handleConfigChange('rooms', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Room Category
          </label>
          <select
            value={config.category}
            onChange={e => handleConfigChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Nights */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Number of Nights
          </label>
          <input
            type="number"
            min="1"
            max="30"
            value={config.nights}
            onChange={e => handleConfigChange('nights', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        {/* Extra Beds */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Extra Beds
          </label>
          <input
            type="number"
            min="0"
            max="5"
            value={config.extraBeds}
            onChange={e => handleConfigChange('extraBeds', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        {/* Children No Bed */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Children (Without Bed)
          </label>
          <input
            type="number"
            min="0"
            max="5"
            value={config.childrenNoBed}
            onChange={e => handleConfigChange('childrenNoBed', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        {/* Include Transport */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="transport"
            checked={config.includeTransport}
            onChange={e => handleConfigChange('includeTransport', e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="transport" className="text-sm font-semibold text-slate-700">
            Include Transport
          </label>
        </div>
      </div>

      {/* Cost Breakdown */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="mb-6 p-6 bg-slate-50 rounded-lg text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
          <p className="text-slate-600 mt-2">Calculating cost...</p>
        </div>
      ) : costEstimate ? (
        <div className="mb-6 p-4 bg-slate-50 rounded-lg space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-700">Accommodation:</span>
            <span className="font-semibold text-slate-900">{costEstimate.breakdown.accommodation}</span>
          </div>
          {costEstimate.breakdown.transport && config.includeTransport && (
            <div className="flex justify-between items-center">
              <span className="text-slate-700">Transport:</span>
              <span className="font-semibold text-slate-900">{costEstimate.breakdown.transport}</span>
            </div>
          )}
          <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
            <span className="font-semibold text-slate-900">Total Cost:</span>
            <span className="text-xl font-bold text-primary-600">{costEstimate.breakdown.total}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-700">Per Person:</span>
            <span className="font-semibold text-slate-900">{costEstimate.breakdown.per_person}</span>
          </div>
        </div>
      ) : null}

      {/* Export/Share Buttons */}
      {showExportButtons && costEstimate && (
        <div className="space-y-3">
          <button
            onClick={() => handleExport('pdf')}
            className="w-full flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            <Download className="w-5 h-5" />
            Download PDF
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleExport('whatsapp')}
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
            >
              <Smartphone className="w-4 h-4" />
              WhatsApp
            </button>
            <button
              onClick={() => handleExport('email')}
              className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
            >
              <Mail className="w-4 h-4" />
              Email
            </button>
          </div>

          <button
            onClick={() => handleExport('whatsapp')}
            className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
          >
            <Share2 className="w-4 h-4" />
            Get Share Link
          </button>
        </div>
      )}

      {/* Auth Gate Modal */}
      <AuthGateModal
        isOpen={showAuthGate}
        action="download and share your trip"
        onClose={() => setShowAuthGate(false)}
      />

      {/* Share Modal */}
      {showShareModal && costEstimate && (
        <TripShareModal
          isOpen={showShareModal}
          trip={costEstimate}
          config={config}
          tourId={tour?.id}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
