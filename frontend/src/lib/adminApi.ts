/**
 * Admin API helper – attaches Supabase JWT to all requests.
 */
import { supabase } from './supabaseClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function getAdminAuthHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Not authenticated');
  }
  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function adminGet<T = any>(path: string): Promise<T> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch(`${API_URL}/api/admin${path}`, { headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export async function adminPost<T = any>(path: string, body: any): Promise<T> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch(`${API_URL}/api/admin${path}`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export async function adminPut<T = any>(path: string, body: any): Promise<T> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch(`${API_URL}/api/admin${path}`, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export async function adminDelete<T = any>(path: string): Promise<T> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch(`${API_URL}/api/admin${path}`, {
    method: 'DELETE',
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export async function adminUpload(path: string, formData: FormData): Promise<any> {
  const headers = await getAdminAuthHeaders();
  const res = await fetch(`${API_URL}/api/admin${path}`, {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Upload failed');
  }
  return res.json();
}
