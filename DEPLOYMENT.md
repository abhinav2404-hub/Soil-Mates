# 🚀 Soil Mates Deployment Guide

## 1. Supported Deployment Targets

### A. Google Cloud Run / AI Studio (Recommended)
Soil Mates is structured for single-container full-stack execution:
1. Ensure `package.json` specifies `"start": "node server.ts"` and `"build": "vite build"`.
2. Configure Container Specifications (`service.yaml`):
   - **Dedicated Memory Limit**: Set to **`1Gi`** (`limits.memory: 1Gi`, `NODE_OPTIONS="--max-old-space-size=1024"`) to ensure reliable startup performance.
   - **Health Check Probes**:
     - Path: **`/api/health`** (or `/health`)
     - Probes: `startupProbe`, `livenessProbe`, and `readinessProbe` verified on port 3000.
3. Deploy via gcloud CLI or Cloud Console:
   ```bash
   gcloud run deploy soil-mates-platform \
     --image gcr.io/soil-mates-prod/app:latest \
     --memory 1Gi \
     --port 3000 \
     --health-check-path /api/health \
     --region asia-east1
   ```
4. Environment Variables:
   - `GEMINI_API_KEY` (automatically injected via AI Studio secrets)
   - `NODE_ENV=production`
   - `PORT=3000`
   - `NODE_OPTIONS="--max-old-space-size=1024"`

### B. Docker Compose (Self-Hosted Linux / VM)
Deploy full-stack services including MongoDB on a standard VPS:
```bash
git clone <repo>
cd soilmates
cp .env.example .env
# Edit .env with your GEMINI_API_KEY and AUTH_SECRET
docker-compose up -d --build
```

### C. Standard Node.js + Managed MongoDB (e.g. MongoDB Atlas)
```bash
# 1. Install production dependencies
npm ci

# 2. Compile frontend assets
npm run build

# 3. Set production environment
export NODE_ENV=production
export PORT=3000
export MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/soilmates"
export GEMINI_API_KEY="your-gemini-key"

# 4. Start production process
npm start
```

---

## 2. Health & Readiness Verification
Check endpoint availability:
```bash
curl -f http://localhost:3000/api/health
```

Expected status output:
```json
{"status":"UP","service":"Soil Mates Agricultural API","database":"connected","version":"1.0.0"}
```

---

## 3. Google Cloud Error Reporting Setup

Soil Mates automatically collects backend, process-level (`uncaughtException` / `unhandledRejection`), and browser exceptions (`ErrorBoundary`, `window.onerror`, `unhandledrejection`) via `server/src/services/errorReportingService.ts`:

1. **Automatic Log Collection (Cloud Run -> Cloud Logging -> Error Reporting)**:
   - Backend exceptions and forwarded frontend reports (`POST /api/errors/report`) write structured `ReportedErrorEvent` JSON payloads directly to `stderr`.
   - Cloud Run automatically routes `stderr` entries into Cloud Logging for Error Reporting analysis.
2. **Error Reporting REST API (Optional Direct API Dispatch)**:
   - Set `GOOGLE_CLOUD_PROJECT` and `ERROR_REPORTING_API_KEY` server environment variables to also submit events directly to `https://clouderrorreporting.googleapis.com/v1beta1/projects/{projectId}/events:report`.
   - API keys remain strictly server-side and are never exposed to client bundles.
3. **Cloud Logging Bucket Requirements**:
   - **Assured Workloads** must be disabled.
   - **Customer-managed encryption keys (CMEK)** must be disabled on all log buckets storing the log entry.
   - Log buckets must be stored in the originating project or routed to an owned destination project log bucket.

---

## 4. Mobile PWA & Browser Compatibility

- **Supported Mobile Browsers**: Android Chrome 111+, Samsung Internet 21+, and iOS Safari 16.4+ (required for Tailwind CSS v4 CSS layers/properties and modern PWA APIs).
- **Compatibility Banner**: Older browsers trigger an inline `"Update your browser"` banner inside `index.html` before hydration.
- **PWA Requirements**: Serve production builds over HTTPS so the `vite-plugin-pwa` Service Worker (`/sw.js`) and Web App Manifest (`/manifest.webmanifest`) enable installation and offline caching.
- **Native Wrappers**: Android Gradle builds use `android/` (`npm run build:apk:debug`), and iOS builds require `npx cap add ios` on macOS with Xcode.
