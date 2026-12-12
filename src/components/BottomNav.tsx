import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScreenId, SupportedLanguage, UserRole } from '../types';
import {
  Sprout,
  Stethoscope,
  TrendingUp,
  PackagePlus,
  Home,
  Store,
  Package,
  ShieldCheck,
  ShoppingCart,
  HelpCircle,
  MoreHorizontal,
  User,
  Mic,
  QrCode,
  Globe,
  Sun,
  Moon,
  Download,
  LogOut,
  X,
  ChevronRight
} from 'lucide-react';
import {
  TactileButton,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface BottomNavProps {
  currentScreen: ScreenId;
  userRole: UserRole;
  currentLanguage?: SupportedLanguage;
  isDarkMode?: boolean;
  isMoreOpen?: boolean;
  onMoreOpenChange?: (open: boolean) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenSupport: () => void;
  onToggleDarkMode?: () => void;
  onOpenLanguage?: () => void;
  onStartVoice?: (ctx: string) => void;
  onOpenQRScanner?: () => void;
  onOpenInstallModal?: () => void;
  onLogout?: () => void;
  ordersCount?: number;
  cartCount?: number;
}

interface NavTabDef {
  target: ScreenId;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  labelHi: string;
  matchScreens: ScreenId[];
  badge?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  userRole,
  currentLanguage = 'English',
  isDarkMode = false,
  isMoreOpen: controlledMoreOpen,
  onMoreOpenChange,
  onNavigate,
  onOpenSupport,
  onToggleDarkMode,
  onOpenLanguage,
  onStartVoice,
  onOpenQRScanner,
  onOpenInstallModal,
  onLogout,
  ordersCount = 0,
  cartCount = 0
}) => {
  const [internalMoreOpen, setInternalMoreOpen] = useState(false);
  const isMoreOpen = controlledMoreOpen !== undefined ? controlledMoreOpen : internalMoreOpen;

  const setMoreOpen = (next: boolean) => {
    if (onMoreOpenChange) {
      onMoreOpenChange(next);
    } else {
      setInternalMoreOpen(next);
    }
  };

  useEffect(() => {
    setMoreOpen(false);
  }, [currentScreen]);

  if (currentScreen === 's-login') {
    return null;
  }

  const isHindi = currentLanguage === 'Hindi';

  const getPrimaryTabs = (): NavTabDef[] => {
    if (userRole === 'admin') {
      return [
        { target: 's-admin', icon: ShieldCheck, label: 'Command', labelHi: 'कमांड', matchScreens: ['s-admin'] },
        { target: 's-home', icon: Home, label: 'Market', labelHi: 'बाज़ार', matchScreens: ['s-home', 's-buy'] },
        { target: 's-market', icon: TrendingUp, label: 'Mandi', labelHi: 'मंडी', matchScreens: ['s-market'] },
        { target: 's-orders', icon: Package, label: 'Orders', labelHi: 'ऑर्डर', matchScreens: ['s-orders', 's-track'], badge: ordersCount }
      ];
    }
    if (userRole === 'vendor') {
      return [
        { target: 's-vendor', icon: Store, label: 'Hub', labelHi: 'हब', matchScreens: ['s-vendor'] },
        { target: 's-market', icon: TrendingUp, label: 'Mandi', labelHi: 'मंडी', matchScreens: ['s-market'] },
        { target: 's-sell', icon: PackagePlus, label: 'Listings', labelHi: 'सूची', matchScreens: ['s-sell'] },
        { target: 's-orders', icon: Package, label: 'Orders', labelHi: 'ऑर्डर', matchScreens: ['s-orders', 's-track'], badge: ordersCount }
      ];
    }
    if (userRole === 'farmer') {
      return [
        { target: 's-farmer', icon: Sprout, label: 'Dashboard', labelHi: 'डैशबोर्ड', matchScreens: ['s-farmer'] },
        { target: 's-ai', icon: Stethoscope, label: 'Crop Doctor', labelHi: 'डॉक्टर', matchScreens: ['s-ai', 's-result'] },
        { target: 's-sell', icon: PackagePlus, label: 'Sell', labelHi: 'बेचें', matchScreens: ['s-sell'] },
        { target: 's-market', icon: TrendingUp, label: 'Mandi', labelHi: 'मंडी', matchScreens: ['s-market'] }
      ];
    }
    return [
      { target: 's-home', icon: Home, label: 'Market', labelHi: 'बाज़ार', matchScreens: ['s-home', 's-buy'] },
      { target: 's-market', icon: TrendingUp, label: 'Mandi', labelHi: 'मंडी', matchScreens: ['s-market'] },
      { target: 's-cart', icon: ShoppingCart, label: 'Cart', labelHi: 'कार्ट', matchScreens: ['s-cart', 's-payment'], badge: cartCount },
      { target: 's-orders', icon: Package, label: 'Orders', labelHi: 'ऑर्डर', matchScreens: ['s-orders', 's-track'], badge: ordersCount }
    ];
  };

  const getSecondaryLinks = (): NavTabDef[] => {
    if (userRole === 'farmer') {
      return [
        { target: 's-home', icon: Home, label: 'Marketplace', labelHi: 'कृषि बाज़ार', matchScreens: ['s-home', 's-buy'] },
        { target: 's-orders', icon: Package, label: 'Orders & Tracking', labelHi: 'ऑर्डर ट्रैकिंग', matchScreens: ['s-orders', 's-track'], badge: ordersCount },
        { target: 's-cart', icon: ShoppingCart, label: 'Shopping Cart', labelHi: 'कार्ट', matchScreens: ['s-cart', 's-payment'], badge: cartCount },
        { target: 's-profile', icon: User, label: 'Profile & Settings', labelHi: 'प्रोफ़ाइल व सेटिंग्स', matchScreens: ['s-profile'] }
      ];
    }
    if (userRole === 'vendor') {
      return [
        { target: 's-home', icon: Home, label: 'Marketplace', labelHi: 'कृषि बाज़ार', matchScreens: ['s-home', 's-buy'] },
        { target: 's-ai', icon: Stethoscope, label: 'AI Crop Doctor', labelHi: 'फसल डॉक्टर', matchScreens: ['s-ai', 's-result'] },
        { target: 's-profile', icon: User, label: 'Profile & Settings', labelHi: 'प्रोफ़ाइल व सेटिंग्स', matchScreens: ['s-profile'] }
      ];
    }
    if (userRole === 'admin') {
      return [
        { target: 's-ai', icon: Stethoscope, label: 'AI Crop Doctor', labelHi: 'फसल डॉक्टर', matchScreens: ['s-ai', 's-result'] },
        { target: 's-sell', icon: PackagePlus, label: 'Add Produce Listing', labelHi: 'उत्पाद जोड़ें', matchScreens: ['s-sell'] },
        { target: 's-profile', icon: User, label: 'Profile & Settings', labelHi: 'प्रोफ़ाइल व सेटिंग्स', matchScreens: ['s-profile'] }
      ];
    }
    return [
      { target: 's-ai', icon: Stethoscope, label: 'AI Crop Doctor', labelHi: 'फसल डॉक्टर', matchScreens: ['s-ai', 's-result'] },
      { target: 's-profile', icon: User, label: 'Profile & Settings', labelHi: 'प्रोफ़ाइल व सेटिंग्स', matchScreens: ['s-profile'] }
    ];
  };

  const primaryTabs = getPrimaryTabs();
  const secondaryLinks = getSecondaryLinks();
  const isMoreScreenActive = secondaryLinks.some((s) => s.matchScreens.includes(currentScreen));

  return (
    <>
      <nav
        aria-label="Primary Navigation"
        className="fixed bottom-0 left-0 right-0 compact-landscape-nav min-h-[64px] border-t border-white/10 bg-[#183D2A] select-none z-30 shadow-lg"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)'
        }}
      >
        <div className="max-w-3xl mx-auto w-full flex items-center justify-around">
          {primaryTabs.map((item) => {
            const Icon = item.icon;
            const isActive = item.matchScreens.includes(currentScreen);
            return (
              <motion.button
                key={item.target}
                type="button"
                whileTap={TACTILE_WHILE_TAP}
                transition={TACTILE_TAP_TRANSITION}
                style={{ transformPerspective: 600 }}
                onClick={() => {
                  setMoreOpen(false);
                  onNavigate(item.target);
                }}
                className="flex-1 min-w-0 min-h-[48px] py-1.5 px-0.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer select-none relative touch-manipulation transition-colors"
                aria-current={isActive ? 'page' : undefined}
              >
                <motion.div whileTap={ICON_BOUNCE_WHILE_TAP} className="relative">
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      isActive ? 'text-[#D99B36]' : 'text-[#F8F6EF]/85'
                    }`}
                  />
                  {item.badge !== undefined && item.badge > 0 && (
                    <motion.span
                      key={item.badge}
                      initial={{ scale: 0.75 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D99B36] text-[10px] font-bold text-[#183D2A] flex items-center justify-center tabular-nums"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </motion.div>
                <span
                  className={`w-full text-[10px] sm:text-[11px] font-semibold tracking-tight leading-tight text-center truncate px-0.5 ${
                    isActive ? 'text-white' : 'text-[#F8F6EF]/80'
                  }`}
                >
                  {isHindi ? item.labelHi : item.label}
                </span>
                {isActive && <span className="w-5 h-0.5 rounded-full bg-[#D99B36]" />}
              </motion.button>
            );
          })}

          {/* 5th Item: More Menu Drawer Trigger */}
          <motion.button
            type="button"
            whileTap={TACTILE_WHILE_TAP}
            transition={TACTILE_TAP_TRANSITION}
            style={{ transformPerspective: 600 }}
            onClick={() => setMoreOpen(!isMoreOpen)}
            aria-expanded={isMoreOpen}
            aria-label={isHindi ? 'अधिक विकल्प' : 'More options'}
            className="flex-1 min-w-0 min-h-[48px] py-1.5 px-0.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer select-none relative touch-manipulation transition-colors"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <MoreHorizontal
                className={`w-5 h-5 transition-colors ${
                  isMoreOpen || isMoreScreenActive ? 'text-[#D99B36]' : 'text-[#F8F6EF]/85'
                }`}
              />
            </motion.span>
            <span
              className={`w-full text-[10px] sm:text-[11px] font-semibold tracking-tight leading-tight text-center truncate px-0.5 ${
                isMoreOpen || isMoreScreenActive ? 'text-white' : 'text-[#F8F6EF]/80'
              }`}
            >
              {isHindi ? 'अधिक' : 'More'}
            </span>
            {(isMoreOpen || isMoreScreenActive) && (
              <span className="w-5 h-0.5 rounded-full bg-[#D99B36]" />
            )}
          </motion.button>
        </div>
      </nav>

      {/* Unified "More" Animated Bottom Sheet Drawer */}
      <AnimatePresence>
        {isMoreOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
            style={{
              paddingLeft: 'env(safe-area-inset-left, 0px)',
              paddingRight: 'env(safe-area-inset-right, 0px)'
            }}
            role="dialog"
            aria-modal="true"
            aria-label={isHindi ? 'अधिक विकल्प' : 'More options'}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMoreOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full sm:max-w-lg max-h-[88dvh] bg-[var(--white)] text-[var(--text)] rounded-t-3xl sm:rounded-3xl border border-[var(--border)] shadow-2xl flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom,12px)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Grab handle */}
              <div className="bg-[#183D2A] pt-2.5 flex justify-center sm:hidden">
                <span className="w-10 h-1 rounded-full bg-white/30" />
              </div>

              {/* Sheet Header */}
              <div className="px-4 py-3 bg-[#183D2A] text-white flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-serif-soil text-base font-bold text-white truncate">
                    {isHindi ? 'सभी विकल्प और उपकरण' : 'More Options & Tools'}
                  </h2>
                  <p className="text-xs text-[#F8F6EF]/80 truncate">
                    {isHindi ? 'भाषा, थीम, और अन्य अनुभाग' : 'Destinations, language, theme & sign out'}
                  </p>
                </div>
                <TactileButton
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close More menu"
                  className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <X className="w-5 h-5" />
                  </motion.span>
                </TactileButton>
              </div>

              {/* Scrollable Options */}
              <div className="p-4 overflow-y-auto space-y-4">
                {/* Remaining Navigation Screens */}
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text3)] px-1">
                    {isHindi ? 'अन्य अनुभाग' : 'More Pages'}
                  </div>
                  <div className="space-y-2">
                    {secondaryLinks.map((link) => {
                      const Icon = link.icon;
                      const active = link.matchScreens.includes(currentScreen);
                      return (
                        <TactileButton
                          key={link.target}
                          onClick={() => {
                            setMoreOpen(false);
                            onNavigate(link.target);
                          }}
                          className={`w-full min-h-[50px] px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left cursor-pointer ${
                            active
                              ? 'bg-[var(--leaf-pale)] border-[#347A45] text-[var(--leaf)] font-bold'
                              : 'bg-[var(--cream2)] border-[var(--border)] text-[var(--text)] font-semibold'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                              <Icon className="w-5 h-5 text-[var(--leaf)]" />
                            </motion.span>
                            <span className="text-sm truncate">{isHindi ? link.labelHi : link.label}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {link.badge !== undefined && link.badge > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#D99B36] text-[#183D2A] text-xs font-bold tabular-nums">
                                {link.badge}
                              </span>
                            )}
                            <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
                          </div>
                        </TactileButton>
                      );
                    })}
                  </div>
                </div>

                {/* Utilities Grid (2 columns) */}
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text3)] px-1">
                    {isHindi ? 'भाषा, थीम और उपकरण' : 'Language, Theme & Tools'}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {onOpenLanguage && (
                      <TactileButton
                        onClick={() => {
                          setMoreOpen(false);
                          onOpenLanguage();
                        }}
                        className="min-h-[50px] px-3 py-2.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] text-sm font-bold flex items-center gap-2 cursor-pointer min-w-0"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                          <Globe className="w-4 h-4 text-[var(--leaf)]" />
                        </motion.span>
                        <span className="truncate">{currentLanguage}</span>
                      </TactileButton>
                    )}

                    {onToggleDarkMode && (
                      <TactileButton
                        onClick={onToggleDarkMode}
                        className="min-h-[50px] px-3 py-2.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] text-sm font-bold flex items-center gap-2 cursor-pointer min-w-0"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                          {isDarkMode ? (
                            <Sun className="w-4 h-4 text-[#D99B36]" />
                          ) : (
                            <Moon className="w-4 h-4 text-[var(--text2)]" />
                          )}
                        </motion.span>
                        <span className="truncate">
                          {isDarkMode ? (isHindi ? 'लाइट मोड' : 'Light Mode') : isHindi ? 'डार्क मोड' : 'Dark Mode'}
                        </span>
                      </TactileButton>
                    )}

                    {onStartVoice && (
                      <TactileButton
                        onClick={() => {
                          setMoreOpen(false);
                          onStartVoice(userRole);
                        }}
                        className="min-h-[50px] px-3 py-2.5 rounded-xl bg-[var(--amber-pale)] border border-[#D99B36]/40 text-[var(--text)] text-sm font-bold flex items-center gap-2 cursor-pointer min-w-0"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                          <Mic className="w-4 h-4 text-[#A6701B]" />
                        </motion.span>
                        <span className="truncate">{isHindi ? 'आवाज़ मदद' : 'Voice AI'}</span>
                      </TactileButton>
                    )}

                    {onOpenQRScanner && (
                      <TactileButton
                        onClick={() => {
                          setMoreOpen(false);
                          onOpenQRScanner();
                        }}
                        className="min-h-[50px] px-3 py-2.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] text-sm font-bold flex items-center gap-2 cursor-pointer min-w-0"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                          <QrCode className="w-4 h-4 text-[var(--leaf)]" />
                        </motion.span>
                        <span className="truncate">{isHindi ? 'QR स्कैन' : 'Scan QR'}</span>
                      </TactileButton>
                    )}

                    <TactileButton
                      onClick={() => {
                        setMoreOpen(false);
                        onOpenSupport();
                      }}
                      className="min-h-[50px] px-3 py-2.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] text-sm font-bold flex items-center gap-2 cursor-pointer min-w-0"
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <HelpCircle className="w-4 h-4 text-[var(--leaf)]" />
                      </motion.span>
                      <span className="truncate">{isHindi ? 'सहायता' : 'Support'}</span>
                    </TactileButton>

                    {onOpenInstallModal && (
                      <TactileButton
                        onClick={() => {
                          setMoreOpen(false);
                          onOpenInstallModal();
                        }}
                        className="min-h-[50px] px-3 py-2.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] text-sm font-bold flex items-center gap-2 cursor-pointer min-w-0"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                          <Download className="w-4 h-4 text-[var(--leaf)]" />
                        </motion.span>
                        <span className="truncate">{isHindi ? 'ऐप इंस्टॉल' : 'Install App'}</span>
                      </TactileButton>
                    )}
                  </div>
                </div>

                {/* Sign Out (triggers confirmation modal) */}
                {onLogout && (
                  <TactileButton
                    onClick={() => {
                      setMoreOpen(false);
                      onLogout();
                    }}
                    className="w-full min-h-[50px] px-4 rounded-xl bg-[#C0392B] hover:bg-[#a93226] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                      <LogOut className="w-4 h-4" />
                    </motion.span>
                    <span>{isHindi ? 'साइन आउट करें' : 'Sign Out'}</span>
                  </TactileButton>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
