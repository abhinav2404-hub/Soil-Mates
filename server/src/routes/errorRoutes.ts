import { Router, Request, Response } from 'express';
import { reportError } from '../services/errorReportingService';

const router = Router();

/**
 * POST /api/errors/report
 * Receives unhandled client-side exceptions (React ErrorBoundary, window.onerror, unhandledrejection)
 * and forwards them server-side to Google Cloud Error Reporting without exposing API keys in the browser.
 */
router.post('/report', (req: Request, res: Response) => {
  const { message, name, stack, componentStack, url, userAgent, source, lineNumber, filePath } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Error report payload requires a message string.'
    });
  }

  const syntheticError = {
    name: typeof name === 'string' ? name.slice(0, 64) : 'ClientError',
    message: `[Client:${typeof source === 'string' ? source : 'web'}] ${message.slice(0, 2000)}`,
    stack: typeof stack === 'string' ? stack.slice(0, 8000) : undefined
  };

  const event = reportError(syntheticError, {
    req,
    source: 'frontend',
    statusCode: 500,
    componentStack: typeof componentStack === 'string' ? componentStack.slice(0, 4000) : undefined,
    reportLocation:
      typeof filePath === 'string'
        ? {
            filePath: filePath.slice(0, 512),
            lineNumber: typeof lineNumber === 'number' ? lineNumber : undefined
          }
        : undefined,
    extra: {
      clientUrl: typeof url === 'string' ? url.slice(0, 512) : undefined,
      clientUserAgent: typeof userAgent === 'string' ? userAgent.slice(0, 256) : undefined
    }
  });

  return res.status(202).json({
    success: true,
    eventTime: event.eventTime,
    service: event.serviceContext.service
  });
});

export default router;
