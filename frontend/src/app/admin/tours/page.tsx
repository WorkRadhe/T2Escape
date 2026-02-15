'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminGet, adminDelete, adminUpload, getAdminAuthHeaders } from '@/lib/adminApi';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import Toast from '@/components/admin/Toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function AdminToursPage() {
  const [tours, setTours] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadTours();
  }, [search]);

  async function loadTours() {
    setLoading(true);
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      const res = await adminGet<{ data: any[]; count: number }>(`/tours${params}`);
      setTours(res.data);
      setCount(res.count);
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await adminDelete(`/tours/${deleteId}`);
      setToast({ message: 'Tour deactivated', type: 'success' });
      setDeleteId(null);
      loadTours();
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  async function downloadTemplate() {
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`${API_URL}/api/admin/tours/excel-template`, { headers });
      if (!res.ok) {
        throw new Error('Failed to download template');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tours_upload_template.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setToast({ message: e.message || 'Could not download template', type: 'error' });
    }
  }

  async function handleExcelUpload() {
    if (!excelFile) {
      setToast({ message: 'Please choose an Excel file first.', type: 'error' });
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', excelFile);
      const result = await adminUpload('/tours/upload-excel', formData);
      const created = result.created || 0;
      const updated = result.updated || 0;
      const errors = result.errors || [];
      let message = `Imported: ${created} created, ${updated} updated.`;
      if (errors.length) {
        message += ` ${errors.length} row(s) had issues (check console).`;
        // eslint-disable-next-line no-console
        console.error('Excel import errors:', errors);
      }
      setToast({ message, type: errors.length ? 'error' : 'success' });
      setExcelFile(null);
      (document.getElementById('tours-excel-input') as HTMLInputElement | null)?.value && ((document.getElementById('tours-excel-input') as HTMLInputElement).value = '');
      loadTours();
    } catch (e: any) {
      setToast({ message: e.message || 'Upload failed', type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog
        open={!!deleteId}
        title="Deactivate Tour"
        message="This will hide the tour from the public website. Are you sure?"
        confirmLabel="Deactivate"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Tours ({count})</h2>
          <p className="mt-1 text-xs text-gray-500">
            Use the Excel template to bulk create or update tours. Existing tours are matched by slug.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={downloadTemplate}
            className="rounded-lg border border-gray-300 px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition"
          >
            Download Excel Template
          </button>
          <label className="flex items-center gap-2 text-xs sm:text-sm">
            <input
              id="tours-excel-input"
              type="file"
              accept=".xlsx,.xlsm"
              onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
              className="text-xs sm:text-sm"
            />
            <button
              type="button"
              onClick={handleExcelUpload}
              disabled={uploading}
              className="rounded-lg bg-green-600 px-3 py-1.5 text-xs sm:text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60 transition"
            >
              {uploading ? 'Importing…' : 'Upload & Import'}
            </button>
          </label>
          <Link
            href="/admin/tours/new"
            className="rounded-lg bg-primary-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-primary-700 transition"
          >
            + New Tour
          </Link>
        </div>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search tours by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Destination</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Price</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Days/Nights</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tours.map((tour) => (
                <tr key={tour.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {tour.name}
                    {tour.featured && (
                      <span className="ml-2 inline-block rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                        Featured
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{tour.destinations?.name || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">&#8377;{Number(tour.price).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {tour.days}D / {tour.nights}N
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        tour.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {tour.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/tours/${tour.id}/edit`}
                        className="rounded bg-primary-50 px-3 py-1 text-xs font-medium text-primary-600 hover:bg-primary-100 transition"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => setDeleteId(tour.id)}
                        className="rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100 transition"
                      >
                        Deactivate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {tours.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No tours found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
