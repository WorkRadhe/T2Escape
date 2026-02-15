'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminGet, adminPost, adminPut, adminUpload, adminDelete } from '@/lib/adminApi';
import DynamicList from './DynamicList';
import ImageUploader from './ImageUploader';
import Toast from './Toast';

interface TourFormProps {
  initialData?: any;
  tourId?: string;
}

const TABS = ['Basic Info', 'Itinerary', 'Highlights', 'Inclusions / Exclusions', 'Locations', 'Images'];

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function TourForm({ initialData, tourId }: TourFormProps) {
  const router = useRouter();
  const isEdit = !!tourId;
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [destinations, setDestinations] = useState<any[]>([]);

  // Basic info
  const [name, setName] = useState(initialData?.name || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [price, setPrice] = useState(initialData?.price || '');
  const [nights, setNights] = useState(initialData?.nights || '');
  const [days, setDays] = useState(initialData?.days || '');
  const [destinationId, setDestinationId] = useState(initialData?.destination_id || '');
  const [tourType, setTourType] = useState(initialData?.tour_type || '');
  const [groupSize, setGroupSize] = useState(initialData?.group_size || '');
  const [languages, setLanguages] = useState(initialData?.languages || '');
  const [googleRating, setGoogleRating] = useState(initialData?.google_rating || '');
  const [googleRatingCount, setGoogleRatingCount] = useState(initialData?.google_rating_count || '');
  const [locationLabel, setLocationLabel] = useState(initialData?.location_label || '');
  const [overview, setOverview] = useState(initialData?.overview || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [shortDescription, setShortDescription] = useState(initialData?.short_description || '');
  const [featured, setFeatured] = useState(initialData?.featured || false);
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '');
  const [sortOrder, setSortOrder] = useState(initialData?.sort_order || 0);

  // Itinerary
  const [itinerary, setItinerary] = useState<{ day: number; title: string; description: string }[]>(
    initialData?.itinerary || []
  );

  // Highlights
  const [highlights, setHighlights] = useState<string[]>(initialData?.highlights || []);

  // Inclusions / Exclusions
  const [inclusions, setInclusions] = useState<string[]>(initialData?.inclusions || []);
  const [exclusions, setExclusions] = useState<string[]>(initialData?.exclusions || []);

  // Tour locations
  const [tourLocations, setTourLocations] = useState<{ day: number; label: string; lat: number; lng: number; map_url: string }[]>(
    initialData?.tour_locations || []
  );

  // Images
  const [images, setImages] = useState<any[]>(initialData?.tour_images || []);
  const [uploading, setUploading] = useState(false);

  // Auto slug
  useEffect(() => {
    if (!isEdit && name) {
      setSlug(slugify(name));
    }
  }, [name, isEdit]);

  // Load destinations
  useEffect(() => {
    adminGet('/destinations')
      .then((res: any) => setDestinations(res.data || []))
      .catch(() => {});
  }, []);

  async function handleSave() {
    if (!name || !slug || !price || !nights || !days) {
      setToast({ message: 'Please fill in all required fields (name, slug, price, nights, days)', type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const body = {
        name, slug,
        price: parseFloat(price),
        nights: parseInt(nights),
        days: parseInt(days),
        destination_id: destinationId || null,
        tour_type: tourType || null,
        group_size: groupSize || null,
        languages: languages || null,
        google_rating: googleRating ? parseFloat(googleRating) : null,
        google_rating_count: googleRatingCount ? parseInt(googleRatingCount) : null,
        location_label: locationLabel || null,
        overview: overview || null,
        description: description || null,
        short_description: shortDescription || null,
        featured,
        is_active: isActive,
        image_url: imageUrl || null,
        sort_order: sortOrder,
        highlights,
        itinerary,
        inclusions,
        exclusions,
        tour_locations: tourLocations,
      };

      if (isEdit) {
        await adminPut(`/tours/${tourId}`, body);
        setToast({ message: 'Tour updated successfully', type: 'success' });
      } else {
        const created = await adminPost('/tours', body);
        setToast({ message: 'Tour created successfully', type: 'success' });
        setTimeout(() => router.push(`/admin/tours/${created.id}/edit`), 1000);
      }
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(file: File) {
    if (!tourId) {
      setToast({ message: 'Save the tour first before uploading images', type: 'error' });
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caption', '');
      formData.append('sort_order', String(images.length));
      const newImage = await adminUpload(`/tours/${tourId}/images`, formData);
      setImages([...images, newImage]);
      setToast({ message: 'Image uploaded', type: 'success' });
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  async function handleImageDelete(imageId: string) {
    try {
      await adminDelete(`/tour-images/${imageId}`);
      setImages(images.filter((img: any) => img.id !== imageId));
      setToast({ message: 'Image deleted', type: 'success' });
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  // Itinerary helpers
  function addItineraryDay() {
    setItinerary([...itinerary, { day: itinerary.length + 1, title: '', description: '' }]);
  }
  function updateItinerary(idx: number, field: string, value: any) {
    const updated = [...itinerary];
    (updated[idx] as any)[field] = value;
    setItinerary(updated);
  }
  function removeItinerary(idx: number) {
    setItinerary(itinerary.filter((_, i) => i !== idx));
  }

  // Location helpers
  function addLocation() {
    setTourLocations([...tourLocations, { day: tourLocations.length + 1, label: '', lat: 0, lng: 0, map_url: '' }]);
  }
  function updateLocation(idx: number, field: string, value: any) {
    const updated = [...tourLocations];
    (updated[idx] as any)[field] = field === 'lat' || field === 'lng' || field === 'day' ? Number(value) : value;
    setTourLocations(updated);
  }
  function removeLocation(idx: number) {
    setTourLocations(tourLocations.filter((_, i) => i !== idx));
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        {TABS.map((tab, idx) => (
          <button
            key={tab}
            onClick={() => setActiveTab(idx)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition border-b-2 ${
              activeTab === idx
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">

        {/* Tab 0: Basic Info */}
        {activeTab === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tour Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500">
                <option value="">Select destination</option>
                {destinations.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.location_type})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (INR) *</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nights *</label>
              <input type="number" value={nights} onChange={(e) => setNights(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Days *</label>
              <input type="number" value={days} onChange={(e) => setDays(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tour Type</label>
              <input type="text" value={tourType} onChange={(e) => setTourType(e.target.value)} placeholder="e.g. Group Tour, Private" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Group Size</label>
              <input type="text" value={groupSize} onChange={(e) => setGroupSize(e.target.value)} placeholder="e.g. 2-15 People" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Languages</label>
              <input type="text" value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="e.g. English, Hindi" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Google Rating</label>
              <input type="number" step="0.1" value={googleRating} onChange={(e) => setGoogleRating(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rating Count</label>
              <input type="number" value={googleRatingCount} onChange={(e) => setGoogleRatingCount(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location Label</label>
              <input type="text" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} placeholder="e.g. Delhi - Manali - Kullu" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hero Image URL</label>
              <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-gray-700">Featured</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
              <textarea value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Overview</label>
              <textarea value={overview} onChange={(e) => setOverview(e.target.value)} rows={4} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
            </div>
          </div>
        )}

        {/* Tab 1: Itinerary */}
        {activeTab === 1 && (
          <div className="space-y-4">
            {itinerary.map((item, idx) => (
              <div key={idx} className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-800">Day {item.day}</h4>
                  <button type="button" onClick={() => removeItinerary(idx)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex gap-3">
                    <div className="w-20">
                      <label className="block text-xs text-gray-500 mb-1">Day #</label>
                      <input type="number" value={item.day} onChange={(e) => updateItinerary(idx, 'day', parseInt(e.target.value))} className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1">Title</label>
                      <input type="text" value={item.title} onChange={(e) => updateItinerary(idx, 'title', e.target.value)} placeholder="e.g. Delhi to Manali" className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Description</label>
                    <textarea value={item.description} onChange={(e) => updateItinerary(idx, 'description', e.target.value)} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
                  </div>
                </div>
              </div>
            ))}
            <button type="button" onClick={addItineraryDay} className="text-sm text-primary-600 hover:text-primary-700 font-medium">+ Add Day</button>
          </div>
        )}

        {/* Tab 2: Highlights */}
        {activeTab === 2 && (
          <DynamicList items={highlights} onChange={setHighlights} label="Highlights" placeholder="e.g. Visit Dal Lake" />
        )}

        {/* Tab 3: Inclusions / Exclusions */}
        {activeTab === 3 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DynamicList items={inclusions} onChange={setInclusions} label="Inclusions" placeholder="e.g. Hotel accommodation" />
            <DynamicList items={exclusions} onChange={setExclusions} label="Exclusions" placeholder="e.g. Flight tickets" />
          </div>
        )}

        {/* Tab 4: Locations */}
        {activeTab === 4 && (
          <div className="space-y-4">
            {tourLocations.map((loc, idx) => (
              <div key={idx} className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-800">Location {idx + 1}</h4>
                  <button type="button" onClick={() => removeLocation(idx)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Day</label>
                    <input type="number" value={loc.day} onChange={(e) => updateLocation(idx, 'day', e.target.value)} className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm" />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-xs text-gray-500 mb-1">Label</label>
                    <input type="text" value={loc.label} onChange={(e) => updateLocation(idx, 'label', e.target.value)} className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Lat</label>
                    <input type="number" step="0.0001" value={loc.lat} onChange={(e) => updateLocation(idx, 'lat', e.target.value)} className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Lng</label>
                    <input type="number" step="0.0001" value={loc.lng} onChange={(e) => updateLocation(idx, 'lng', e.target.value)} className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm" />
                  </div>
                  <div className="col-span-2 md:col-span-5">
                    <label className="block text-xs text-gray-500 mb-1">Map URL</label>
                    <input type="text" value={loc.map_url} onChange={(e) => updateLocation(idx, 'map_url', e.target.value)} className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm" />
                  </div>
                </div>
              </div>
            ))}
            <button type="button" onClick={addLocation} className="text-sm text-primary-600 hover:text-primary-700 font-medium">+ Add Location</button>
          </div>
        )}

        {/* Tab 5: Images */}
        {activeTab === 5 && (
          <div className="space-y-4">
            {!tourId && (
              <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-700">
                Save the tour first to upload images.
              </div>
            )}
            {tourId && <ImageUploader onUpload={handleImageUpload} uploading={uploading} label="Upload Tour Image" />}
            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                {images.map((img: any) => (
                  <div key={img.id} className="relative group rounded-lg overflow-hidden border border-gray-200">
                    <img src={img.image_url} alt={img.caption || 'Tour image'} className="w-full h-32 object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <button
                        onClick={() => handleImageDelete(img.id)}
                        className="rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                    {img.caption && (
                      <p className="px-2 py-1 text-xs text-gray-500 truncate">{img.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Save button */}
      <div className="mt-6 flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 transition"
        >
          {saving ? 'Saving...' : isEdit ? 'Update Tour' : 'Create Tour'}
        </button>
        <button
          onClick={() => router.push('/admin/tours')}
          className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
