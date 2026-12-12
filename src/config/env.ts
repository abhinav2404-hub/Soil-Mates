import { Capacitor } from '@capacitor/core';

const rawBaseUrl = String((import.meta as any).env?.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

const isProdBuild = Boolean((import.meta as any).env?.PROD);

export const isNativePlatform = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export const API_BASE_URL: string = rawBaseUrl;

/**
 * In web/PWA builds, an empty VITE_API_BASE_URL uses same-origin relative `/api/*` routes.
 * In native Capacitor (Android/iOS) builds, relative URLs resolve to localhost inside the WebView,
 * so production mobile builds must set VITE_API_BASE_URL to an HTTPS API origin.
 */
export function getNativeApiConfigError(): string | null {
  if (!isNativePlatform()) {
    return null;
  }
  if (!API_BASE_URL) {
    return 'Mobile API URL is not configured. Rebuild with VITE_API_BASE_URL=https://your-api-domain.';
  }
  if (isProdBuild && !API_BASE_URL.startsWith('https://')) {
    return 'Production mobile builds require an HTTPS VITE_API_BASE_URL.';
  }
  return null;
}
