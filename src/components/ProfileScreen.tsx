import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ScreenId, UserRole, SupportedLanguage } from '../types';
import { AGRI_IMAGES } from '../assets/agriAssets';
import {
  ChevronRight,
  Fingerprint,
  Sun,
  Moon,
  Globe,
  HelpCircle,
  ShieldCheck,
  Bell,
  Download,
  LogOut,
  Camera,
  Sprout,
  Calculator,
  PackagePlus,
  Store,
  TrendingUp
} from 'lucide-react';
import { biometricService } from '../services/biometricService';
import { SafeImage } from './SafeImage';
import { validateAndCompressImage } from '../utils/imageUtils';
import {
  TactileButton,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface ProfileScreenProps {
  userRole: UserRole;
  isDarkMode: boolean;
  currentLanguage: SupportedLanguage;
  onToggleDarkMode: () => void;
  onOpenLanguage: () => void;
  onOpenSupport: () => void;
  onOpenInstallModal?: () => void;
  onOpenYieldCalculator?: () => void;
  onOpenMaterialLister?: () => void;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
  onRequestLogout?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userRole,
  isDarkMode,
  currentLanguage,
  onToggleDarkMode,
  onOpenLanguage,
  onOpenSupport,
  onOpenInstallModal,
  onOpenYieldCalculator,
  onOpenMaterialLister,
  onNavigate,
  onShowToast,
  onRequestLogout
}) => {
  const isAdmin = userRole === 'admin';
  const isFarmer = userRole === 'farmer';
  const isVendor = userRole === 'vendor';
  const isHindi = currentLanguage === 'Hindi';

  const defaultAvatar = isFarmer
    ? AGRI_IMAGES.farmerProfilePortrait
    : AGRI_IMAGES.freshMandiProduce;

  const [avatarUrl, setAvatarUrl] = useState<string>(() => {
    return localStorage.getItem(`soilMatesAvatar_${userRole}`) || defaultAvatar;
  });

  const [priceAlertEnabled, setPriceAlertEnabled] = useState<boolean>(() => {
    return localStorage.getItem('soilMatesPriceAlert10Percent') !== '0';
  });

  const name = isAdmin
    ? 'Soil Mates Operations Admin'
    : isVendor
    ? 'Bhopal Fresh Mart'
    : isFarmer
    ? 'Ramesh Patel'
    : 'Priya Sharma';

  const location = isAdmin
    ? 'Platform Operations, Bhopal'
    : isVendor
    ? 'Karond Mandi, Bhopal'
    : isFarmer
    ? 'Vidisha, Madhya Pradesh'
    : 'Arera Colony, Bhopal';

  const roleBadge = isAdmin
    ? isHindi ? 'प्लेटफ़ॉर्म प्रशासक' : 'Platform Administrator'
    : isVendor
    ? isHindi ? 'सत्यापित कृषि व्यापारी' : 'Verified Agri Vendor'
    : isFarmer
    ? isHindi ? 'सत्यापित किसान भागीदार' : 'Verified Farmer Partner'
    : isHindi ? 'बाज़ार खरीदार' : 'Marketplace Buyer';

  const handleAvatarUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp,image/*';
    input.onchange = async (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;
      try {
        const compressedUrl = await validateAndCompressImage(file, {
          maxWidth: 512,
          maxHeight: 512,
          quality: 0.78
        });
        try {
          localStorage.setItem(`soilMatesAvatar_${userRole}`, compressedUrl);
        } catch {
          onShowToast(
            isHindi
              ? 'डिवाइस स्टोरेज भरा है — केवल इस सत्र के लिए फोटो सेट की गई।'
              : 'Storage full — photo updated for this session only.'
          );
        }
        setAvatarUrl(compressedUrl);
        onShowToast(isHindi ? 'प्रोफ़ाइल फ़ोटो अपडेट हो गई।' : 'Profile photo updated.');
      } catch (err: any) {
        onShowToast(
          err?.message ||
            (isHindi ? 'फ़ोटो प्रोसेस नहीं हो सकी। कृपया दूसरी JPG/PNG चुनें।' : 'Could not load selected image.')
        );
      }
    };
    input.click();
  };

  const handleTogglePriceAlert = () => {
    const next = !priceAlertEnabled;
    setPriceAlertEnabled(next);
    localStorage.setItem('soilMatesPriceAlert10Percent', next ? '1' : '0');
    onShowToast(
      next
        ? isHindi
          ? 'ऐप के भीतर 10% मंडी भाव अंतर हाइलाइट चालू किया गया।'
          : 'In-app 10% Mandi variance highlight enabled (no push notifications).'
        : isHindi
        ? '10% मंडी भाव अंतर हाइलाइट बंद किया गया।'
        : 'In-app Mandi variance highlight turned off.'
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Profile Hero Header */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <TactileButton
              onClick={handleAvatarUpload}
              className="relative w-16 h-16 min-w-[64px] min-h-[64px] rounded-2xl overflow-hidden border-2 border-[#D99B36] shrink-0 group cursor-pointer"
              title="Change profile picture"
            >
              <SafeImage src={avatarUrl} alt={name} className="w-full h-full object-cover" fallbackText="👤" />
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Camera className="w-5 h-5 text-white" />
                </motion.span>
              </div>
            </TactileButton>

            <div className="min-w-0">
              <div className="text-xs font-bold text-[#D99B36]">{roleBadge}</div>
              <h2 className="font-serif-soil text-xl sm:text-2xl font-bold text-white truncate">{name}</h2>
              <p className="text-sm text-[#F8F6EF]/80 mt-0.5 truncate">{location}</p>
            </div>
          </div>

          <TactileButton
            onClick={() => {
              if (onRequestLogout) {
                onRequestLogout();
              } else {
                localStorage.removeItem('soilMatesToken');
                localStorage.removeItem('soilMatesUser');
                onShowToast('Signed out of account.');
                onNavigate('s-login');
              }
            }}
            className="min-h-[48px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <LogOut className="w-4 h-4 text-[#D99B36]" />
            </motion.span>
            <span>{isHindi ? 'साइन आउट' : 'Sign Out'}</span>
          </TactileButton>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Account Summary & Shortcuts */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 text-center">
                <div className="font-serif-soil text-xl font-bold text-[var(--leaf)] tabular-nums">
                  {isVendor ? '₹4.8L' : isFarmer ? '₹1.2L' : '₹1.4K'}
                </div>
                <div className="text-xs font-medium text-[var(--text3)] mt-0.5">
                  {userRole === 'consumer' || userRole === 'buyer'
                    ? isHindi ? 'बचत' : 'Saved'
                    : isHindi ? 'कारोबार' : 'Volume'}
                </div>
              </div>
              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 text-center">
                <div className="font-serif-soil text-xl font-bold text-[var(--leaf)] tabular-nums">
                  {isVendor ? '320' : isFarmer ? '148' : '18'}
                </div>
                <div className="text-xs font-medium text-[var(--text3)] mt-0.5">
                  {isHindi ? 'ऑर्डर' : 'Orders'}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 text-center">
                <div className="font-serif-soil text-xl font-bold text-[var(--amber-dark)] tabular-nums">
                  4.9★
                </div>
                <div className="text-xs font-medium text-[var(--text3)] mt-0.5">
                  {isHindi ? 'ट्रस्ट स्कोर' : 'Trust Rating'}
                </div>
              </div>
            </div>

            {isFarmer && (
              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5">
                <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                  {isHindi ? 'किसान उपकरण' : 'Farmer Tools'}
                </h3>
                <TactileButton
                  onClick={() => onNavigate('s-farmer')}
                  className="w-full min-h-[54px] px-3.5 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] text-sm font-bold flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                      <Sprout className="w-5 h-5" />
                    </motion.span>
                    <span className="truncate">{isHindi ? 'किसान हब और OTP' : 'Farmer Hub & Dispatch OTP'}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </TactileButton>
                {onOpenYieldCalculator && (
                  <TactileButton
                    onClick={onOpenYieldCalculator}
                    className="w-full min-h-[54px] px-3.5 rounded-xl bg-[var(--cream2)] text-[var(--text)] text-sm font-bold flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <Calculator className="w-5 h-5 text-[var(--leaf)]" />
                      </motion.span>
                      <span className="truncate">{isHindi ? 'उपज व मूल्य कैलकुलेटर' : 'Yield & Price Calculator'}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text3)]" />
                  </TactileButton>
                )}
                {onOpenMaterialLister && (
                  <TactileButton
                    onClick={onOpenMaterialLister}
                    className="w-full min-h-[54px] px-3.5 rounded-xl bg-[var(--cream2)] text-[var(--text)] text-sm font-bold flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <PackagePlus className="w-5 h-5 text-[#A6701B]" />
                      </motion.span>
                      <span className="truncate">{isHindi ? 'डेयरी व सामग्री जोड़ें' : 'List Dairy & Farm Materials'}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text3)]" />
                  </TactileButton>
                )}
              </div>
            )}

            {isVendor && (
              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5">
                <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                  {isHindi ? 'विक्रेता उपकरण' : 'Vendor Tools'}
                </h3>
                <TactileButton
                  onClick={() => onNavigate('s-vendor')}
                  className="w-full min-h-[54px] px-3.5 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] text-sm font-bold flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                      <Store className="w-5 h-5" />
                    </motion.span>
                    <span className="truncate">{isHindi ? 'विक्रेता खरीद हब' : 'Vendor Procurement Hub'}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </TactileButton>
                <TactileButton
                  onClick={() => onNavigate('s-sell')}
                  className="w-full min-h-[54px] px-3.5 rounded-xl bg-[var(--cream2)] text-[var(--text)] text-sm font-bold flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                      <PackagePlus className="w-5 h-5 text-[#A6701B]" />
                    </motion.span>
                    <span className="truncate">{isHindi ? 'नई लिस्टिंग बनाएं' : 'Add Store Listing'}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text3)]" />
                </TactileButton>
                <TactileButton
                  onClick={() => onNavigate('s-market')}
                  className="w-full min-h-[54px] px-3.5 rounded-xl bg-[var(--cream2)] text-[var(--text)] text-sm font-bold flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                      <TrendingUp className="w-5 h-5 text-[var(--leaf)]" />
                    </motion.span>
                    <span className="truncate">{isHindi ? 'मंडी भाव बोर्ड' : 'Live Mandi Rates'}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text3)]" />
                </TactileButton>
              </div>
            )}

            {onOpenInstallModal && (
              <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
                <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                  {isHindi ? 'मोबाइल ऐप इंस्टॉल व बिल्ड' : 'Mobile App & Offline Install'}
                </h3>
                <p className="text-sm text-[var(--text3)]">
                  {isHindi
                    ? 'होम स्क्रीन पर ऐप इंस्टॉल करें या Android APK बिल्ड निर्देश देखें।'
                    : 'Install on your home screen or view Android APK build instructions.'}
                </p>
                <TactileButton
                  onClick={onOpenInstallModal}
                  className="w-full min-h-[50px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Download className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>{isHindi ? 'ऐप इंस्टॉल व APK गाइड खोलें' : 'Open App Install & APK Guide'}</span>
                </TactileButton>
              </div>
            )}
          </div>

          {/* Right Column: Large Simple List Rows with Icons */}
          <div className="lg:col-span-7 bg-[var(--white)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)] overflow-hidden">
            {/* Language Switcher */}
            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={onOpenLanguage}
              className="w-full min-h-[64px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cream2)] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <motion.div
                  whileTap={ICON_BOUNCE_WHILE_TAP}
                  className="w-10 h-10 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0"
                >
                  <Globe className="w-5 h-5" />
                </motion.div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'भाषा चुनें (Language)' : 'Language / भाषा'}
                  </div>
                  <div className="text-sm text-[var(--text3)] truncate">Active: {currentLanguage}</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--text3)] shrink-0" />
            </motion.button>

            {/* Theme Preference */}
            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={onToggleDarkMode}
              className="w-full min-h-[64px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cream2)] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <motion.div
                  whileTap={ICON_BOUNCE_WHILE_TAP}
                  className="w-10 h-10 rounded-xl bg-[var(--amber-pale)] text-[#A6701B] dark:text-[#F3C46D] flex items-center justify-center shrink-0"
                >
                  {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </motion.div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'थीम (लाइट / डार्क)' : 'Appearance Theme'}
                  </div>
                  <div className="text-sm text-[var(--text3)] truncate">
                    {isDarkMode ? 'Dark Theme Enabled' : 'Warm Cream Light Theme'}
                  </div>
                </div>
              </div>
              <span className="text-sm font-bold text-[var(--leaf)] shrink-0">
                {isDarkMode ? 'Dark' : 'Light'}
              </span>
            </motion.button>

            {/* Price Alert Preference */}
            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={handleTogglePriceAlert}
              className="w-full min-h-[64px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cream2)] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <motion.div
                  whileTap={ICON_BOUNCE_WHILE_TAP}
                  className="w-10 h-10 rounded-xl bg-[var(--amber-pale)] text-[#A6701B] dark:text-[#F3C46D] flex items-center justify-center shrink-0"
                >
                  <Bell className="w-5 h-5" />
                </motion.div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'मंडी 10% अंतर हाइलाइट' : 'Mandi 10% Variance Highlight'}
                  </div>
                  <div className="text-sm text-[var(--text3)]">
                    {isHindi
                      ? 'केवल ऐप के भीतर हाइलाइट — पुश अलर्ट सक्रिय नहीं हैं'
                      : 'In-app highlight only — push alerts not active'}
                  </div>
                </div>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                  priceAlertEnabled
                    ? 'bg-[var(--leaf-pale)] text-[var(--leaf)]'
                    : 'bg-[var(--cream2)] text-[var(--text3)]'
                }`}
              >
                {priceAlertEnabled ? 'ON' : 'OFF'}
              </span>
            </motion.button>

            {/* Biometric Security */}
            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={async () => {
                const status = await biometricService.checkAvailability();
                if (status.isAvailable) {
                  const verified = await biometricService.authenticate(
                    `Verify ${status.typeName} for Soil Mates security`
                  );
                  onShowToast(
                    verified ? `${status.typeName} verified on this device.` : 'Biometric prompt closed.'
                  );
                } else {
                  onShowToast('Biometrics unavailable on this browser.');
                }
              }}
              className="w-full min-h-[64px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cream2)] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <motion.div
                  whileTap={ICON_BOUNCE_WHILE_TAP}
                  className="w-10 h-10 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0"
                >
                  <Fingerprint className="w-5 h-5" />
                </motion.div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'फिंगरप्रिंट और लॉक सुरक्षा' : 'Biometric Security'}
                  </div>
                  <div className="text-sm text-[var(--text3)] truncate">
                    {isHindi ? 'फ़िंगरप्रिंट या फ़ेस लॉक जांचें' : 'Verify fingerprint or face lock'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--text3)] shrink-0" />
            </motion.button>

            {/* Support Desk */}
            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={onOpenSupport}
              className="w-full min-h-[64px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cream2)] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <motion.div
                  whileTap={ICON_BOUNCE_WHILE_TAP}
                  className="w-10 h-10 rounded-xl bg-[var(--cream2)] text-[var(--text2)] flex items-center justify-center shrink-0"
                >
                  <HelpCircle className="w-5 h-5" />
                </motion.div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'किसान सहायता डेस्क' : 'Farmer Help & Support'}
                  </div>
                  <div className="text-sm text-[var(--text3)] truncate">
                    {isHindi ? 'टोल-फ़्री मदद और सामान्य प्रश्न' : 'Helpline 1800-111-SOIL & FAQs'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--text3)] shrink-0" />
            </motion.button>

            {/* Admin Command Center Shortcut — STRICTLY visible ONLY to Admins */}
            {isAdmin && (
              <motion.button
                type="button"
                whileTap={TACTILE_WHILE_TAP}
                transition={TACTILE_TAP_TRANSITION}
                onClick={() => onNavigate('s-admin')}
                className="w-full min-h-[64px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cream2)] cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <motion.div
                    whileTap={ICON_BOUNCE_WHILE_TAP}
                    className="w-10 h-10 rounded-xl bg-[#183D2A] text-[#D99B36] flex items-center justify-center shrink-0"
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </motion.div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text)]">
                      {isHindi ? 'एडमिन कमांड सेंटर' : 'Admin Command Center'}
                    </div>
                    <div className="text-sm text-[var(--text3)] truncate">
                      {isHindi ? 'प्लेटफ़ॉर्म स्वास्थ्य और APK एक्सपोर्ट' : 'Platform health, catalog & IDE'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[var(--text3)] shrink-0" />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
