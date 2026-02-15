'use client';

import { useEffect, useState } from 'react';
import { adminGet } from '@/lib/adminApi';

interface DashboardStats {
  tours_total: number;
  tours_active: number;
  destinations: number;
  blog_posts: number;
  reviews_pending: number;
  reviews_approved: number;
  testimonials: number;
  leads_new: number;
  leads_total: number;
  searches_30d: number;
}

interface BookingStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  revenue_total: number;
  cost_total: number;
  profit_total: number;
  payments_received: number;
  payments_pending_from_customers: number;
  payments_to_hotels: number;
  payments_to_partners: number;
  payments_pending_to_partners: number;
}

function fmt(n: number | undefined) {
  if (n === undefined || n === null) return '-';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bStats, setBStats] = useState<BookingStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet<DashboardStats>('/dashboard').then(setStats).catch((e) => setError(e.message));
    adminGet<BookingStats>('/bookings/stats').then(setBStats).catch(() => {});
  }, []);

  if (error) {
    return <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>;
  }

  if (!stats) {
    return <div className="text-gray-500">Loading dashboard...</div>;
  }

  const cards = [
    { label: 'Total Tours', value: stats.tours_total, sub: `${stats.tours_active} active`, color: 'bg-primary-500', href: '/admin/tours' },
    { label: 'Destinations', value: stats.destinations, sub: 'all types', color: 'bg-green-500', href: '/admin/destinations' },
    { label: 'Blog Posts', value: stats.blog_posts, sub: 'published', color: 'bg-purple-500', href: '/admin/blog' },
    { label: 'Pending Reviews', value: stats.reviews_pending, sub: `${stats.reviews_approved} approved`, color: 'bg-yellow-500', href: '/admin/reviews' },
    { label: 'Testimonials', value: stats.testimonials, sub: 'total', color: 'bg-pink-500', href: '/admin/testimonials' },
    { label: 'New Leads', value: stats.leads_new, sub: `${stats.leads_total} total`, color: 'bg-orange-500', href: '/admin/leads' },
    { label: 'Searches (30d)', value: stats.searches_30d ?? 0, sub: 'search analytics', color: 'bg-indigo-500', href: '/admin/search-analytics' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

      {/* Content stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {cards.map((card) => (
          <a
            key={card.label}
            href={card.href}
            className="rounded-xl bg-white border border-gray-200 p-5 shadow-sm hover:shadow-md transition group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="mt-1 text-3xl font-bold text-gray-900">{card.value}</p>
                <p className="mt-1 text-xs text-gray-400">{card.sub}</p>
              </div>
              <div className={`h-12 w-12 rounded-lg ${card.color} flex items-center justify-center text-white opacity-80 group-hover:opacity-100 transition`}>
                <span className="text-lg font-bold">{card.value}</span>
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Booking & Financial stats */}
      {bStats && (
        <>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Bookings & Revenue</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            <a href="/admin/bookings" className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm hover:shadow-md transition">
              <p className="text-xs text-gray-500">Total Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{bStats.total}</p>
              <p className="text-xs text-gray-400">{bStats.confirmed} confirmed</p>
            </a>
            <div className="rounded-xl bg-green-50 border border-green-200 p-4">
              <p className="text-xs text-gray-500">Revenue</p>
              <p className="text-2xl font-bold text-green-700">{fmt(bStats.revenue_total)}</p>
              <p className="text-xs text-gray-400">confirmed + completed</p>
            </div>
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-4">
              <p className="text-xs text-gray-500">Total Cost</p>
              <p className="text-2xl font-bold text-orange-700">{fmt(bStats.cost_total)}</p>
              <p className="text-xs text-gray-400">hotels + transport</p>
            </div>
            <div className={`rounded-xl ${bStats.profit_total >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'} border p-4`}>
              <p className="text-xs text-gray-500">Profit / Loss</p>
              <p className={`text-2xl font-bold ${bStats.profit_total >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>{fmt(bStats.profit_total)}</p>
              <p className="text-xs text-gray-400">revenue - cost</p>
            </div>
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-4">
              <p className="text-xs text-gray-500">Collected</p>
              <p className="text-2xl font-bold text-teal-700">{fmt(bStats.payments_received)}</p>
              <p className="text-xs text-gray-400">{fmt(bStats.payments_pending_from_customers)} pending</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
            <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500">Pending Bookings</p>
              <p className="text-xl font-bold text-yellow-600">{bStats.pending}</p>
            </div>
            <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500">Completed</p>
              <p className="text-xl font-bold text-green-600">{bStats.completed}</p>
            </div>
            <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500">Paid to Hotels</p>
              <p className="text-xl font-bold text-gray-700">{fmt(bStats.payments_to_hotels)}</p>
            </div>
            <div className="rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
              <p className="text-xs text-gray-500">Paid to Partners</p>
              <p className="text-xl font-bold text-gray-700">{fmt(bStats.payments_to_partners)}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
