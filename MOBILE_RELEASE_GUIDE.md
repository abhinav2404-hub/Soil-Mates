# Soil Mates Mobile App and Compatibility Guide

Soil Mates uses Capacitor to package its React web app for mobile. Android is already configured in this repository. The iOS platform package and native iOS project still need to be added. A Progressive Web App (PWA) is also available for supported mobile browsers.

## Platform support

The repository currently uses Capacitor 8. Keep Capacitor platform packages on the same major version.

| Platform | Current state | Build tools | Minimum OS in Capacitor 8 |
| --- | --- | --- | --- |
| Android phone/tablet | Native project included | Node.js 22+, Android Studio 2025.2.1+, Android SDK | Android 7 / API 24+ |
| iPhone/iPad | iOS project not yet added | macOS, Node.js 22+, Xcode 26+ | iOS 15+ |
| Mobile browser/PWA | PWA configuration included | Modern Chrome, Safari, Firefox, or Edge | Current browser version |

These are Capacitor 8 platform requirements, not a promise that every device feature works identically on every device. Check the official [Capacitor 8 support policy](https://capacitorjs.com/docs/v8/main/reference/support-policy) before upgrading the Capacitor major version.

## Prepare the app for a real phone

1. Install dependencies with the package manager you use for this repository.
2. Deploy the Soil Mates API to a reachable HTTPS address.
3. Set `VITE_API_BASE_URL` in your local, untracked `.env` file to that address, for example:
   ```env
   VITE_API_BASE_URL=https://api.example.com
   ```
4. Rebuild the web bundle and sync the native project after changing web code or native plugins.

A phone's `localhost` points to the phone itself, not your development computer. For local device testing, use a reachable test API and make sure the phone can connect to it. The Capacitor config now blocks cleartext HTTP, mixed content, and WebView debugging; prefer an HTTPS test endpoint. If you temporarily enable HTTP for local debugging, use a separate uncommitted debug config and restore the secure settings before a release build. Do not ship an HTTP development URL or API secret in the app. Keep Gemini and database credentials on the server.

## Android

The Android project is already present.

```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

In Android Studio, run the app on an emulator and a physical phone. Use a debug APK for private device testing. For store distribution, create a signed Android App Bundle (AAB) and follow the current Play Console requirements.

## iPhone and iPad

iOS builds require macOS and Xcode. Capacitor documents that iOS apps are built and managed with Xcode; a cloud Mac build service is an option when no Mac is available. The native project still needs an iOS review and device test before release.

1. On macOS, add the iOS package on the same Capacitor 8 line:
   ```bash
   npm install @capacitor/ios@^8
   npx cap add ios
   ```
   Run `npx cap add ios` only once. Commit the resulting iOS project and dependency lockfile.
2. Build and sync the app:
   ```bash
   npm run build
   npx cap sync ios
   npx cap open ios
   ```
3. In Xcode, run on an iPhone simulator and a real iPhone. Configure signing and bundle identifiers before distributing through TestFlight or the App Store.
4. Add clear camera, microphone, and Face ID permission descriptions if those features are used. Ask for each permission only when the user starts the related feature, and explain why it is needed.

See the official [Capacitor iOS guide](https://capacitorjs.com/docs/v8/ios) for platform setup and the [Capacitor environment setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup) for current tools.

## Install as a mobile web app

The repository includes a PWA manifest and service worker configuration.

- **Android:** open the deployed HTTPS site in Chrome and use **Install app** or **Add to Home screen**.
- **iPhone/iPad:** open the deployed HTTPS site in Safari, tap **Share**, then **Add to Home Screen**.

A PWA is the quickest way to share a test build. Camera, background work, push messages, and biometrics can vary by browser and operating system. Use the native Capacitor build when those integrations are required.

## Make the app more useful for farmers and buyers

Prioritize improvements that reduce confusion and work reliably on low-cost phones:

1. **Low-bandwidth use:** keep pages light, compress crop photos before upload, show upload progress, and provide a retry action that does not submit the same order twice.
2. **Offline clarity:** let users read clearly dated cached market information and saved guidance; label stale data, and never imply cached prices are current. Queue only safe, repeatable actions for sync.
3. **Safer crop advice:** show uncertainty, distinguish AI guidance from verified expert advice, localize units and language, and avoid presenting pesticide instructions as a substitute for local agronomist guidance.
4. **Accessible controls:** use readable text, strong contrast, screen-reader labels, keyboard support, and large touch targets. Make voice input optional and provide a text alternative.
5. **Trust and privacy:** explain how photos and location are used, request only necessary permissions, protect authentication tokens, and provide account/data deletion controls.
6. **Useful notifications:** make alerts opt-in, relevant, easy to mute, and quiet-hours aware. Push notifications need platform setup and a working server; do not show a notification toggle until delivery is implemented.

## Stability and release checklist

No team can guarantee a glitch-free app on every phone and network. These steps catch the most common failures before users encounter them:

- Build and type-check on every change; add automated checks for login, diagnosis upload, marketplace listing, checkout, and order tracking.
- Test a device matrix: an older/small Android phone, a current Android phone, an Android tablet, a supported iPhone, and a small-screen iPhone.
- Test slow and lost connections, app resume after backgrounding, denied camera/microphone permissions, large photos, expired sessions, and API errors.
- Check text scaling, keyboard overlap, safe areas, orientation, screen readers, and reduced-motion preferences.
- Use HTTPS in production. Do not enable mixed content or WebView debugging in a store build. Confirm production Capacitor configuration before signing.
- Monitor API health and crashes, show human-readable error/retry states, and release to a small test group before a wider rollout.

Use the version-specific [Capacitor Android guide](https://capacitorjs.com/docs/v8/android) and [Capacitor configuration reference](https://capacitorjs.com/docs/v8/config) when preparing native builds.
