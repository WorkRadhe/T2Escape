'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminGet, adminPost, adminPut } from '@/lib/adminApi';
import DynamicList from './DynamicList';
import Toast from './Toast';

interface HotelFormProps { initialData?: any; hotelId?: string; }

export default function HotelForm({ initialData, hotelId }: HotelFormProps) {
  const router = useRouter();
  const isEdit = !!hotelId;
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [destinations, setDestinations] = useState<any[]>([]);

  const [name, setName] = useState(initialData?.name || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [category, setCategory] = useState(initialData?.category || '');
  const [destinationId, setDestinationId] = useState(initialData?.destination_id || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [city, setCity] = useState(initialData?.city || '');
  const [state, setState] = useState(initialData?.state || '');
  const [pincode, setPincode] = useState(initialData?.pincode || '');
  const [contactName, setContactName] = useState(initialData?.contact_name || '');
  const [contactPhone, setContactPhone] = useState(initialData?.contact_phone || '');
  const [contactEmail, setContactEmail] = useState(initialData?.contact_email || '');
  const [contactWhatsapp, setContactWhatsapp] = useState(initialData?.contact_whatsapp || '');
  const [roomTypes, setRoomTypes] = useState<string[]>(
    (initialData?.room_types || []).map((r: any) => typeof r === 'string' ? r : JSON.stringify(r))
  );
  const [amenities, setAmenities] = useState<string[]>(initialData?.amenities || []);
  const [priceMin, setPriceMin] = useState(initialData?.price_range_min || '');
  const [priceMax, setPriceMax] = useState(initialData?.price_range_max || '');
  const [commission, setCommission] = useState(initialData?.commission_percent || 0);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [rating, setRating] = useState(initialData?.rating || '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);
  const [isPreferred, setIsPreferred] = useState(initialData?.is_preferred || false);
  const [feeOverridesJson, setFeeOverridesJson] = useState(
    initialData?.fee_overrides ? JSON.stringify(initialData.fee_overrides, null, 2) : ''
  );

  useEffect(() => {
    if (!isEdit && name) setSlug(name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  }, [name, isEdit]);

  useEffect(() => {
    adminGet('/destinations').then((res: any) => setDestinations(res.data || [])).catch(() => {});
  }, []);

  async function handleSave() {
    if (!name || !slug) { setToast({ message: 'Name and slug are required', type: 'error' }); return; }
    setSaving(true);
    try {
      const body: any = {
        name, slug, category: category || null, destination_id: destinationId || null,
        address: address || null, city: city || null, state: state || null, pincode: pincode || null,
        contact_name: contactName || null, contact_phone: contactPhone || null,
        contact_email: contactEmail || null, contact_whatsapp: contactWhatsapp || null,
        room_types: roomTypes, amenities,
        price_range_min: priceMin ? parseFloat(priceMin) : null,
        price_range_max: priceMax ? parseFloat(priceMax) : null,
        commission_percent: commission, notes: notes || null,
        rating: rating ? parseFloat(rating) : null, is_active: isActive, is_preferred: isPreferred,
        fee_overrides: (() => {
          if (!feeOverridesJson.trim()) return null;
          try { return JSON.parse(feeOverridesJson); } catch { return null; }
        })(),
      };
      if (isEdit) {
        await adminPut(`/hotels/${hotelId}`, body);
        setToast({ message: 'Hotel updated', type: 'success' });
      } else {
        const created = await adminPost('/hotels', body);
        setToast({ message: 'Hotel created', type: 'success' });
        setTimeout(() => router.push(`/admin/hotels/${created.id}/edit`), 800);
      }
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setSaving(false); }
  }

  const inputCls = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500';
  const labelCls = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className={labelCls}>Hotel Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input type="text" value={slug} onChange={e => setSlug(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className={inputCls}>
              <option value="">Select</option>
              {['budget', 'standard', '3-star', '4-star', '5-star', 'luxury', 'boutique', 'homestay', 'resort'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Destination</label>
            <select value={destinationId} onChange={e => setDestinationId(e.target.value)} className={inputCls}>
              <option value="">Select</option>
              {destinations.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>City</label>
            <input type="text" value={city} onChange={e => setCity(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>State</label>
            <input type="text" value={state} onChange={e => setState(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Pincode</label>
            <input type="text" value={pincode} onChange={e => setPincode(e.target.value)} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Address</label>
            <input type="text" value={address} onChange={e => setAddress(e.target.value)} className={inputCls} />
          </div>

          <div className="md:col-span-2 border-t pt-4 mt-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Contact Information</h3>
          </div>
          <div>
            <label className={labelCls}>Contact Name</label>
            <input type="text" value={contactName} onChange={e => setContactName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Contact Phone</label>
            <input type="text" value={contactPhone} onChange={e => setContactPhone(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Contact Email</label>
            <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>WhatsApp</label>
            <input type="text" value={contactWhatsapp} onChange={e => setContactWhatsapp(e.target.value)} className={inputCls} />
          </div>

          <div className="md:col-span-2 border-t pt-4 mt-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Pricing & Commission</h3>
          </div>
          <div>
            <label className={labelCls}>Price Range Min</label>
            <input type="number" value={priceMin} onChange={e => setPriceMin(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Price Range Max</label>
            <input type="number" value={priceMax} onChange={e => setPriceMax(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Commission %</label>
            <input type="number" step="0.1" value={commission} onChange={e => setCommission(Number(e.target.value))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Rating</label>
            <input type="number" step="0.1" value={rating} onChange={e => setRating(e.target.value)} className={inputCls} />
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
              <span className="text-sm text-gray-700">Active</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isPreferred} onChange={e => setIsPreferred(e.target.checked)} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
              <span className="text-sm text-gray-700">Preferred Partner</span>
            </label>
          </div>

          <div className="md:col-span-2 border-t pt-4 mt-2">
            <DynamicList items={roomTypes} onChange={setRoomTypes} label="Room Types" placeholder="e.g. Deluxe Double" />
          </div>
          <div className="md:col-span-2">
            <DynamicList items={amenities} onChange={setAmenities} label="Amenities" placeholder="e.g. Free WiFi" />
          </div>

          <div className="md:col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Fee overrides (optional)</label>
            <textarea
              value={feeOverridesJson}
              onChange={e => setFeeOverridesJson(e.target.value)}
              rows={2}
              className={inputCls}
              placeholder='{"GST": 12} to override global GST % for this hotel only'
            />
            <p className="text-xs text-gray-500 mt-1">JSON object. Override fee values for this hotel (e.g. GST, Service Fee). Leave empty to use global fees.</p>
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 transition">
          {saving ? 'Saving...' : isEdit ? 'Update Hotel' : 'Create Hotel'}
        </button>
        <button onClick={() => router.push('/admin/hotels')} className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">Cancel</button>
      </div>
    </div>
  );
}
