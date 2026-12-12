import React from 'react';
import { ScreenId, SupportedLanguage } from '../types';
import {
  TrendingUp,
  PackagePlus,
  Mic,
  HelpCircle,
  MessageSquare,
  Store,
  ChevronRight,
  Package,
  IndianRupee,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface VendorHubScreenProps {
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onOpenSupport: () => void;
  onStartVoice: (context: string) => void;
  onOpenChat: () => void;
}

export const VendorHubScreen: React.FC<VendorHubScreenProps> = ({
  currentLanguage = 'English',
  onNavigate,
  onOpenSupport,
  onStartVoice,
  onOpenChat
}) => {
  const isHindi = currentLanguage === 'Hindi';

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header Banner */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#347A45] border border-[#D99B36]/40 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif-soil text-xl sm:text-2xl font-bold text-white truncate">
                {isHindi ? 'विक्रेता और खरीद हब' : 'Vendor Procurement Hub'}
              </h1>
              <p className="text-sm text-[#F8F6EF]/80 mt-0.5 truncate">
                {isHindi ? 'भोपाल फ्रेश मार्ट · 18 सत्यापित किसान' : 'Bhopal Fresh Mart · 18 verified farmer partners'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            <TactileButton
              onClick={() => onNavigate('s-sell')}
              className="min-h-[48px] px-3 sm:px-4 rounded-xl bg-[#D99B36] hover:bg-[#c58a2b] text-[#183D2A] text-sm sm:text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <PackagePlus className="w-4 h-4 shrink-0" />
              </motion.span>
              <span className="truncate">{isHindi ? 'नया उत्पाद' : 'Add Listing'}</span>
            </TactileButton>
            <TactileButton
              onClick={() => onNavigate('s-market')}
              className="min-h-[48px] px-3 sm:px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm sm:text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <TrendingUp className="w-4 h-4 text-[#D99B36] shrink-0" />
              </motion.span>
              <span className="truncate">{isHindi ? 'मंडी भाव' : 'Mandi Rates'}</span>
            </TactileButton>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6 space-y-5 sm:space-y-6">
        {/* Procurement Highlight Banner */}
        <div className="rounded-2xl bg-[#347A45] text-white p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F8F6EF]/85">
              {isHindi ? 'दैनिक खरीद डेस्क' : 'Daily Procurement Desk'}
            </div>
            <h2 className="font-serif-soil text-lg sm:text-xl font-bold text-white leading-snug">
              {isHindi
                ? 'सीधे किसानों से थोक उपज खरीदें और पैक करें'
                : 'Source Farmgate Lots & Manage Inventory'}
            </h2>
            <p className="text-sm text-[#F8F6EF]/90 max-w-2xl leading-snug">
              {isHindi
                ? 'मंडी भाव देखें, सक्रिय लिस्टिंग संभालें और किसानों से पिकअप तय करें।'
                : 'Check APMC benchmark rates, manage active lots, and schedule farm pickups.'}
            </p>
          </div>
          <TactileButton
            onClick={() => onNavigate('s-orders')}
            className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 rounded-xl bg-[#183D2A] hover:bg-[#123021] text-white text-sm font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <Package className="w-4 h-4 text-[#D99B36]" />
            </motion.span>
            <span>{isHindi ? 'ऑर्डर देखें' : 'Review Orders'}</span>
          </TactileButton>
        </div>

        {/* 2x2 Mobile KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <TactileCard className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-3.5 sm:p-4 space-y-1">
            <div className="text-xs font-semibold text-[var(--text3)] truncate">
              {isHindi ? 'सक्रिय ऑर्डर' : 'Open Orders'}
            </div>
            <div className="font-serif-soil text-2xl sm:text-3xl font-bold text-[var(--leaf)] tabular-nums">
              32
            </div>
            <p className="text-xs text-[var(--text2)] truncate">
              {isHindi ? '8 पिकअप के लिए तैयार' : '8 awaiting pickup'}
            </p>
          </TactileCard>

          <TactileCard className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-3.5 sm:p-4 space-y-1">
            <div className="text-xs font-semibold text-[var(--text3)] truncate">
              {isHindi ? 'साप्ताहिक बिक्री' : 'Sample Sales'}
            </div>
            <div className="font-serif-soil text-2xl sm:text-3xl font-bold text-[var(--leaf)] tabular-nums">
              ₹48,000
            </div>
            <p className="text-xs text-[var(--text2)] truncate">
              {isHindi ? 'प्रत्यक्ष स्टोर बिक्री' : 'Direct storefront turnover'}
            </p>
          </TactileCard>

          <TactileCard className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-3.5 sm:p-4 space-y-1">
            <div className="text-xs font-semibold text-[var(--text3)] truncate">
              {isHindi ? 'स्टॉक स्थिति' : 'Stock Ready'}
            </div>
            <div className="font-serif-soil text-2xl sm:text-3xl font-bold text-[var(--leaf)] tabular-nums">
              91%
            </div>
            <p className="text-xs text-[var(--text2)] truncate">
              {isHindi ? 'ताज़ा कोल्ड-चेन क्षमता' : 'Fresh storage capacity'}
            </p>
          </TactileCard>

          <TactileCard className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-3.5 sm:p-4 space-y-1">
            <div className="text-xs font-semibold text-[var(--text3)] truncate">
              {isHindi ? 'किसान भुगतान' : 'Farmer Payouts'}
            </div>
            <div className="font-serif-soil text-2xl sm:text-3xl font-bold text-[var(--amber-dark)] tabular-nums">
              ₹1.8L
            </div>
            <p className="text-xs text-[var(--text2)] truncate">
              {isHindi ? 'UPI चक्र सक्रिय' : 'Scheduled UPI cycle'}
            </p>
          </TactileCard>
        </div>

        {/* Two-Column Split: Vendor Workflows + Verified Supply Partners */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Quick Workflows */}
          <div className="lg:col-span-6 bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'विक्रेता कार्य' : 'Store & Procurement'}
              </h3>
              <TactileButton
                onClick={onOpenChat}
                className="min-h-[48px] px-3 rounded-xl text-xs font-bold text-[var(--leaf)] hover:bg-[var(--leaf-pale)] flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <MessageSquare className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'चैट सहायता' : 'Open Chat'}</span>
              </TactileButton>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  icon: TrendingUp,
                  iconColor: 'text-[var(--leaf)]',
                  title: isHindi ? 'थोक मंडी भाव बोर्ड' : 'Bulk Market Board',
                  sub: isHindi ? 'मंडी भाव और मार्जिन की तुलना करें' : 'Compare mandi benchmarks and margins',
                  onClick: () => onNavigate('s-market')
                },
                {
                  icon: PackagePlus,
                  iconColor: 'text-[var(--amber-dark)]',
                  title: isHindi ? 'नई लिस्टिंग बनाएं' : 'Create Vendor Listing',
                  sub: isHindi ? 'ग्राहकों के लिए ताज़ा उत्पाद जोड़ें' : 'Publish retail-ready lots to consumers',
                  onClick: () => onNavigate('s-sell')
                },
                {
                  icon: Mic,
                  iconColor: 'text-[var(--leaf)]',
                  title: isHindi ? 'आवाज़ से सहायता' : 'Voice Assistant (EN / HI)',
                  sub: isHindi ? 'बोलकर स्टॉक और भाव जांचें' : 'Check stock & rates hands-free',
                  onClick: () => onStartVoice('vendor')
                },
                {
                  icon: HelpCircle,
                  iconColor: 'text-[var(--text2)]',
                  title: isHindi ? 'सहायता और लॉजिस्टिक्स' : 'Vendor Help & Logistics',
                  sub: isHindi ? 'भुगतान, एस्क्रो और डिस्पैच सहायता' : 'Onboarding, escrow settlement & dispatch',
                  onClick: onOpenSupport
                }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <TactileButton
                    key={item.title}
                    onClick={item.onClick}
                    className="w-full min-h-[60px] p-3.5 rounded-xl bg-[var(--cream2)] hover:bg-[var(--leaf-pale)] border border-[var(--border)] flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <Icon className={`w-5 h-5 ${item.iconColor}`} />
                      </motion.span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--text)] truncate">{item.title}</div>
                        <div className="text-xs text-[var(--text3)] truncate">{item.sub}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--text3)] shrink-0" />
                  </TactileButton>
                );
              })}
            </div>
          </div>

          {/* Priority Farmer Supply Partners */}
          <div className="lg:col-span-6 bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'सत्यापित किसान आपूर्तिकर्ता' : 'Verified Farmer Partners'}
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--leaf)]">
                <ShieldCheck className="w-4 h-4" />
                <span>Direct KYC</span>
              </span>
            </div>

            <div className="space-y-2">
              {[
                { emoji: '🍅', name: 'Ramesh Patel', detail: 'Tomato · 220 kg · Sonpur', price: '₹34/kg', grade: 'Grade A' },
                { emoji: '🥬', name: 'Sunita Devi', detail: 'Palak · 90 bunches · Sehore', price: '₹16/bunch', grade: 'Organic' },
                { emoji: '🌾', name: 'Mohan Verma', detail: 'Sharbati Wheat · 500 kg', price: '₹42/kg', grade: 'Grade A+' }
              ].map((partner) => (
                <TactileCard
                  key={partner.name}
                  onClick={() => onNavigate('s-home')}
                  className="p-3 rounded-xl bg-[var(--cream2)]/70 hover:bg-[var(--leaf-pale)] border border-[var(--border)] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-2xl shrink-0 inline-block">
                      {partner.emoji}
                    </motion.span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] truncate">{partner.name}</div>
                      <div className="text-xs text-[var(--text3)] truncate">{partner.detail}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-serif-soil text-sm font-bold text-[var(--text)] tabular-nums">
                      {partner.price}
                    </div>
                    <div className="text-xs font-semibold text-[var(--leaf)]">{partner.grade}</div>
                  </div>
                </TactileCard>
              ))}
            </div>

            <TactileButton
              onClick={() => onNavigate('s-home')}
              className="w-full min-h-[48px] rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <IndianRupee className="w-4 h-4 text-[#D99B36]" />
              </motion.span>
              <span>{isHindi ? 'बाज़ार से थोक खरीदें' : 'Browse Farm Catalog'}</span>
            </TactileButton>
          </div>
        </div>
      </div>
    </div>
  );
};

