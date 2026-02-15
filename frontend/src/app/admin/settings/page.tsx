'use client';

import { useEffect, useState } from 'react';
import { adminGet, adminPut } from '@/lib/adminApi';
import Toast from '@/components/admin/Toast';

interface Setting {
  id: string;
  key: string;
  value: any;
  category: string;
  is_secret: boolean;
  description: string | null;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editedValues, setEditedValues] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => { loadSettings(); }, []);

  async function loadSettings() {
    setLoading(true);
    try {
      const res = await adminGet<{ data: Setting[] }>('/settings');
      setSettings(res.data);
      const vals: Record<string, string> = {};
      res.data.forEach((s: Setting) => {
        vals[s.key] = typeof s.value === 'string' ? s.value : JSON.stringify(s.value);
      });
      setEditedValues(vals);
    } catch (e: any) { setToast({ message: e.message, type: 'error' }); }
    finally { setLoading(false); }
  }

  async function saveSetting(key: string) {
    setSavingKey(key);
    try {
      let val: any = editedValues[key];
      // Try to parse JSON
      try { val = JSON.parse(val); } catch {}
      await adminPut(`/settings/${key}`, { value: val });
      setToast({ message: `${key} updated`, type: 'success' });
    } catch (e: any) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setSavingKey(null);
    }
  }

  // Group by category
  const categories: Record<string, Setting[]> = {};
  settings.forEach((s) => {
    if (!categories[s.category]) categories[s.category] = [];
    categories[s.category].push(s);
  });

  const categoryOrder = ['general', 'tabs', 'social', 'auth', 'email', 'apis', 'integrations', 'google_ads', 'tracking', 'features'];
  const sortedCategories = Object.keys(categories).sort((a, b) => {
    const ai = categoryOrder.indexOf(a);
    const bi = categoryOrder.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>

      {loading ? <p className="text-gray-500">Loading...</p> : (
        <div className="space-y-6">
          {sortedCategories.map((category) => (
            <div key={category} className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{category.replace(/_/g, ' ')}</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {categories[category].map((setting) => (
                  <div key={setting.key} className="px-5 py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <label className="block text-sm font-medium text-gray-800">{setting.key}</label>
                      {setting.description && <p className="text-xs text-gray-400 mt-0.5">{setting.description}</p>}
                      {setting.is_secret && <span className="text-xs text-red-400">Secret</span>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {typeof setting.value === 'boolean' || editedValues[setting.key] === 'true' || editedValues[setting.key] === 'false' ? (
                        <select
                          value={editedValues[setting.key]}
                          onChange={(e) => setEditedValues({ ...editedValues, [setting.key]: e.target.value })}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm w-24"
                        >
                          <option value="true">true</option>
                          <option value="false">false</option>
                        </select>
                      ) : (setting.category === 'tabs' || setting.key.includes('trending') || setting.key.includes('_icon') ? (
                        <textarea
                          value={editedValues[setting.key] || ''}
                          onChange={(e) => setEditedValues({ ...editedValues, [setting.key]: e.target.value })}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm w-96 min-h-[60px]"
                          placeholder={setting.key.includes('trending') ? '["Manali", "Goa"]' : undefined}
                        />
                      ) : (
                        <input
                          type={setting.is_secret ? 'password' : 'text'}
                          value={editedValues[setting.key] || ''}
                          onChange={(e) => setEditedValues({ ...editedValues, [setting.key]: e.target.value })}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm w-64"
                        />
                      ))}
                      <button
                        onClick={() => saveSetting(setting.key)}
                        disabled={savingKey === setting.key}
                        className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700 disabled:opacity-50 transition"
                      >
                        {savingKey === setting.key ? '...' : 'Save'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
