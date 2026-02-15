'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { adminGet, adminPost } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';

export default function NewBookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const leadId = searchParams.get('lead_id');

  const [tours, setTours] = useState<any[]>([]);
  const [lead, setLead] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [tourId, setTourId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [customerTotal, setCustomerTotal] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    adminGet('/tours?limit=200').then((res: any) => setTours(res.data || [])).catch(() => {});
    if (leadId) {
      adminGet(`/leads?limit=200`).then((res: any) => {
        const found = (res.data || []).find((l: any) => l.id === leadId);
        if (found) {
          setLead(found);
          setAdults(found.adults || 1);
          setChildren((found.children_above_12 || 0) + (found.children_5_to_12 || 0));
          if (found.date_of_journey) setStartDate(found.date_of_journey);
          setNotes(`Lead: ${found.full_name} | ${found.email} | ${found.phone}\nDestination: ${found.desired_location || ''}`);
        }
      }).catch(() => {});
    }
  }, [leadId]);

  async function handleSave() {
    if (!tourId) { setToast({ message: 'Please select a tour', type: 'error' }); return; }
    setSaving(true);
    try {
      const body: any = {
        tour_id: tourId,
        status: 'pending',
        start_date: startDate || null,
        end_date: endDate || null,
        adults, children,
        customer_total: customerTotal ? parseFloat(customerTotal) : null,
        notes: notes || null,
        payment_status: 'unpaid',
        source_lead_id: leadId || null,
      };
      const created = await adminPost('/bookings', body);
      setToast({ message: 'Booking created', type: 'success' });
      setTimeout(() => router.push(`/admin/bookings/${created.id}`), 800);
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setSaving(false); }
  }

  const inputCls = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500';
  const labelCls = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        New Booking {lead ? `(from lead: ${lead.full_name})` : ''}
      </h2>
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className={labelCls}>Tour *</label>
            <select value={tourId} onChange={e => setTourId(e.target.value)} className={inputCls}>
              <option value="">Select a tour</option>
              {tours.map((t: any) => <option key={t.id} value={t.id}>{t.name} ({t.days}D/{t.nights}N - INR {t.price})</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Adults</label>
            <input type="number" min={1} value={adults} onChange={e => setAdults(Number(e.target.value))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Children</label>
            <input type="number" min={0} value={children} onChange={e => setChildren(Number(e.target.value))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Customer Total (INR)</label>
            <input type="number" value={customerTotal} onChange={e => setCustomerTotal(e.target.value)} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className={inputCls} />
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 transition">
          {saving ? 'Creating...' : 'Create Booking'}
        </button>
        <button onClick={() => router.push('/admin/bookings')} className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">Cancel</button>
      </div>
    </div>
  );
}
