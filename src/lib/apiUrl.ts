/**
 * Resolves API endpoints for web and native builds.
 * Local Vite development keeps using the same-origin Express middleware.
 * Production web and Capacitor builds use the hosted ÖğrenGo Kids API.
 */
const configuredApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
const fallbackApiBase = import.meta.env.DEV ? '' : 'https://ogrengo-kids-api.onrender.com';

export const API_BASE_URL = (configuredApiBase || fallbackApiBase).replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}
