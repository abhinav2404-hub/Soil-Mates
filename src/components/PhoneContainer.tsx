import React from 'react';
import { motion } from 'framer-motion';
import { ScreenId, UserRole, SupportedLanguage } from '../types';
import {
  User,
  Mic,
  ArrowLeft,
  WifiOff,
  ShoppingCart
} from 'lucide-react';
import { SoilMatesLogo } from './SoilMatesLogo';
import {
  TactileButton,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface PhoneContainerProps {
  children: React.ReactNode;
  currentScreen?: ScreenId;
  userRole?: UserRole;
  currentLanguage?: SupportedLanguage;
  cartCount?: number;
  isOnline?: boolean;
  canGoBack?: boolean;
  onGoBack?: () => void;
  onNavigate?: (screen: ScreenId) => void;
  onStartVoice?: (ctx: string) => void;
}

export const PhoneContainer: React.FC<PhoneContainerProps> = ({
  children,
  currentScreen = 's-home',
  userRole = 'farmer',
  currentLanguage = 'Hindi',
  cartCount = 0,
  isOnline = true,
  canGoBack = false,
  onGoBack,
  onNavigate,
  onStartVoice
}) => {
  const isFullBleedPage = currentScreen === 's-login';

  if (isFullBleedPage) {
    return (
      <div
        className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-[var(--cream)] text-[var(--text)] selection:bg-[#347A45] selection:text-white"
        style={{
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)'
        }}
      >
        {children}
      </div>
    );
  }

  const isHindi = currentLanguage === 'Hindi';

  const getRoleLabel = () => {
    if (isHindi) {
      if (userRole === 'farmer') return 'किसान पोर्टल';
      if (userRole === 'vendor') return 'व्यापारी हब';
      if (userRole === 'admin') return 'प्रशासन केंद्र';
      return 'खरीदार बाज़ार';
    }
    if (userRole === 'farmer') return 'Farmer Portal';
    if (userRole === 'vendor') return 'Vendor Hub';
    if (userRole === 'admin') return 'Admin Center';
    return 'Buyer Marketplace';
  };

  const getScreenTitle = (): string => {
    const map: Record<ScreenId, { en: string; hi: string }> = {
      's-login': { en: 'Sign In', hi: 'लॉग इन' },
      's-home': { en: 'Marketplace', hi: 'कृषि बाज़ार' },
      's-farmer': { en: 'Farmer Dashboard', hi: 'किसान डैशबोर्ड' },
      's-vendor': { en: 'Vendor Hub', hi: 'व्यापारी हब' },
      's-admin': { en: 'Admin Command', hi: 'प्रशासन केंद्र' },
      's-ai': { en: 'Crop Doctor', hi: 'फसल डॉक्टर' },
      's-result': { en: 'Screening Report', hi: 'जांच रिपोर्ट' },
      's-market': { en: 'Mandi Prices', hi: 'मंडी भाव' },
      's-sell': { en: 'Sell Harvest', hi: 'फसल बेचें' },
      's-buy': { en: 'Produce Details', hi: 'उत्पाद विवरण' },
      's-cart': { en: 'My Cart', hi: 'मेरा कार्ट' },
      's-payment': { en: 'Checkout & Pay', hi: 'भुगतान करें' },
      's-orders': { en: 'Orders & Dispatch', hi: 'मेरे ऑर्डर' },
      's-track': { en: 'Live Tracking', hi: 'लाइव ट्रैकिंग' },
      's-profile': { en: 'Profile & Settings', hi: 'प्रोफ़ाइल व सेटिंग्स' }
    };
    const entry = map[currentScreen] || { en: 'Soil Mates', hi: 'सोइल मेट्स' };
    return isHindi ? entry.hi : entry.en;
  };

  const pageTitle = getScreenTitle();

  const dashboardScreen: ScreenId =
    userRole === 'farmer'
      ? 's-farmer'
      : userRole === 'vendor'
      ? 's-vendor'
      : userRole === 'admin'
      ? 's-admin'
      : 's-home';

  return (
    <div
      className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-[var(--cream)] text-[var(--text)] selection:bg-[#347A45] selection:text-white"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)'
      }}
    >
      {/* UNIFIED APP TOP BAR (All viewports: 320px phones, foldables, tablets, desktop — no desktop sidebar) */}
      <header
        className="sticky top-0 z-20 min-h-[56px] compact-landscape-header bg-[var(--white)]/95 backdrop-blur-md border-b border-[var(--border)] shadow-2xs"
        style={{
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))'
        }}
      >
        <div className="max-w-5xl mx-auto w-full min-h-[56px] compact-landscape-header py-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0 flex-1">
            {canGoBack && onGoBack && (
              <motion.button
                type="button"
                whileTap={TACTILE_WHILE_TAP}
                transition={TACTILE_TAP_TRANSITION}
                onClick={onGoBack}
                aria-label={isHindi ? 'पीछे जाएं' : 'Go back'}
                className="min-h-[48px] min-w-[44px] rounded-xl flex items-center justify-center text-[var(--text)] hover:bg-[var(--cream2)] cursor-pointer shrink-0"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ArrowLeft className="w-5 h-5" />
                </motion.span>
              </motion.button>
            )}

            <TactileButton
              onClick={() => onNavigate?.(dashboardScreen)}
              className="flex items-center gap-2.5 min-w-0 text-left min-h-[48px] pr-1 flex-1"
              aria-label="Go to Dashboard"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                <SoilMatesLogo size="xs" />
              </motion.span>
              <div className="min-w-0 flex-1">
                <h1 className="font-serif-soil text-[15px] sm:text-base font-bold text-[var(--text)] truncate leading-tight">
                  {pageTitle}
                </h1>
                <p className="text-[11px] sm:text-xs font-medium text-[var(--leaf)] truncate leading-tight">
                  {getRoleLabel()}
                </p>
              </div>
            </TactileButton>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={() => onStartVoice?.(userRole)}
              aria-label={isHindi ? 'बोलकर पूछें' : 'Voice Help'}
              className="min-h-[48px] min-w-[48px] px-2.5 sm:px-3 rounded-xl bg-[var(--amber-pale)] text-[var(--amber-dark)] dark:text-[#F3C46D] border border-[#D99B36]/35 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <Mic className="w-5 h-5 shrink-0" />
              </motion.span>
              <span className="hidden sm:inline text-xs font-bold">
                {isHindi ? 'आवाज़' : 'Voice'}
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={() => onNavigate?.('s-cart')}
              aria-label={isHindi ? 'मेरा कार्ट' : 'Shopping Cart'}
              className="hidden sm:flex min-h-[48px] px-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] items-center justify-center gap-1.5 cursor-pointer relative"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ShoppingCart className="w-4 h-4 text-[var(--leaf)]" />
              </motion.span>
              <span className="text-xs font-bold">{isHindi ? 'कार्ट' : 'Cart'}</span>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.75 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="px-1.5 py-0.5 rounded-full bg-[#183D2A] text-white text-[11px] font-bold tabular-nums"
                >
                  {cartCount}
                </motion.span>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={TACTILE_WHILE_TAP}
              transition={TACTILE_TAP_TRANSITION}
              onClick={() => onNavigate?.('s-profile')}
              aria-label={isHindi ? 'प्रोफ़ाइल' : 'Profile'}
              className={`min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center border cursor-pointer transition-colors ${
                currentScreen === 's-profile'
                  ? 'bg-[#347A45] text-white border-[#347A45]'
                  : 'bg-[#183D2A] text-white border-[#183D2A]'
              }`}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <User className="w-5 h-5" />
              </motion.span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Global Offline Connectivity Banner */}
      {!isOnline && (
        <div
          role="status"
          className="bg-amber-100 dark:bg-amber-950/80 border-b border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 px-3 py-2 text-xs font-semibold flex items-center justify-center gap-2 text-center"
          style={{
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))'
          }}
        >
          <WifiOff className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-300" />
          <span>
            {isHindi
              ? 'आप अभी ऑफ़लाइन हैं। सहेजा गया डेटा दिखाया जा रहा है।'
              : 'You are offline. Showing saved device data where available.'}
          </span>
        </div>
      )}

      {/* Full-Screen Fluid Content Area cleared for bottom nav & horizontal safe areas */}
      <main
        className="flex-1 flex flex-col min-w-0 w-full overflow-x-clip"
        style={{
          paddingBottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)'
        }}
      >
        {children}
      </main>
    </div>
  );
};
