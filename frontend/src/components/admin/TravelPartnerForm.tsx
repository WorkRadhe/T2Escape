'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminGet, adminPost, adminPut } from '@/lib/adminApi';
import DynamicList from './DynamicList';
import Toast from './Toast';

interface Props { initialData?: any; partnerId?: string; }

export default function TravelPartnerForm({ initialData, partnerId }: Props) {
  const router = useRouter();
  const isEdit = !!partnerId;
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [destinations, setDestinations] = useState<any[]>([]);

  const [name, setName] = useState(initialData?.name || '');
  const [partnerType, setPartnerType] = useState(initialData?.partner_type || '');
  const [destinationId, setDestinationId] = useState(initialData?.destination_id || '');
  const [serviceAreas, setServiceAreas] = useState<string[]>(initialData?.service_areas || []);
  const [address, setAddress] = useState(initialData?.address || '');
  const [city, setCity] = useState(initialData?.city || '');
  const [state, setState] = useState(initialData?.state || '');
  const [contactName, setContactName] = useState(initialData?.contact_name || '');
  const [contactPhone, setContactPhone] = useState(initialData?.contact_phone || '');
  const [contactEmail, setContactEmail] = useState(initialData?.contact_email || '');
  const [contactWhatsapp, setContactWhatsapp] = useState(initialData?.contact_whatsapp || '');
  const [vehicleTypes, setVehicleTypes] = useState<string[]>(initialData?.vehicle_types || []);
  const [servicesOffered, setServicesOffered] = useState<string[]>(initialData?.services_offered || []);
  const [pricePerDay, setPricePerDay] = useState(initialData?.price_per_day || '');
  const [commission, setCommission] = useState(initialData?.commission_percent || 0);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [rating, setRating] = useState(initialData?.rating || '');
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);
  const [isVerified, setIsVerified] = useState(initialData?.is_verified || false);

  useEffect(() => {
    adminGet('/destinations').then((res: any) => setDestinations(res.data || [])).catch(() => {});
  }, []);

  async function handleSave() {
    if (!name) { setToast({ message: 'Name is required', type: 'error' }); return; }
    setSaving(true);
    try {
      const body: any = {
        name, partner_type: partnerType || null, destination_id: destinationId || null,
        service_areas: serviceAreas, address: address || null, city: city || null, state: state || null,
        contact_name: contactName || null, contact_phone: contactPhone || null,
        contact_email: contactEmail || null, contact_whatsapp: contactWhatsapp || null,
        vehicle_types: vehicleTypes, services_offered: servicesOffered,
        price_per_day: pricePerDay ? parseFloat(pricePerDay) : null,
        commission_percent: commission, notes: notes || null,
        rating: rating ? parseFloat(rating) : null, is_active: isActive, is_verified: isVerified,
      };
      if (isEdit) {
        await adminPut(`/travel-partners/${partnerId}`, body);
        setToast({ message: 'Partner updated', type: 'success' });
      } else {
        const created = await adminPost('/travel-partners', body);
        setToast({ message: 'Partner created', type: 'success' });
        setTimeout(() => router.push(`/admin/travel-partners/${created.id}/edit`), 800);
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
            <label className={labelCls}>Partner Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Partner Type</label>
            <select value={partnerType} onChange={e => setPartnerType(e.target.value)} className={inputCls}>
              <option value="">Select</option>
              {['cab_operator', 'bus_operator', 'tempo_traveller', 'driver', 'guide', 'activity_provider', 'other'].map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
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
          <div className="md:col-span-2">
            <label className={labelCls}>Address</label>
            <input type="text" value={address} onChange={e => setAddress(e.target.value)} className={inputCls} />
          </div>

          <div className="md:col-span-2 border-t pt-4 mt-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Contact Information</h3>
          </div>
          <div><label className={labelCls}>Contact Name</label><input type="text" value={contactName} onChange={e => setContactName(e.target.value)} className={inputCls} /></div>
          <div><label className={labelCls}>Contact Phone</label><input type="text" value={contactPhone} onChange={e => setContactPhone(e.target.value)} className={inputCls} /></div>
          <div><label className={labelCls}>Contact Email</label><input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} className={inputCls} /></div>
          <div><label className={labelCls}>WhatsApp</label><input type="text" value={contactWhatsapp} onChange={e => setContactWhatsapp(e.target.value)} className={inputCls} /></div>

          <div className="md:col-span-2 border-t pt-4 mt-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Pricing</h3>
          </div>
          <div><label className={labelCls}>Price Per Day</label><input type="number" value={pricePerDay} onChange={e => setPricePerDay(e.target.value)} className={inputCls} /></div>
          <div><label className={labelCls}>Commission %</label><input type="number" step="0.1" value={commission} onChange={e => setCommission(Number(e.target.value))} className={inputCls} /></div>
          <div><label className={labelCls}>Rating</label><input type="number" step="0.1" value={rating} onChange={e => setRating(e.target.value)} className={inputCls} /></div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
              <span className="text-sm text-gray-700">Active</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isVerified} onChange={e => setIsVerified(e.target.checked)} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
              <span className="text-sm text-gray-700">Verified</span>
            </label>
          </div>

          <div className="md:col-span-2 border-t pt-4 mt-2">
            <DynamicList items={vehicleTypes} onChange={setVehicleTypes} label="Vehicle Types" placeholder="e.g. Innova Crysta" />
          </div>
          <div className="md:col-span-2">
            <DynamicList items={servicesOffered} onChange={setServicesOffered} label="Services Offered" placeholder="e.g. Airport pickup" />
          </div>
          <div className="md:col-span-2">
            <DynamicList items={serviceAreas} onChange={setServiceAreas} label="Service Areas" placeholder="e.g. Manali" />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className={inputCls} />
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <button onClick={handleSave} disabled={saving} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 transition">
          {saving ? 'Saving...' : isEdit ? 'Update Partner' : 'Create Partner'}
        </button>
        <button onClick={() => router.push('/admin/travel-partners')} className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">Cancel</button>
      </div>
    </div>
  );
}
