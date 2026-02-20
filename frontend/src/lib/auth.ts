/**
 * Get the canonical site URL for OAuth redirects.
 * Must match exactly one of the Redirect URLs in Supabase Dashboard.
 * Set NEXT_PUBLIC_SITE_URL in Vercel to your production URL (e.g. https://www.ticket2escape.in)
 */
export function getSiteUrl(): string {
  if (typeof window !== 'undefined') {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (siteUrl) return siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`;
    return window.location.origin + '/';
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) return siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`;
  return 'https://www.ticket2escape.in/';
}

/**
 * Build redirect URL for OAuth. Must be in Supabase Redirect URLs list.
 */
export function getRedirectTo(path = '/'): string {
  const base = getSiteUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return cleanPath === '/' ? base : `${base.replace(/\/$/, '')}${cleanPath}`;
}
