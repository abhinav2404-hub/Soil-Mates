import type { CapacitorConfig } from '@capacitor/cli';

const isDevMode = process.env.CAP_DEV_MODE === 'true';

const config: CapacitorConfig = {
  appId: 'com.soilmates.app',
  appName: 'Soil Mates',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    cleartext: isDevMode
  },
  android: {
    allowMixedContent: isDevMode,
    captureInput: true,
    webContentsDebuggingEnabled: isDevMode
  },
  ios: {
    contentInset: 'automatic',
    allowsLinkPreview: false
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: '#183D2A',
      showSpinner: false
    }
  }
};

export default config;
