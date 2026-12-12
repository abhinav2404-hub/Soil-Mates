import { API_BASE_URL } from '../config/env';

interface ClientErrorPayload {
  name?: string;
  message: string;
  stack?: string;
  componentStack?: string;
  source?: string;
  filePath?: string;
  lineNumber?: number;
}

const recentErrorKeys = new Map<string, number>();
const DEDUP_WINDOW_MS = 10000;
let initialized = false;

function shouldThrottle(key: string): boolean {
  const now = Date.now();
  const lastSent = recentErrorKeys.get(key);
  if (lastSent && now - lastSent < DEDUP_WINDOW_MS) {
    return true;
  }
  recentErrorKeys.set(key, now);
  if (recentErrorKeys.size > 50) {
    const oldestKey = recentErrorKeys.keys().next().value;
    if (oldestKey) recentErrorKeys.delete(oldestKey);
  }
  return false;
}

export async function reportClientError(
  error: unknown,
  meta: { source?: string; componentStack?: string; filePath?: string; lineNumber?: number } = {}
): Promise<void> {
  const errObj =
    error instanceof Error
      ? error
      : typeof error === 'string'
      ? new Error(error)
      : new Error(String(error ?? 'Unknown client error'));

  const dedupKey = `${errObj.name}:${errObj.message}:${meta.source || 'web'}`;
  if (shouldThrottle(dedupKey)) {
    return;
  }

  const payload: ClientErrorPayload = {
    name: errObj.name || 'Error',
    message: errObj.message || 'Unknown client error',
    stack: errObj.stack,
    componentStack: meta.componentStack,
    source: meta.source || 'web',
    filePath: meta.filePath,
    lineNumber: meta.lineNumber
  };

  try {
    await fetch(`${API_BASE_URL}/api/errors/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        ...payload,
        url: typeof window !== 'undefined' ? window.location.pathname : '/',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined
      })
    });
  } catch {
    // Do not throw recursively if error reporting network call fails
  }
}

export function initGlobalErrorReporting(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('error', (event: ErrorEvent) => {
    // Ignore benign ResizeObserver browser warnings
    if (event.message?.includes('ResizeObserver loop')) return;
    void reportClientError(event.error || event.message, {
      source: 'window.onerror',
      filePath: event.filename,
      lineNumber: event.lineno
    });
  });

  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    void reportClientError(event.reason, {
      source: 'unhandledrejection'
    });
  });
}
