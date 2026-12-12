# 📱 Soil Mates — Android APK Generation & Native Build Guide

This document details how to generate and distribute native Android APKs for **Soil Mates** (`com.soilmates.app`) using Capacitor and Android Studio.

---

## 🚀 Application Startup Flow

```text
Android Device Launches APK
            │
            ▼
Capacitor Loads React Application (Vite bundle in android/app/src/main/assets/public)
            │
            ▼
Authentication State Check (localStorage: soilMatesToken & soilMatesUser)
            ├─────────────────────────────────────────┐
            ▼                                         ▼
   [Token Present & Valid]                  [No Token / Unauthenticated]
            │                                         │
            ▼                                         ▼
Home Dashboard directly (`s-home`)        Login Screen directly (`s-login`)
(or Farmer Hub `s-farmer` if farmer)    (NO splash/welcome page shown)
```

---

## 🛠️ Target Platforms & Architecture

- **Compile SDK**: Android API Level 36
- **Minimum SDK**: Android 7.0 (API Level 24; Capacitor Chrome/WebView 111+ recommended for CSS/Tailwind v4 features)
- **Capacitor Version**: Capacitor 8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/app`)
- **Configuration**: Defined in `capacitor.config.ts` (`androidScheme: 'https'`)

### Prerequisites for Compiling
1. **Node.js**: v18+ or v20+
2. **Android Studio**: Ladybug / Meerkat / Koala (2024.2+)
3. **Android SDK**: API Level 34, 35, or 36 installed via Android Studio SDK Manager
4. **Java Development Kit (JDK)**: JDK 17 or JDK 21 (bundled with Android Studio)

---

## 📦 Required Commands for Project Setup & Sync

Run these commands from the root directory:

```bash
# 1. Install all dependencies
npm install

# 2. Compile production web assets
npm run build

# 3. Synchronize web assets and plugins to Android native project
npx cap sync android

# 4. Open project in Android Studio
npx cap open android
```

---

## 🔨 Method 1: Building Debug APK (`.apk`)

A Debug APK is ideal for immediate testing on physical Android smartphones or emulators.

### Option A: Using Android Studio GUI (Easiest)
1. Run `npx cap open android` to open the `android/` directory in Android Studio.
2. Wait for Gradle sync to complete.
3. In the top menu bar, select:
   **Build** ➔ **Build Bundle(s) / APK(s)** ➔ **Build APK(s)**.
4. When the notification appears:
   Click **"locate"** or find your generated APK at:
   ```text
   android/app/build/outputs/apk/debug/app-debug.apk
   ```
5. Transfer `app-debug.apk` to your phone via USB, Google Drive, WhatsApp, or ADB:
   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

### Option B: Using Command Line (Gradle Wrapper)
Without opening Android Studio, you can compile the debug APK directly from your terminal:

```bash
cd android
./gradlew assembleDebug
cd ..
```
The resulting APK is generated at:
`android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 🔐 Method 2: Building Production / Release APK (`.apk`) via `gradlew assembleRelease`

For generating a release APK ready for device testing, QA distribution, or Play Store upload:

### Quick Command (Automated Build & Gradle Release Script)
Run from project root:
```bash
npm run build:apk:release
```
This automatically compiles web assets (`npm run build`), syncs native Capacitor plugins (`cap sync android`), and executes `gradlew assembleRelease` inside the `android/` directory.

### Step-by-Step Manual Gradle Release Build
1. **Build Web App & Sync Native Assets**:
   ```bash
   npm run build
   npx cap sync android
   ```
2. **Navigate to the Native Android Directory**:
   ```bash
   cd android
   ```
3. **Execute Gradle Release Command**:
   - **Linux / macOS / Bash**: `./gradlew assembleRelease`
   - **Windows PowerShell / Command Prompt**: `gradlew.bat assembleRelease`
4. **Locate Generated Output Release APK**:
   ```text
   android/app/build/outputs/apk/release/app-release.apk
   (or app-release-unsigned.apk)
   ```

---

## 🖥️ Backend & API Configuration for Android

When running on an Android physical device, `localhost:3000` points to the Android phone itself. You must configure the API URL:

### 1. In Local Development / LAN Testing
Point `VITE_API_BASE_URL` in your `.env` to your computer's local Wi-Fi IP:
```env
VITE_API_BASE_URL=http://192.168.1.50:3000
```
Then run:
```bash
npm run build
npx cap sync android
```

### 2. In Production / Cloud Hosted
Point to your hosted URL (e.g. Cloud Run, Railway, Render, VPS):
```env
VITE_API_BASE_URL=https://your-soilmates-domain.com
```

### 3. Cleartext Traffic (Debug Only)
Cleartext HTTP traffic (`android:usesCleartextTraffic="true"`) is scoped strictly to `android/app/src/debug/AndroidManifest.xml` for local LAN testing (`debug` builds), while release builds enforce HTTPS via `capacitor.config.ts` and `android/app/src/main/AndroidManifest.xml`.

---

## 👆 Biometric (Fingerprint & Face) Authentication

Soil Mates integrates native biometric authentication powered by `@aparajita/capacitor-biometric-auth` and Android `BiometricPrompt`:
1. **Hardware Detection**: Checks real device hardware via `BiometricAuth.checkBiometry()`. On web browsers without native hardware biometrics, biometric unlock is unavailable and password login is used.
2. **Saved-Session Unlock**: Unlocks only an already-saved authenticated session ("Keep me signed in") after real biometric verification—never bypassing password validation.
3. **Android Permissions**: `android.permission.USE_BIOMETRIC` and `android.permission.USE_FINGERPRINT` are declared in `AndroidManifest.xml`.
4. **Fallback Handling**: Cancelled or failed biometric prompts cleanly direct users back to password sign-in.

---

## 🍎 iOS Native Wrapper (macOS + Xcode)

To generate and build the iOS target on macOS:
```bash
npm install
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```
Configure signing in Xcode and ensure CocoaPods is installed.

---

## 🗄️ MongoDB Setup

1. **Local MongoDB**:
   ```bash
   docker compose -f docker-compose.database.yml up -d
   ```
   MongoDB starts on `localhost:27017` and Mongo Express starts on `http://localhost:8081`.

2. **MongoDB Atlas (Cloud)**:
   Set `MONGODB_URI` in `.env`:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/soilmates?retryWrites=true&w=majority
   ```

3. **In-Memory Store (Zero-Dependency)**:
   If MongoDB is unreachable or omitted, Soil Mates automatically runs on its resilient in-memory hybrid store pre-seeded with 8 authentic agricultural produce lots and mandi rates.
