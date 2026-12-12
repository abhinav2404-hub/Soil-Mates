import { Request } from 'express';

export interface ErrorReportContext {
  req?: Request;
  user?: string;
  statusCode?: number;
  source?: 'backend' | 'frontend' | 'process';
  componentStack?: string;
  reportLocation?: {
    filePath?: string;
    lineNumber?: number;
    functionName?: string;
  };
  extra?: Record<string, unknown>;
}

export interface CloudReportedErrorEvent {
  '@type': 'type.googleapis.com/google.devtools.clouderrorreporting.v1beta1.ReportedErrorEvent';
  eventTime: string;
  severity: 'ERROR' | 'CRITICAL';
  serviceContext: {
    service: string;
    version: string;
  };
  message: string;
  context?: {
    httpRequest?: {
      method: string;
      url: string;
      userAgent?: string;
      referrer?: string;
      responseStatusCode?: number;
      remoteIp?: string;
    };
    user?: string;
    reportLocation?: {
      filePath?: string;
      lineNumber?: number;
      functionName?: string;
    };
  };
}

function getServiceContext() {
  return {
    service: process.env.K_SERVICE || process.env.SERVICE_NAME || 'soil-mates-platform',
    version: process.env.K_REVISION || process.env.APP_VERSION || '2.7.0'
  };
}

function sanitizeUrl(rawUrl: string): string {
  if (!rawUrl) return '/';
  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    // Redact sensitive query parameters if present
    for (const key of ['token', 'key', 'apiKey', 'api_key', 'password', 'secret']) {
      if (parsed.searchParams.has(key)) {
        parsed.searchParams.set(key, '[REDACTED]');
      }
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return rawUrl.slice(0, 512);
  }
}

function parseStackLocation(stack?: string): { filePath?: string; lineNumber?: number; functionName?: string } | undefined {
  if (!stack) return undefined;
  const lines = stack.split('\n');
  for (const line of lines.slice(1)) {
    const match = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?/);
    if (match) {
      return {
        functionName: match[1] || '<anonymous>',
        filePath: match[2],
        lineNumber: parseInt(match[3], 10) || 1
      };
    }
  }
  return undefined;
}

export function buildReportedErrorEvent(
  error: Error | { message: string; stack?: string; name?: string } | string,
  ctx: ErrorReportContext = {}
): CloudReportedErrorEvent {
  const errObj =
    typeof error === 'string'
      ? new Error(error)
      : error instanceof Error
      ? error
      : Object.assign(new Error(error.message || 'Unknown error'), {
          name: error.name || 'Error',
          stack: error.stack
        });

  const baseMessage = errObj.stack || `${errObj.name || 'Error'}: ${errObj.message}`;
  const fullMessage = ctx.componentStack
    ? `${baseMessage}\nComponent Stack:${ctx.componentStack}`
    : baseMessage;

  const event: CloudReportedErrorEvent = {
    '@type': 'type.googleapis.com/google.devtools.clouderrorreporting.v1beta1.ReportedErrorEvent',
    eventTime: new Date().toISOString(),
    severity: ctx.source === 'process' ? 'CRITICAL' : 'ERROR',
    serviceContext: getServiceContext(),
    message: fullMessage.slice(0, 16000)
  };

  const contextObj: CloudReportedErrorEvent['context'] = {};

  if (ctx.req) {
    const forwardedFor = ctx.req.headers['x-forwarded-for'];
    const remoteIp = Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : typeof forwardedFor === 'string'
      ? forwardedFor.split(',')[0].trim()
      : ctx.req.ip;

    contextObj.httpRequest = {
      method: ctx.req.method || 'GET',
      url: sanitizeUrl(ctx.req.originalUrl || ctx.req.url || '/'),
      userAgent: typeof ctx.req.headers['user-agent'] === 'string' ? ctx.req.headers['user-agent'].slice(0, 256) : undefined,
      referrer: typeof ctx.req.headers['referer'] === 'string' ? sanitizeUrl(ctx.req.headers['referer']) : undefined,
      responseStatusCode: ctx.statusCode || 500,
      remoteIp
    };
  }

  const userId = ctx.user || (ctx.req as any)?.user?.id || (ctx.req as any)?.user?.email;
  if (userId) {
    contextObj.user = String(userId).slice(0, 128);
  }

  const location = ctx.reportLocation || parseStackLocation(errObj.stack);
  if (location?.filePath) {
    contextObj.reportLocation = location;
  }

  if (Object.keys(contextObj).length > 0) {
    event.context = contextObj;
  }

  return event;
}

async function sendToErrorReportingRestApi(event: CloudReportedErrorEvent): Promise<void> {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCP_PROJECT_ID;
  const apiKey = process.env.ERROR_REPORTING_API_KEY;
  if (!projectId || !apiKey) {
    return;
  }

  const endpoint = `https://clouderrorreporting.googleapis.com/v1beta1/projects/${encodeURIComponent(
    projectId
  )}/events:report?key=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => response.statusText);
      process.stderr.write(
        JSON.stringify({
          severity: 'WARNING',
          message: `[ErrorReporting] REST API events:report returned HTTP ${response.status}: ${detail.slice(0, 256)}`
        }) + '\n'
      );
    }
  } catch (err: any) {
    process.stderr.write(
      JSON.stringify({
        severity: 'WARNING',
        message: `[ErrorReporting] REST API delivery skipped: ${err?.message || 'network unavailable'}`
      }) + '\n'
    );
  }
}

/**
 * Reports an application exception or error event to Google Cloud Error Reporting.
 * 1. Emits a Cloud Logging structured ReportedErrorEvent JSON entry to stderr (automatically collected by Cloud Run).
 * 2. Optionally forwards to the Cloud Error Reporting REST API (`events:report`) when project & API key are configured.
 */
export function reportError(
  error: Error | { message: string; stack?: string; name?: string } | string,
  ctx: ErrorReportContext = {}
): CloudReportedErrorEvent {
  const event = buildReportedErrorEvent(error, ctx);

  // Automatic Cloud Logging / Cloud Run stderr collection
  try {
    process.stderr.write(JSON.stringify(event) + '\n');
  } catch {
    console.error('[ErrorReporting]', event.message);
  }

  // Non-blocking Cloud Error Reporting REST API dispatch if configured
  void sendToErrorReportingRestApi(event);

  return event;
}

let processHandlersRegistered = false;

export function registerProcessErrorHandlers(): void {
  if (processHandlersRegistered) return;
  processHandlersRegistered = true;

  process.on('uncaughtException', (err: Error) => {
    reportError(err, { source: 'process' });
  });

  process.on('unhandledRejection', (reason: unknown) => {
    const err = reason instanceof Error ? reason : new Error(`Unhandled Promise Rejection: ${String(reason)}`);
    reportError(err, { source: 'process' });
  });
}
