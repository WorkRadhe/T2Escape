'use client';

import { useState, useRef } from 'react';
import { Mail, Share2, Copy, Check, AlertCircle, Loader } from 'lucide-react';
import { generateTripPDF } from './TripDetailsPDF';
import { useAuth } from '@/hooks/useAuth';

interface TripShareModalProps {
  isOpen: boolean;
  trip: any;
  config: any;
  tourId?: string;
  onClose: () => void;
}

export default function TripShareModal({
  isOpen,
  trip,
  config,
  tourId,
  onClose,
}: TripShareModalProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();

  if (!isOpen) return null;

  const handleCreateExport = async (exportType: 'pdf' | 'email' | 'whatsapp' | 'telegram' | 'link') => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      // Handle PDF generation locally first
      if (exportType === 'pdf') {
        setMessage('Generating PDF...');
        await generateTripPDF(trip, config, user?.full_name || 'User');
        setMessage('PDF downloaded successfully!');
        setTimeout(() => setMessage(''), 2000);
        setLoading(false);
        return;
      }

      // For other export types, call the API
      const response = await fetch('/api/users/me/trip-exports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tour_id: tourId,
          destination_id: trip.destination?.id || '',
          pax: config.pax,
          category: config.category,
          nights: config.nights,
          rooms: config.rooms,
          extra_beds: config.extraBeds,
          children_no_bed: config.childrenNoBed,
          include_transport: config.includeTransport,
          export_type: exportType,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create export');
      }

      const data = await response.json();

      // Handle different export types
      if (exportType === 'whatsapp') {
        const shareUrl = data.shared_url;
        const text = `Check out this amazing trip! ${trip.tour?.name} - ${trip.breakdown.total}. ${shareUrl}`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank');
        setMessage('Opening WhatsApp...');
      } else if (exportType === 'email') {
        setMessage('Email share link copied. You can now send it to friends!');
      } else if (exportType === 'telegram') {
        const shareUrl = data.shared_url;
        const text = `Check out this amazing trip! ${trip.tour?.name} - ${trip.breakdown.total}. ${shareUrl}`;
        const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
        window.open(telegramUrl, '_blank');
        setMessage('Opening Telegram...');
      } else if (exportType === 'link') {
        const shareUrl = data.shared_url;
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setMessage('Share link copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create export');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        {/* Header */}
        <h3 className="text-xl font-bold text-slate-900 mb-2">Share Your Trip</h3>
        <p className="text-sm text-slate-600 mb-6">
          {trip.tour?.name} • {trip.breakdown.total}
        </p>

        {/* Status Messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {message && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
            <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">{message}</p>
          </div>
        )}

        {/* Share Options */}
        <div className="space-y-3 mb-6">
          {/* Download PDF */}
          <button
            onClick={() => handleCreateExport('pdf')}
            disabled={loading}
            className="w-full flex items-center justify-between bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-900 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Share2 className="w-5 h-5" />}
              Download as PDF
            </span>
          </button>

          {/* WhatsApp */}
          <button
            onClick={() => handleCreateExport('whatsapp')}
            disabled={loading}
            className="w-full flex items-center justify-between bg-green-50 hover:bg-green-100 disabled:opacity-50 text-green-900 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Share2 className="w-5 h-5" />}
              Share via WhatsApp
            </span>
          </button>

          {/* Email */}
          <button
            onClick={() => handleCreateExport('email')}
            disabled={loading}
            className="w-full flex items-center justify-between bg-blue-50 hover:bg-blue-100 disabled:opacity-50 text-blue-900 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
              Share via Email
            </span>
          </button>

          {/* Telegram */}
          <button
            onClick={() => handleCreateExport('telegram')}
            disabled={loading}
            className="w-full flex items-center justify-between bg-cyan-50 hover:bg-cyan-100 disabled:opacity-50 text-cyan-900 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Share2 className="w-5 h-5" />}
              Share via Telegram
            </span>
          </button>

          {/* Copy Link */}
          <button
            onClick={() => handleCreateExport('link')}
            disabled={loading}
            className="w-full flex items-center justify-between bg-purple-50 hover:bg-purple-100 disabled:opacity-50 text-purple-900 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Copy className="w-5 h-5" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </span>
          </button>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className="w-full text-slate-600 hover:text-slate-900 font-semibold py-2 px-4 disabled:opacity-50"
        >
          Close
        </button>
      </div>
    </div>
  );
}
