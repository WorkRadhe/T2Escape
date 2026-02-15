/** Get or create a persistent visitor UUID for analytics/leads (client-only). */
export function getVisitorUUID(): string {
  if (typeof window === 'undefined') return '';
  let uuid = localStorage.getItem('t2e_visitor');
  if (!uuid) {
    uuid = crypto.randomUUID();
    localStorage.setItem('t2e_visitor', uuid);
  }
  return uuid;
}
