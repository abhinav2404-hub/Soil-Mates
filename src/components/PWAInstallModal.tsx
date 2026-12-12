import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  Smartphone,
  CheckCircle,
  Copy,
  QrCode,
  Shield,
  Sparkles,
  Terminal,
  X
} from 'lucide-react';
import QRCode from 'qrcode';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  BottomSheetModal,
  TactileButton,
  TACTILE_WHILE_TAP,
  TACTILE_TAP_TRANSITION,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  onShowToast
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<'qr-test' | 'direct' | 'apk-build' | 'instructions'>('qr-test');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const mobileUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/`
    : '';

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(mobileUrl, {
        width: 240,
        margin: 1.5,
        color: {
          dark: '#183D2A',
          light: '#FFFFFF'
        }
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Error generating QR:', err));
    }
  }, [isOpen, mobileUrl]);

  const handleCopy = (code: string, label: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(label);
    onShowToast(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) {
        onShowToast('Soil Mates installed successfully to your home screen!');
        onClose();
      }
    } else {
      onShowToast('Use browser menu (⋮) -> "Install app" or "Add to Home screen"');
    }
  };

  const capacitorCommands = `# 1. Install dependencies
npm install

# 2. Build web assets & sync Capacitor Android
npm run build
npx cap sync android

# 3. Compile APK via Gradle (requires Android SDK & JDK 17+)
npm run build:apk:debug
# Output: android/app/build/outputs/apk/debug/app-debug.apk`;

  const iosCommands = `# Requires macOS + Xcode + CocoaPods
npm run build
npx cap add ios   # First time only
npx cap sync ios
npx cap open ios  # Archive & sign in Xcode`;

  const bubblewrapCommands = `# 1. Install Google Bubblewrap CLI (Official WebAPK tool)
npm install -g @bubblewrap/cli

# 2. Build signed Android APK directly from PWA manifest:
bubblewrap init --manifest="${mobileUrl}manifest.webmanifest"
bubblewrap build

# Result: app-release-signed.apk generated!`;

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="sm:max-w-lg"
      ariaLabel="Mobile Test and APK Hub"
    >
      <div className="bg-[var(--white)] flex flex-col overflow-x-hidden">
        {/* Header */}
        <div className="p-4 bg-[#183D2A] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#347A45] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[#D99B36]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-soil text-base font-bold text-white flex items-center gap-2 flex-wrap">
                <span>Mobile Test & APK Hub</span>
                <span className="text-[10px] bg-[#347A45] text-white px-2 py-0.5 rounded border border-white/20">
                  PWA + APK
                </span>
              </h3>
              <p className="text-xs text-white/75 truncate">
                Phone launch, WebAPK & APK package
              </p>
            </div>
          </div>
          <TactileButton
            onClick={onClose}
            aria-label="Close mobile and APK hub"
            className="min-w-[48px] min-h-[48px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        {/* Honest Native & PWA Notice */}
        <div className="mx-3.5 mt-3 p-3.5 bg-[var(--leaf-pale)] text-[var(--text)] rounded-2xl border border-[#347A45]/30 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-[var(--leaf)]">
              Installable PWA + Capacitor 8 Android
            </div>
            <div className="text-xs text-[var(--text2)] mt-0.5 leading-snug">
              Install directly on your phone browser, or build a real APK with Gradle / GitHub Actions.
            </div>
          </div>
          <TactileButton
            onClick={() => setActiveTab('direct')}
            className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[#183D2A] text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Install PWA
          </TactileButton>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[var(--cream2)] border-b border-[var(--border)] p-1.5 gap-1.5 shrink-0 overflow-x-auto no-scrollbar mt-3">
          {[
            { id: 'qr-test' as const, label: 'Test on Phone', icon: QrCode },
            { id: 'direct' as const, label: '1-Click PWA', icon: Smartphone },
            { id: 'apk-build' as const, label: 'APK Build', icon: Terminal },
            { id: 'instructions' as const, label: 'GitHub CI', icon: Shield }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <TactileButton
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] py-1.5 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[var(--white)] text-[#183D2A] dark:text-[#63B376] shadow-xs border border-[var(--border)]'
                    : 'text-[var(--text2)] hover:text-[var(--text)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Icon className="w-4 h-4" />
                </motion.span>
                <span>{tab.label}</span>
              </TactileButton>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-4 space-y-3.5 text-sm text-[var(--text)] bg-[var(--cream)]">
          {activeTab === 'qr-test' && (
            <div className="space-y-3.5 text-center">
              <div className="bg-[var(--leaf-pale)] border border-[#347A45]/25 rounded-2xl p-3.5 text-left flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#347A45] shrink-0 mt-0.5" />
                <div className="text-sm text-[var(--text)] leading-relaxed">
                  <strong>Instant Mobile Launch:</strong> Scan the QR code with your phone camera to open Soil Mates with live scanner and Crop Doctor camera support.
                </div>
              </div>

              <div className="inline-block p-3.5 bg-white rounded-2xl border-2 border-[#183D2A] shadow-md">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scan to open on mobile"
                    className="w-40 h-40 mx-auto rounded-xl"
                  />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center bg-[var(--cream2)] rounded-xl text-sm text-[var(--text3)]">
                    Generating QR...
                  </div>
                )}
                <div className="mt-1.5 text-xs font-bold text-[#183D2A]">
                  Scan with Android or iPhone Camera
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[var(--white)] p-2 rounded-xl border border-[var(--border)] text-left">
                <input
                  type="text"
                  readOnly
                  value={mobileUrl}
                  className="flex-1 min-w-0 bg-transparent text-xs font-mono text-[var(--text2)] outline-hidden truncate select-all px-1"
                />
                <TactileButton
                  onClick={() => handleCopy(mobileUrl, 'Mobile URL')}
                  className="min-h-[48px] px-3 py-1.5 rounded-lg bg-[#183D2A] text-white font-bold text-xs flex items-center gap-1.5 shrink-0 hover:bg-[#23543B] cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Copy className="w-3.5 h-3.5" />
                  </motion.span>
                  <span>{copiedCode === 'Mobile URL' ? 'Copied!' : 'Copy'}</span>
                </TactileButton>
              </div>

              <p className="text-xs text-[var(--text3)] leading-relaxed">
                Supports Android Chrome 111+, Samsung Internet 21+, and iOS Safari 16.4+.
              </p>
            </div>
          )}

          {activeTab === 'direct' && (
            <div className="space-y-3.5">
              <div className="bg-[var(--leaf-pale)] border border-[#347A45]/25 rounded-2xl p-3.5 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#347A45] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-[var(--text)] text-sm">
                    Progressive Web App (WebAPK)
                  </h4>
                  <p className="text-sm text-[var(--text2)] leading-relaxed">
                    Soil Mates supports standalone installation on Android Chrome and iOS Safari with offline caching.
                  </p>
                </div>
              </div>

              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#183D2A] flex items-center justify-center text-white shadow-md">
                  <Smartphone className="w-7 h-7 text-[#D99B36]" />
                </div>
                <div>
                  <div className="font-bold text-base text-[var(--text)]">
                    Soil Mates Mobile Edition
                  </div>
                  <div className="text-xs text-[var(--text3)] tabular-nums">
                    Package: com.soilmates.app
                  </div>
                </div>

                {isInstalled ? (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf2)] text-sm font-bold">
                    <CheckCircle className="w-4 h-4" />
                    <span>App is already installed</span>
                  </div>
                ) : (
                  <TactileButton
                    onClick={handleInstallClick}
                    className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-[#347A45] hover:bg-[#2a6539] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Download className="w-4 h-4" />
                    </motion.span>
                    <span>Install App on Home Screen</span>
                  </TactileButton>
                )}
              </div>

              <div className="border border-[var(--border)] rounded-2xl p-4 bg-[var(--white)] space-y-2">
                <div className="font-bold text-sm text-[var(--text)] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#347A45]" />
                  <span>Install steps in Android Chrome:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--text2)]">
                  <li>Open the URL in <strong>Google Chrome</strong> on Android.</li>
                  <li>Tap the <strong>menu (⋮)</strong> icon in the top right.</li>
                  <li>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
                </ol>
              </div>

              {isIOS && (
                <div className="border border-[#347A45]/30 bg-[var(--leaf-pale)] rounded-xl p-3.5 space-y-1 text-sm text-[var(--text)]">
                  <div className="font-bold">iPhone / iPad Safari Steps:</div>
                  <p>Tap the <strong>Share</strong> icon in Safari and choose <strong>"Add to Home Screen"</strong>.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'apk-build' && (
            <div className="space-y-3.5">
              <div className="p-3.5 bg-[var(--white)] border border-[#347A45]/40 rounded-2xl space-y-1.5">
                <div className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5 flex-wrap">
                  <span>Capacitor 8 Native Builds (Android & iOS)</span>
                  <span className="bg-[#347A45] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    SDK READY
                  </span>
                </div>
                <div className="text-xs sm:text-sm text-[var(--text2)] leading-relaxed">
                  APK and IPA binaries are compiled natively using Android Studio / Gradle (Android) or macOS Xcode (iOS) from the commands below.
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-[var(--leaf2)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Option 1: Capacitor & Gradle
                  </span>
                  <TactileButton
                    onClick={() => handleCopy(capacitorCommands, 'Capacitor Build Script')}
                    className="min-h-[48px] px-3 py-1 rounded-lg bg-[var(--white)] border border-[var(--border)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Copy className="w-3.5 h-3.5" />
                    </motion.span>
                    <span>{copiedCode === 'Capacitor Build Script' ? 'Copied!' : 'Copy'}</span>
                  </TactileButton>
                </div>
                <pre className="bg-[#183D2A] text-[#F8F6EF] p-3 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre">
                  {capacitorCommands}
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-[var(--leaf2)] flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5" />
                    Option 2: iOS App via Xcode (macOS)
                  </span>
                  <TactileButton
                    onClick={() => handleCopy(iosCommands, 'iOS Build Script')}
                    className="min-h-[48px] px-3 py-1 rounded-lg bg-[var(--white)] border border-[var(--border)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Copy className="w-3.5 h-3.5" />
                    </motion.span>
                    <span>{copiedCode === 'iOS Build Script' ? 'Copied!' : 'Copy'}</span>
                  </TactileButton>
                </div>
                <pre className="bg-[#183D2A] text-[#F8F6EF] p-3 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre">
                  {iosCommands}
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-[var(--leaf2)] flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    Option 3: Google Bubblewrap WebAPK
                  </span>
                  <TactileButton
                    onClick={() => handleCopy(bubblewrapCommands, 'Bubblewrap Build Script')}
                    className="min-h-[48px] px-3 py-1 rounded-lg bg-[var(--white)] border border-[var(--border)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Copy className="w-3.5 h-3.5" />
                    </motion.span>
                    <span>{copiedCode === 'Bubblewrap Build Script' ? 'Copied!' : 'Copy'}</span>
                  </TactileButton>
                </div>
                <pre className="bg-[#183D2A] text-[#D99B36] p-3 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre">
                  {bubblewrapCommands}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'instructions' && (
            <div className="space-y-3.5">
              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
                <h4 className="font-bold text-[var(--text)] text-sm flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#347A45]" />
                  <span>Automated GitHub Actions APK Build</span>
                </h4>
                <p className="text-sm text-[var(--text2)] leading-relaxed">
                  Workflow file <code className="bg-[var(--cream2)] px-1.5 py-0.5 rounded font-mono text-xs">.github/workflows/build-apk.yml</code> builds the Android APK in CI.
                </p>
                <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--text2)] pt-1">
                  <li>Push this project to your GitHub repository.</li>
                  <li>Open the <strong>Actions</strong> tab.</li>
                  <li>Select <strong>"Build Android APK"</strong> and click <strong>"Run workflow"</strong>.</li>
                  <li>Download the compiled <strong>.apk</strong> artifact after completion.</li>
                </ol>
              </div>

              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
                <div className="font-bold text-sm text-[var(--text)]">
                  Android Packaging Files
                </div>
                <ul className="space-y-1.5 text-sm text-[var(--text2)]">
                  <li>• <code className="font-mono text-[var(--leaf2)] font-bold text-xs">capacitor.config.ts</code></li>
                  <li>• <code className="font-mono text-[var(--leaf2)] font-bold text-xs">android/app/build.gradle</code></li>
                  <li>• <code className="font-mono text-[var(--leaf2)] font-bold text-xs">.github/workflows/build-apk.yml</code></li>
                  <li>• <code className="font-mono text-[var(--leaf2)] font-bold text-xs">public/pwa-192x192.png & pwa-512x512.png</code></li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[var(--white)] border-t border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
          <span className="text-xs text-[var(--text3)] truncate">
            Soil Mates Mobile PWA & APK
          </span>
          <TactileButton
            onClick={onClose}
            className="min-h-[48px] px-5 py-2 rounded-xl bg-[#183D2A] text-white font-bold text-sm hover:bg-[#23543B] cursor-pointer shrink-0"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
              Done
            </motion.span>
          </TactileButton>
        </div>
      </div>
    </BottomSheetModal>
  );
};
