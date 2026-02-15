const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export type TabVisitPayload = {
  tab: string;
  visitor_uuid?: string;
  user_id?: string;
  referrer?: string;
  page_url?: string;
  previous_tab?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

export async function logTabVisit(payload: TabVisitPayload): Promise<void> {
  try {
    await fetch(`${API_URL}/api/tab-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Fire-and-forget; don't block UI
  }
}
