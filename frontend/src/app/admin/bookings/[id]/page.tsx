'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminGet, adminPost, adminPut, adminDelete } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

const STATUS_OPTIONS = ['pending', 'confirmed', 'completed', 'cancelled'];
const PAY_STATUS_OPTIONS = ['unpaid', 'partial', 'paid', 'refunded'];
const SERVICE_TYPES = ['pickup', 'drop', 'sightseeing', 'full_tour', 'transfer'];
const PAY_METHODS = ['cash', 'bank_transfer', 'upi', 'card', 'other'];
const PAY_TYPES = ['customer_received', 'hotel_paid', 'partner_paid'];

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; action: () => void } | null>(null);

  // Edit mode for booking header
  const [editMode, setEditMode] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editPayStatus, setEditPayStatus] = useState('');
  const [editCustTotal, setEditCustTotal] = useState('');
  const [editCostTotal, setEditCostTotal] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Hotels, partners for dropdowns
  const [hotels, setHotels] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);

  // Add hotel form
  const [showAddHotel, setShowAddHotel] = useState(false);
  const [ah, setAh] = useState({ hotel_id: '', day_from: '', day_to: '', check_in: '', check_out: '', nights: '1', room_type: '', cost_price: '0', sell_price: '0', notes: '' });

  // Add transport form
  const [showAddTransport, setShowAddTransport] = useState(false);
  const [at, setAt] = useState({ travel_partner_id: '', day_number: '', service_date: '', service_type: '', vehicle_type: '', cost_price: '0', sell_price: '0', notes: '' });

  // Add payment form
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [ap, setAp] = useState({ payment_type: 'customer_received', amount: '', payment_method: 'bank_transfer', reference_number: '', payment_date: new Date().toISOString().split('T')[0], notes: '' });

  useEffect(() => { loadBooking(); loadDropdowns(); }, [bookingId]);

  async function loadBooking() {
    setLoading(true);
    try {
      const data = await adminGet(`/bookings/${bookingId}`);
      setBooking(data);
      setEditStatus(data.status);
      setEditPayStatus(data.payment_status || 'unpaid');
      setEditCustTotal(data.customer_total || '');
      setEditCostTotal(data.cost_total || '');
      setEditNotes(data.notes || '');
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setLoading(false); }
  }

  async function loadDropdowns() {
    try {
      const h = await adminGet('/hotels?limit=200');
      setHotels(h.data || []);
      const p = await adminGet('/travel-partners?limit=200');
      setPartners(p.data || []);
    } catch {}
  }

  async function updateBooking() {
    try {
      const costFromAssignments =
        (booking.booking_hotels || []).reduce((s: number, h: any) => s + (parseFloat(h.cost_price) || 0), 0) +
        (booking.booking_transport || []).reduce((s: number, t: any) => s + (parseFloat(t.cost_price) || 0), 0);
      const custTotal = editCustTotal ? parseFloat(editCustTotal) : null;
      const costTotal = editCostTotal ? parseFloat(editCostTotal) : costFromAssignments || null;
      const profit = custTotal && costTotal ? custTotal - costTotal : null;

      await adminPut(`/bookings/${bookingId}`, {
        status: editStatus,
        payment_status: editPayStatus,
        customer_total: custTotal,
        cost_total: costTotal,
        profit,
        notes: editNotes || null,
      });
      setToast({ message: 'Booking updated', type: 'success' });
      setEditMode(false);
      loadBooking();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  async function addHotel() {
    try {
      await adminPost(`/bookings/${bookingId}/hotels`, {
        hotel_id: ah.hotel_id,
        day_from: ah.day_from ? parseInt(ah.day_from) : null,
        day_to: ah.day_to ? parseInt(ah.day_to) : null,
        check_in: ah.check_in || null,
        check_out: ah.check_out || null,
        nights: parseInt(ah.nights) || 1,
        room_type: ah.room_type || null,
        cost_price: parseFloat(ah.cost_price) || 0,
        sell_price: parseFloat(ah.sell_price) || 0,
        notes: ah.notes || null,
      });
      setToast({ message: 'Hotel added', type: 'success' });
      setShowAddHotel(false);
      setAh({ hotel_id: '', day_from: '', day_to: '', check_in: '', check_out: '', nights: '1', room_type: '', cost_price: '0', sell_price: '0', notes: '' });
      loadBooking();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  async function addTransport() {
    try {
      await adminPost(`/bookings/${bookingId}/transport`, {
        travel_partner_id: at.travel_partner_id,
        day_number: at.day_number ? parseInt(at.day_number) : null,
        service_date: at.service_date || null,
        service_type: at.service_type || null,
        vehicle_type: at.vehicle_type || null,
        cost_price: parseFloat(at.cost_price) || 0,
        sell_price: parseFloat(at.sell_price) || 0,
        notes: at.notes || null,
      });
      setToast({ message: 'Transport added', type: 'success' });
      setShowAddTransport(false);
      setAt({ travel_partner_id: '', day_number: '', service_date: '', service_type: '', vehicle_type: '', cost_price: '0', sell_price: '0', notes: '' });
      loadBooking();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  async function addPayment() {
    try {
      await adminPost(`/bookings/${bookingId}/payments`, {
        payment_type: ap.payment_type,
        amount: parseFloat(ap.amount),
        payment_method: ap.payment_method || null,
        reference_number: ap.reference_number || null,
        payment_date: ap.payment_date || null,
        notes: ap.notes || null,
      });
      setToast({ message: 'Payment recorded', type: 'success' });
      setShowAddPayment(false);
      setAp({ payment_type: 'customer_received', amount: '', payment_method: 'bank_transfer', reference_number: '', payment_date: new Date().toISOString().split('T')[0], notes: '' });
      loadBooking();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  async function removeItem(type: string, id: string) {
    try {
      await adminDelete(`/${type}/${id}`);
      setToast({ message: 'Removed', type: 'success' });
      setConfirmAction(null);
      loadBooking();
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
  }

  function fmt(n: number | undefined | null) {
    if (n === undefined || n === null) return '-';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  }

  if (loading) return <div className="text-gray-500">Loading booking...</div>;
  if (!booking) return <div className="text-red-500">Booking not found</div>;

  const bh = booking.booking_hotels || [];
  const bt = booking.booking_transport || [];
  const bp = booking.booking_payments || [];

  const hotelCostTotal = bh.reduce((s: number, h: any) => s + (parseFloat(h.cost_price) || 0), 0);
  const hotelSellTotal = bh.reduce((s: number, h: any) => s + (parseFloat(h.sell_price) || 0), 0);
  const transportCostTotal = bt.reduce((s: number, t: any) => s + (parseFloat(t.cost_price) || 0), 0);
  const transportSellTotal = bt.reduce((s: number, t: any) => s + (parseFloat(t.sell_price) || 0), 0);
  const received = bp.filter((p: any) => p.payment_type === 'customer_received').reduce((s: number, p: any) => s + parseFloat(p.amount), 0);
  const paidOut = bp.filter((p: any) => p.payment_type !== 'customer_received').reduce((s: number, p: any) => s + parseFloat(p.amount), 0);

  const inputCls = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500';
  const labelCls = 'block text-xs font-medium text-gray-500 mb-1';
  const cardCls = 'rounded-xl bg-white border border-gray-200 shadow-sm p-5 mb-6';

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {confirmAction && <ConfirmDialog title={confirmAction.title} message={confirmAction.message} onConfirm={confirmAction.action} onCancel={() => setConfirmAction(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Booking Detail</h2>
        <button onClick={() => router.push('/admin/bookings')} className="text-sm text-primary-600 hover:text-primary-800">Back to Bookings</button>
      </div>

      {/* ========== Booking Header ========== */}
      <div className={cardCls}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">{booking.tours?.name || 'Unknown Tour'}</h3>
          {!editMode && (
            <button onClick={() => setEditMode(true)} className="text-sm text-primary-600 hover:text-primary-800 font-medium">Edit</button>
          )}
        </div>
        {editMode ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><label className={labelCls}>Status</label>
              <select value={editStatus} onChange={e => setEditStatus(e.target.value)} className={inputCls}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Payment Status</label>
              <select value={editPayStatus} onChange={e => setEditPayStatus(e.target.value)} className={inputCls}>
                {PAY_STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Customer Total</label>
              <input type="number" value={editCustTotal} onChange={e => setEditCustTotal(e.target.value)} className={inputCls} />
            </div>
            <div><label className={labelCls}>Cost Total</label>
              <input type="number" value={editCostTotal} onChange={e => setEditCostTotal(e.target.value)} className={inputCls} />
            </div>
            <div className="md:col-span-4"><label className={labelCls}>Notes</label>
              <textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} rows={2} className={inputCls} />
            </div>
            <div className="md:col-span-4 flex gap-2">
              <button onClick={updateBooking} className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700">Save</button>
              <button onClick={() => setEditMode(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div><span className="text-gray-400">Status</span><br /><span className="font-medium">{booking.status}</span></div>
            <div><span className="text-gray-400">Dates</span><br /><span className="font-medium">{booking.start_date || '-'} to {booking.end_date || '-'}</span></div>
            <div><span className="text-gray-400">Guests</span><br /><span className="font-medium">{booking.adults}A {booking.children ? `+ ${booking.children}C` : ''}</span></div>
            <div><span className="text-gray-400">Customer Total</span><br /><span className="font-medium text-green-700">{fmt(booking.customer_total)}</span></div>
            <div><span className="text-gray-400">Cost / Profit</span><br /><span className="font-medium">{fmt(booking.cost_total)} / <span className={`${(booking.profit || 0) >= 0 ? 'text-green-700' : 'text-red-600'}`}>{fmt(booking.profit)}</span></span></div>
          </div>
        )}
      </div>

      {/* ========== Financial Summary ========== */}
      <div className={cardCls}>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Financial Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="rounded-lg bg-green-50 p-3">
            <p className="text-xs text-gray-500">Hotel Cost / Sell</p>
            <p className="font-bold">{fmt(hotelCostTotal)} / {fmt(hotelSellTotal)}</p>
          </div>
          <div className="rounded-lg bg-primary-50 p-3">
            <p className="text-xs text-gray-500">Transport Cost / Sell</p>
            <p className="font-bold">{fmt(transportCostTotal)} / {fmt(transportSellTotal)}</p>
          </div>
          <div className="rounded-lg bg-teal-50 p-3">
            <p className="text-xs text-gray-500">Collected from Customer</p>
            <p className="font-bold text-green-700">{fmt(received)}</p>
          </div>
          <div className="rounded-lg bg-orange-50 p-3">
            <p className="text-xs text-gray-500">Paid to Partners</p>
            <p className="font-bold text-orange-700">{fmt(paidOut)}</p>
          </div>
        </div>
      </div>

      {/* ========== Hotel Assignments ========== */}
      <div className={cardCls}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Hotel Stays ({bh.length})</h3>
          <button onClick={() => setShowAddHotel(!showAddHotel)} className="text-sm text-primary-600 hover:text-primary-800 font-medium">
            {showAddHotel ? 'Cancel' : '+ Add Hotel'}
          </button>
        </div>
        {showAddHotel && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="md:col-span-2"><label className={labelCls}>Hotel *</label>
              <select value={ah.hotel_id} onChange={e => setAh({ ...ah, hotel_id: e.target.value })} className={inputCls}>
                <option value="">Select</option>
                {hotels.map(h => <option key={h.id} value={h.id}>{h.name} ({h.city || h.category || ''})</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Day From</label><input type="number" value={ah.day_from} onChange={e => setAh({ ...ah, day_from: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Day To</label><input type="number" value={ah.day_to} onChange={e => setAh({ ...ah, day_to: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Check In</label><input type="date" value={ah.check_in} onChange={e => setAh({ ...ah, check_in: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Check Out</label><input type="date" value={ah.check_out} onChange={e => setAh({ ...ah, check_out: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Nights</label><input type="number" value={ah.nights} onChange={e => setAh({ ...ah, nights: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Room Type</label><input type="text" value={ah.room_type} onChange={e => setAh({ ...ah, room_type: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Cost Price</label><input type="number" value={ah.cost_price} onChange={e => setAh({ ...ah, cost_price: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Sell Price</label><input type="number" value={ah.sell_price} onChange={e => setAh({ ...ah, sell_price: e.target.value })} className={inputCls} /></div>
            <div className="md:col-span-2"><label className={labelCls}>Notes</label><input type="text" value={ah.notes} onChange={e => setAh({ ...ah, notes: e.target.value })} className={inputCls} /></div>
            <div className="md:col-span-4"><button onClick={addHotel} disabled={!ah.hotel_id} className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700 disabled:opacity-50">Add Hotel</button></div>
          </div>
        )}
        {bh.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-gray-500">
                <th className="py-2 pr-3">Hotel</th><th className="py-2 pr-3">Days</th><th className="py-2 pr-3">Dates</th><th className="py-2 pr-3">Room</th><th className="py-2 pr-3">Cost</th><th className="py-2 pr-3">Sell</th><th className="py-2 pr-3">Status</th><th className="py-2"></th>
              </tr></thead>
              <tbody>
                {bh.map((h: any) => (
                  <tr key={h.id} className="border-b border-gray-100">
                    <td className="py-2 pr-3 font-medium">{h.hotels?.name || '-'}</td>
                    <td className="py-2 pr-3">Day {h.day_from || '?'}-{h.day_to || '?'} ({h.nights}N)</td>
                    <td className="py-2 pr-3 text-xs">{h.check_in || '-'} to {h.check_out || '-'}</td>
                    <td className="py-2 pr-3">{h.room_type || '-'}</td>
                    <td className="py-2 pr-3">{fmt(h.cost_price)}</td>
                    <td className="py-2 pr-3">{fmt(h.sell_price)}</td>
                    <td className="py-2 pr-3"><span className={`rounded-full px-2 py-0.5 text-xs ${h.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{h.payment_status}</span></td>
                    <td className="py-2"><button onClick={() => setConfirmAction({ title: 'Remove Hotel', message: `Remove ${h.hotels?.name}?`, action: () => removeItem('booking-hotels', h.id) })} className="text-red-500 text-xs hover:text-red-700">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-xs text-gray-400">No hotel assignments yet.</p>}
      </div>

      {/* ========== Transport Assignments ========== */}
      <div className={cardCls}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Transport ({bt.length})</h3>
          <button onClick={() => setShowAddTransport(!showAddTransport)} className="text-sm text-primary-600 hover:text-primary-800 font-medium">
            {showAddTransport ? 'Cancel' : '+ Add Transport'}
          </button>
        </div>
        {showAddTransport && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="md:col-span-2"><label className={labelCls}>Partner *</label>
              <select value={at.travel_partner_id} onChange={e => setAt({ ...at, travel_partner_id: e.target.value })} className={inputCls}>
                <option value="">Select</option>
                {partners.map(p => <option key={p.id} value={p.id}>{p.name} ({p.partner_type || p.city || ''})</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Day #</label><input type="number" value={at.day_number} onChange={e => setAt({ ...at, day_number: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Service Date</label><input type="date" value={at.service_date} onChange={e => setAt({ ...at, service_date: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Service Type</label>
              <select value={at.service_type} onChange={e => setAt({ ...at, service_type: e.target.value })} className={inputCls}>
                <option value="">Select</option>
                {SERVICE_TYPES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Vehicle</label><input type="text" value={at.vehicle_type} onChange={e => setAt({ ...at, vehicle_type: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Cost Price</label><input type="number" value={at.cost_price} onChange={e => setAt({ ...at, cost_price: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Sell Price</label><input type="number" value={at.sell_price} onChange={e => setAt({ ...at, sell_price: e.target.value })} className={inputCls} /></div>
            <div className="md:col-span-4"><button onClick={addTransport} disabled={!at.travel_partner_id} className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700 disabled:opacity-50">Add Transport</button></div>
          </div>
        )}
        {bt.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-gray-500">
                <th className="py-2 pr-3">Partner</th><th className="py-2 pr-3">Day</th><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Service</th><th className="py-2 pr-3">Vehicle</th><th className="py-2 pr-3">Cost</th><th className="py-2 pr-3">Sell</th><th className="py-2 pr-3">Status</th><th className="py-2"></th>
              </tr></thead>
              <tbody>
                {bt.map((t: any) => (
                  <tr key={t.id} className="border-b border-gray-100">
                    <td className="py-2 pr-3 font-medium">{t.travel_partners?.name || '-'}</td>
                    <td className="py-2 pr-3">Day {t.day_number || '?'}</td>
                    <td className="py-2 pr-3 text-xs">{t.service_date || '-'}</td>
                    <td className="py-2 pr-3">{t.service_type?.replace(/_/g, ' ') || '-'}</td>
                    <td className="py-2 pr-3">{t.vehicle_type || '-'}</td>
                    <td className="py-2 pr-3">{fmt(t.cost_price)}</td>
                    <td className="py-2 pr-3">{fmt(t.sell_price)}</td>
                    <td className="py-2 pr-3"><span className={`rounded-full px-2 py-0.5 text-xs ${t.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{t.payment_status}</span></td>
                    <td className="py-2"><button onClick={() => setConfirmAction({ title: 'Remove Transport', message: `Remove ${t.travel_partners?.name}?`, action: () => removeItem('booking-transport', t.id) })} className="text-red-500 text-xs hover:text-red-700">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-xs text-gray-400">No transport assignments yet.</p>}
      </div>

      {/* ========== Payments ========== */}
      <div className={cardCls}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Payments ({bp.length})</h3>
          <button onClick={() => setShowAddPayment(!showAddPayment)} className="text-sm text-primary-600 hover:text-primary-800 font-medium">
            {showAddPayment ? 'Cancel' : '+ Record Payment'}
          </button>
        </div>
        {showAddPayment && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
            <div><label className={labelCls}>Type *</label>
              <select value={ap.payment_type} onChange={e => setAp({ ...ap, payment_type: e.target.value })} className={inputCls}>
                {PAY_TYPES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Amount (INR) *</label><input type="number" value={ap.amount} onChange={e => setAp({ ...ap, amount: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Method</label>
              <select value={ap.payment_method} onChange={e => setAp({ ...ap, payment_method: e.target.value })} className={inputCls}>
                {PAY_METHODS.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Date</label><input type="date" value={ap.payment_date} onChange={e => setAp({ ...ap, payment_date: e.target.value })} className={inputCls} /></div>
            <div className="md:col-span-2"><label className={labelCls}>Reference #</label><input type="text" value={ap.reference_number} onChange={e => setAp({ ...ap, reference_number: e.target.value })} className={inputCls} /></div>
            <div className="md:col-span-2"><label className={labelCls}>Notes</label><input type="text" value={ap.notes} onChange={e => setAp({ ...ap, notes: e.target.value })} className={inputCls} /></div>
            <div className="md:col-span-4"><button onClick={addPayment} disabled={!ap.amount} className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700 disabled:opacity-50">Record Payment</button></div>
          </div>
        )}
        {bp.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-gray-500">
                <th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Amount</th><th className="py-2 pr-3">Method</th><th className="py-2 pr-3">Reference</th><th className="py-2 pr-3">Notes</th><th className="py-2"></th>
              </tr></thead>
              <tbody>
                {bp.map((p: any) => (
                  <tr key={p.id} className="border-b border-gray-100">
                    <td className="py-2 pr-3 text-xs">{p.payment_date || '-'}</td>
                    <td className="py-2 pr-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.payment_type === 'customer_received' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {p.payment_type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-medium">{fmt(p.amount)}</td>
                    <td className="py-2 pr-3">{p.payment_method?.replace(/_/g, ' ') || '-'}</td>
                    <td className="py-2 pr-3 text-xs">{p.reference_number || '-'}</td>
                    <td className="py-2 pr-3 text-xs text-gray-500">{p.notes || '-'}</td>
                    <td className="py-2"><button onClick={() => setConfirmAction({ title: 'Delete Payment', message: `Delete payment of ${fmt(p.amount)}?`, action: () => removeItem('booking-payments', p.id) })} className="text-red-500 text-xs hover:text-red-700">Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-xs text-gray-400">No payments recorded yet.</p>}
      </div>
    </div>
  );
}
