import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FarmerDispatchOrder,
  ProduceItem,
  ScreenId,
  SupportedLanguage
} from '../types';
import { AGRI_IMAGES } from '../assets/agriAssets';
import {
  Truck,
  Phone,
  Camera,
  Sparkles,
  CheckCircle2,
  MapPin,
  RefreshCw,
  KeyRound,
  ChevronRight,
  IndianRupee,
  Sun,
  TrendingUp,
  PackageCheck,
  Stethoscope,
  PackagePlus,
  QrCode,
  FileSpreadsheet,
  Loader2
} from 'lucide-react';
import QRCode from 'qrcode';
import { SafeImage } from './SafeImage';
import {
  TactileButton,
  TactileCard,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface FarmerHubScreenProps {
  dispatches: FarmerDispatchOrder[];
  onUpdateDispatches: (dispatches: FarmerDispatchOrder[]) => void;
  products: ProduceItem[];
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
  onOpenQRScanner?: () => void;
  onOpenOriginModal?: (produceId?: string) => void;
  onOpenYieldCalculator?: () => void;
  onOpenMaterialLister?: () => void;
}

export const FarmerHubScreen: React.FC<FarmerHubScreenProps> = ({
  dispatches,
  onUpdateDispatches,
  products,
  currentLanguage = 'English',
  onNavigate,
  onShowToast,
  onOpenOriginModal,
  onOpenYieldCalculator,
  onOpenMaterialLister
}) => {
  const [selectedDispatchId, setSelectedDispatchId] = useState<string>(dispatches[0]?.id || '');
  const [generatedOtps, setGeneratedOtps] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    dispatches.forEach((d) => {
      map[d.id] = d.handoverOtp;
    });
    return map;
  });
  const [qrCodeDataUrls, setQrCodeDataUrls] = useState<Record<string, string>>({});
  const [isSimulatingRider, setIsSimulatingRider] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'logistics' | 'listings' | 'earnings'>('logistics');

  const isHindi = currentLanguage === 'Hindi';
  const activeDispatch = dispatches.find((d) => d.id === selectedDispatchId) || dispatches[0];

  useEffect(() => {
    if (activeDispatch) {
      const otp = generatedOtps[activeDispatch.id] || activeDispatch.handoverOtp;
      const qrPayload = JSON.stringify({
        soilChainBatch: activeDispatch.batchNumber,
        otp,
        crop: activeDispatch.cropName,
        crates: activeDispatch.crateCount,
        farm: 'Ramesh Patel Farm',
        buyer: activeDispatch.buyerName
      });

      QRCode.toDataURL(qrPayload, {
        width: 180,
        margin: 1,
        color: { dark: '#183D2A', light: '#FFFFFF' }
      })
        .then((url) => {
          setQrCodeDataUrls((prev) => ({ ...prev, [activeDispatch.id]: url }));
        })
        .catch((err) => console.error('QR code generation error:', err));
    }
  }, [activeDispatch, generatedOtps]);

  const handleRegenerateOtp = (dispatchId: string) => {
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtps((prev) => ({ ...prev, [dispatchId]: newOtp }));

    const updated = dispatches.map((d) =>
      d.id === dispatchId ? { ...d, handoverOtp: newOtp } : d
    );
    onUpdateDispatches(updated);
    onShowToast(`New Handover OTP ${newOtp} generated for ${activeDispatch?.cropName}`);
  };

  const handleSimulateRiderHandover = (dispatchId: string) => {
    if (!activeDispatch) return;
    setIsSimulatingRider(true);
    onShowToast('Validating handover OTP...');

    setTimeout(() => {
      const updated = dispatches.map((d) => {
        if (d.id === dispatchId) {
          return {
            ...d,
            isOtpVerified: true,
            payoutStatus: 'transferred_to_upi' as const,
            escrowReleaseTime: 'Released just now',
            upiTransactionId: `UPI/${Math.floor(100000000000 + Math.random() * 900000000000)}/OKSBI`,
            rider: {
              ...d.rider,
              status: 'in_transit_to_buyer' as const,
              isComingToFarmer: false,
              currentLocationName: 'Crates loaded — heading toward buyer'
            }
          };
        }
        return d;
      });

      onUpdateDispatches(updated);
      setIsSimulatingRider(false);
      onShowToast(
        `OTP verified! ₹${activeDispatch.totalPayout.toLocaleString('en-IN')} escrow marked settled.`
      );
    }, 800);
  };

  const farmerProducts = products.filter(
    (p) => p.farmName.includes('Ramesh') || p.id === 'prod-1'
  );

  const totalDispatchedKg = dispatches.reduce((acc, d) => acc + d.quantityKg, 0);
  const totalInEscrow = dispatches
    .filter((d) => d.payoutStatus === 'escrow_locked')
    .reduce((acc, d) => acc + d.totalPayout, 0);
  const totalPaidOut = dispatches
    .filter((d) => d.payoutStatus === 'transferred_to_upi')
    .reduce((acc, d) => acc + d.totalPayout, 0);

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Stacked Farmgate Header & Stats */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5">
              <SafeImage
                src={AGRI_IMAGES.farmerProfilePortrait}
                alt="Ramesh Patel — Verified Farmer"
                className="w-14 h-14 rounded-2xl object-cover border-2 border-[#D99B36] shrink-0"
                fallbackClassName="w-14 h-14 rounded-2xl border-2 border-[#D99B36] shrink-0 bg-[#347A45] text-white"
                fallbackText="👨‍🌾"
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#D99B36] block">
                  {isHindi ? 'सत्यापित किसान · ट्रस्ट स्कोर 96%' : 'Verified Farm · Trust Score 96%'}
                </span>
                <h2 className="font-serif-soil text-xl sm:text-2xl font-bold text-white truncate">
                  Ramesh Patel Farm
                </h2>
                <p className="text-sm text-[#F8F6EF]/80 flex items-center gap-1.5 mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#63B376] shrink-0" />
                  <span className="truncate">Sonpur, Vidisha, MP</span>
                </p>
              </div>
            </div>

            {/* Header Quick Actions (2 buttons on mobile row + Mandi) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <TactileButton
                onClick={() => onNavigate('s-ai')}
                className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[#347A45] hover:bg-[#2A6839] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Stethoscope className="w-4 h-4 shrink-0" />
                </motion.span>
                <span>{isHindi ? 'फसल डॉक्टर' : 'Crop Doctor'}</span>
              </TactileButton>
              <TactileButton
                onClick={() => onNavigate('s-sell')}
                className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[#D99B36] hover:bg-[#c58a2b] text-[#183D2A] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Camera className="w-4 h-4 shrink-0" />
                </motion.span>
                <span>{isHindi ? 'फसल बेचें' : 'Sell Harvest'}</span>
              </TactileButton>
              <TactileButton
                onClick={() => onNavigate('s-market')}
                className="col-span-2 sm:col-span-1 min-h-[48px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <TrendingUp className="w-4 h-4 text-[#D99B36] shrink-0" />
                </motion.span>
                <span>{isHindi ? 'मंडी भाव देखें' : 'Mandi Prices'}</span>
              </TactileButton>
            </div>
          </div>

          {/* Stacked KPI Strip on Mobile (1 col on phones, 3 cols on tablet+) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3 flex sm:block items-center justify-between">
              <div className="text-sm text-white/80 font-medium">
                {isHindi ? 'आज की कुल कटाई' : "Today's Volume"}
              </div>
              <div className="font-serif-soil text-2xl font-bold text-white sm:mt-0.5 tabular-nums">
                {totalDispatchedKg} kg
              </div>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3 flex sm:block items-center justify-between">
              <div className="text-sm text-white/80 font-medium">
                {isHindi ? 'एस्क्रो राशि (OTP लॉक)' : 'Pending Escrow'}
              </div>
              <div className="font-serif-soil text-2xl font-bold text-[#D99B36] sm:mt-0.5 tabular-nums">
                ₹{totalInEscrow.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3 flex sm:block items-center justify-between">
              <div className="text-sm text-white/80 font-medium">
                {isHindi ? 'कुल UPI भुगतान' : 'Settled UPI'}
              </div>
              <div className="font-serif-soil text-2xl font-bold text-[#8FD49E] sm:mt-0.5 tabular-nums">
                ₹{totalPaidOut.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6 space-y-5">
        {/* Strict 2x2 Quick Actions Grid on Mobile (4 cols on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <motion.button
            type="button"
            whileTap={TACTILE_WHILE_TAP}
            transition={TACTILE_TAP_TRANSITION}
            style={{ transformPerspective: 650 }}
            onClick={() => onNavigate('s-ai')}
            className="min-h-[88px] p-3.5 rounded-2xl bg-[var(--white)] border border-[var(--border)] hover:border-[#347A45] text-left flex flex-col justify-between gap-2 cursor-pointer shadow-2xs"
          >
            <div className="flex items-center justify-between w-full">
              <motion.div
                whileTap={ICON_BOUNCE_WHILE_TAP}
                className="w-10 h-10 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0"
              >
                <Stethoscope className="w-5 h-5" />
              </motion.div>
              <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--text)] leading-tight">
                {isHindi ? 'फसल डॉक्टर' : 'Crop Doctor'}
              </div>
              <div className="text-xs text-[var(--text3)] mt-0.5 truncate">
                {isHindi ? 'पत्ती रोग जांचें' : 'Scan leaf spot'}
              </div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={TACTILE_WHILE_TAP}
            transition={TACTILE_TAP_TRANSITION}
            style={{ transformPerspective: 650 }}
            onClick={() => onNavigate('s-sell')}
            className="min-h-[88px] p-3.5 rounded-2xl bg-[var(--white)] border border-[var(--border)] hover:border-[#347A45] text-left flex flex-col justify-between gap-2 cursor-pointer shadow-2xs"
          >
            <div className="flex items-center justify-between w-full">
              <motion.div
                whileTap={ICON_BOUNCE_WHILE_TAP}
                className="w-10 h-10 rounded-xl bg-[var(--amber-pale)] text-[var(--amber-dark)] flex items-center justify-center shrink-0"
              >
                <PackagePlus className="w-5 h-5" />
              </motion.div>
              <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--text)] leading-tight">
                {isHindi ? 'फसल बेचें' : 'Sell Harvest'}
              </div>
              <div className="text-xs text-[var(--text3)] mt-0.5 truncate">
                {isHindi ? 'सही दाम तय करें' : 'List fresh crop'}
              </div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={TACTILE_WHILE_TAP}
            transition={TACTILE_TAP_TRANSITION}
            style={{ transformPerspective: 650 }}
            onClick={onOpenYieldCalculator}
            className="min-h-[88px] p-3.5 rounded-2xl bg-[var(--white)] border border-[var(--border)] hover:border-[#347A45] text-left flex flex-col justify-between gap-2 cursor-pointer shadow-2xs"
          >
            <div className="flex items-center justify-between w-full">
              <motion.div
                whileTap={ICON_BOUNCE_WHILE_TAP}
                className="w-10 h-10 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0"
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
              <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--text)] leading-tight">
                {isHindi ? 'उपज अनुमान' : 'Yield Calc'}
              </div>
              <div className="text-xs text-[var(--text3)] mt-0.5 truncate">
                {isHindi ? 'फसल वजन गिनें' : 'Estimate crop'}
              </div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={TACTILE_WHILE_TAP}
            transition={TACTILE_TAP_TRANSITION}
            style={{ transformPerspective: 650 }}
            onClick={onOpenMaterialLister}
            className="min-h-[88px] p-3.5 rounded-2xl bg-[var(--white)] border border-[var(--border)] hover:border-[#347A45] text-left flex flex-col justify-between gap-2 cursor-pointer shadow-2xs"
          >
            <div className="flex items-center justify-between w-full">
              <motion.div
                whileTap={ICON_BOUNCE_WHILE_TAP}
                className="w-10 h-10 rounded-xl bg-[var(--amber-pale)] text-[var(--amber-dark)] flex items-center justify-center shrink-0"
              >
                <Truck className="w-5 h-5" />
              </motion.div>
              <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--text)] leading-tight">
                {isHindi ? 'डेयरी व चारा' : 'Farm Inputs'}
              </div>
              <div className="text-xs text-[var(--text3)] mt-0.5 truncate">
                {isHindi ? 'दूध, खाद, चारा' : 'Milk, compost'}
              </div>
            </div>
          </motion.button>
        </div>

        {/* Swipeable Sub-Navigation Tabs */}
        <div className="flex gap-2 border-b border-[var(--border)] pb-3 overflow-x-auto no-scrollbar -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
          {[
            { id: 'logistics', label: isHindi ? 'ऑर्डर व राइडर OTP' : 'Dispatch & OTP', icon: Truck },
            { id: 'listings', label: isHindi ? `मेरी फसलें (${farmerProducts.length})` : `My Crops (${farmerProducts.length})`, icon: Sparkles },
            { id: 'earnings', label: isHindi ? 'कमाई व UPI' : 'Earnings & UPI', icon: IndianRupee }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <TactileButton
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`min-h-[48px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#183D2A] text-white shadow-xs'
                    : 'bg-[var(--white)] text-[var(--text2)] border border-[var(--border)] hover:bg-[var(--leaf-pale)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Icon className="w-4 h-4 shrink-0" />
                </motion.span>
                <span>{tab.label}</span>
              </TactileButton>
            );
          })}
        </div>

        {/* TAB 1: LOGISTICS */}
        {activeTab === 'logistics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Swipeable Crop Dispatch Tabs & Active Card */}
            <div className="lg:col-span-8 space-y-4 min-w-0">
              {dispatches.length === 0 ? (
                <div className="rounded-2xl bg-[var(--white)] border border-[var(--border)] p-8 text-center space-y-2">
                  <Truck className="w-8 h-8 text-[var(--text3)] mx-auto" />
                  <p className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'अभी कोई पिकअप निर्धारित नहीं है' : 'No active farmgate dispatches yet'}
                  </p>
                  <p className="text-sm text-[var(--text3)]">
                    {isHindi ? 'अपनी फसल लिस्ट करें ताकि खरीदार ऑर्डर कर सकें।' : 'List your harvest so buyers can place pickup orders.'}
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                    {dispatches.map((d) => {
                      const selected = d.id === selectedDispatchId;
                      return (
                        <TactileButton
                          key={d.id}
                          onClick={() => setSelectedDispatchId(d.id)}
                          className={`min-h-[60px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center gap-3 shrink-0 cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[var(--leaf-pale)] border-[#347A45] text-[var(--text)] shadow-xs'
                              : 'bg-[var(--white)] border-[var(--border)] text-[var(--text2)] hover:bg-[var(--cream2)]'
                          }`}
                        >
                          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-2xl shrink-0 inline-block">
                            {d.emoji}
                          </motion.span>
                          <div>
                            <div className="text-sm font-bold text-[var(--text)] whitespace-nowrap">{d.cropName}</div>
                            <div className="text-xs text-[var(--text3)] tabular-nums whitespace-nowrap">
                              {d.quantityKg} kg · {d.isOtpVerified ? (isHindi ? 'भेजा गया' : 'Dispatched') : (isHindi ? 'OTP प्रतीक्षित' : 'Pending OTP')}
                            </div>
                          </div>
                        </TactileButton>
                      );
                    })}
                  </div>

                  {activeDispatch && (
                    <div className="rounded-2xl bg-[var(--white)] border border-[var(--border)] p-4 sm:p-5 space-y-4">
                      {/* Large & Clear Handover OTP Box First on Mobile */}
                      <div className="rounded-2xl bg-[#183D2A] text-white p-4 sm:p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <KeyRound className="w-5 h-5 text-[#D99B36]" />
                            <span className="text-sm font-bold uppercase tracking-wider text-[#D99B36]">
                              {isHindi ? 'हैंडओवर OTP कोड' : 'Handover OTP'}
                            </span>
                          </div>
                          <TactileButton
                            onClick={() => handleRegenerateOtp(activeDispatch.id)}
                            className="min-h-[48px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                          >
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                              <RefreshCw className="w-4 h-4" />
                            </motion.span>
                            <span>{isHindi ? 'नया कोड' : 'New Code'}</span>
                          </TactileButton>
                        </div>

                        <div className="rounded-2xl bg-[#123021] border-2 border-[#D99B36]/55 p-4 sm:p-5 text-center">
                          <div className="text-sm text-white/85 font-medium">
                            {isHindi ? 'राइडर को यह 4-अंकीय कोड बताएं' : 'Share this 4-digit code with your pickup rider'}
                          </div>
                          <div className="text-5xl font-mono font-bold tracking-[0.28em] text-[#D99B36] my-3 tabular-nums select-all">
                            {generatedOtps[activeDispatch.id] || activeDispatch.handoverOtp}
                          </div>
                          <p className="text-sm text-white/80">
                            {activeDispatch.isOtpVerified
                              ? isHindi
                                ? 'OTP सत्यापित। भुगतान खाते में भेज दिया गया।'
                                : 'Handover verified. Escrow marked released.'
                              : isHindi
                              ? 'लोडिंग के बाद OTP सत्यापित होते ही UPI भुगतान होगा।'
                              : 'Confirming this OTP unlocks your instant UPI payout.'}
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-sm text-white/85 tabular-nums">
                            {isHindi ? 'इस बैच का भुगतान:' : 'Batch Payout:'}{' '}
                            <strong className="text-white text-base">
                              ₹{activeDispatch.totalPayout.toLocaleString('en-IN')}
                            </strong>
                          </div>
                          {!activeDispatch.isOtpVerified ? (
                            <TactileButton
                              onClick={() => handleSimulateRiderHandover(activeDispatch.id)}
                              disabled={isSimulatingRider}
                              className="w-full sm:w-auto min-h-[48px] px-4 rounded-xl bg-[#347A45] hover:bg-[#469B59] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              {isSimulatingRider ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                                  <PackageCheck className="w-4 h-4" />
                                </motion.span>
                              )}
                              <span>
                                {isSimulatingRider
                                  ? isHindi ? 'सत्यापन हो रहा है...' : 'Verifying...'
                                  : isHindi
                                  ? 'राइडर OTP सत्यापित करें'
                                  : 'Verify Rider OTP (Demo)'}
                              </span>
                            </TactileButton>
                          ) : (
                            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#8FD49E]">
                              <CheckCircle2 className="w-5 h-5" />
                              <span>Settled ({activeDispatch.upiTransactionId || 'Demo UPI'})</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Rider Status Banner */}
                      <div className="rounded-xl bg-[var(--leaf-pale)] border border-[var(--border)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#183D2A] text-white flex items-center justify-center shrink-0">
                            <Truck className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold uppercase tracking-wider text-[var(--leaf)]">
                              {activeDispatch.rider.isComingToFarmer
                                ? isHindi
                                  ? 'राइडर खेत की ओर आ रहा है'
                                  : 'Rider En Route to Farm'
                                : activeDispatch.rider.status === 'at_farmgate'
                                ? 'Rider at Farmgate'
                                : 'En Route to Buyer'}
                            </div>
                            <div className="text-sm font-bold text-[var(--text)] mt-0.5">
                              {activeDispatch.rider.name} · {activeDispatch.rider.vehicle}
                            </div>
                            <p className="text-sm text-[var(--text2)] mt-0.5 tabular-nums">
                              {activeDispatch.rider.isComingToFarmer
                                ? `~${activeDispatch.rider.etaToFarmMinutes} mins · ${activeDispatch.rider.distanceToFarmKm} km away`
                                : activeDispatch.rider.currentLocationName}
                            </p>
                          </div>
                        </div>

                        <motion.a
                          href={`tel:${activeDispatch.rider.phone}`}
                          whileTap={TACTILE_WHILE_TAP}
                          transition={TACTILE_TAP_TRANSITION}
                          style={{ transformPerspective: 650 }}
                          className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 shrink-0 touch-manipulation select-none"
                        >
                          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                            <Phone className="w-4 h-4" />
                          </motion.span>
                          <span>{isHindi ? 'राइडर को कॉल करें' : 'Call Rider'}</span>
                        </motion.a>
                      </div>

                      {/* Destination Details */}
                      <div className="rounded-xl bg-[var(--cream2)] border border-[var(--border)] p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-bold text-[var(--text)] flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#347A45]" />
                            <span>{isHindi ? 'डिलीवरी गंतव्य' : 'Buyer Destination'}</span>
                          </span>
                          <span className="font-semibold text-[var(--leaf)] tabular-nums">
                            {activeDispatch.distanceToDestinationKm} km
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[var(--text)]">{activeDispatch.buyerName}</div>
                        <div className="text-sm text-[var(--text2)]">
                          {activeDispatch.destinationAddress}, {activeDispatch.destinationCity}
                        </div>
                        <div className="pt-2 border-t border-[var(--border)] flex flex-wrap justify-between gap-2 text-xs text-[var(--text3)] tabular-nums">
                          <span>Batch: {activeDispatch.batchNumber}</span>
                          <span>
                            {activeDispatch.crateCount} crates ({activeDispatch.quantityKg} kg)
                          </span>
                        </div>
                      </div>

                      {qrCodeDataUrls[activeDispatch.id] && (
                        <div className="rounded-xl bg-[var(--cream2)] border border-[var(--border)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <SafeImage
                              src={qrCodeDataUrls[activeDispatch.id]}
                              alt="Crate QR Code"
                              className="w-12 h-12 rounded-lg border border-[var(--border)] bg-white p-0.5 shrink-0"
                              fallbackClassName="w-12 h-12 rounded-lg border border-[var(--border)] bg-white shrink-0"
                              fallbackText="QR"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[var(--text)]">
                                {isHindi ? 'क्रेट उत्पत्ति QR' : 'Batch QR Tag'}
                              </div>
                              <div className="text-xs text-[var(--text3)] truncate">
                                {activeDispatch.batchNumber}
                              </div>
                            </div>
                          </div>
                          <TactileButton
                            onClick={() => onOpenOriginModal?.(activeDispatch.id)}
                            className="min-h-[48px] px-4 rounded-xl bg-[var(--white)] border border-[var(--border)] text-sm font-bold text-[var(--leaf)] flex items-center gap-2 cursor-pointer shrink-0"
                          >
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                              <QrCode className="w-4 h-4" />
                            </motion.span>
                            <span>{isHindi ? 'टैग देखें' : 'View Tag'}</span>
                          </TactileButton>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Sidebar: Advisory & Tools */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl bg-[var(--amber-pale)] border border-[#D99B36]/40 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--amber-dark)]">
                  <Sun className="w-4 h-4" />
                  <span>{isHindi ? 'सुबह की कटाई सलाह' : 'Harvest Window Tip'}</span>
                </div>
                <p className="text-sm text-[var(--text2)] leading-relaxed">
                  {isHindi
                    ? 'ताज़गी बनाए रखने के लिए टमाटर और हरी पत्तियां सुबह 6:00 से 10:30 बजे के बीच तोड़ें।'
                    : 'Harvest tomatoes and greens between 6:00 AM and 10:30 AM before daytime heat rises.'}
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--white)] border border-[var(--border)] p-4 space-y-2.5">
                <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                  {isHindi ? 'त्वरित किसान उपकरण' : 'More Farm Links'}
                </h3>
                <TactileButton
                  onClick={() => onNavigate('s-orders')}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--cream2)] hover:bg-[var(--leaf-pale)] text-sm font-bold text-[var(--text)] flex items-center justify-between cursor-pointer"
                >
                  <span>{isHindi ? 'सभी ऑर्डर और ट्रैकिंग देखें' : 'All Orders & Tracking'}</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
                  </motion.span>
                </TactileButton>
                <TactileButton
                  onClick={() => onNavigate('s-market')}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--cream2)] hover:bg-[var(--leaf-pale)] text-sm font-bold text-[var(--text)] flex items-center justify-between cursor-pointer"
                >
                  <span>{isHindi ? 'मंडी मूल्य जांचें' : 'Compare Mandi Rates'}</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <ChevronRight className="w-4 h-4 text-[var(--text3)]" />
                  </motion.span>
                </TactileButton>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ACTIVE HARVEST LISTINGS */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif-soil text-lg font-bold text-[var(--text)]">
                  {isHindi ? 'मेरी सक्रिय उपज लिस्टिंग' : 'My Active Listings'}
                </h2>
                <p className="text-sm text-[var(--text3)]">
                  {isHindi ? 'सीधे खरीदारों और व्यापारियों के लिए उपलब्ध' : 'Visible across the Soil Mates marketplace'}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                <TactileButton
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = '.csv,text/csv';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (!file) return;
                      if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
                        onShowToast(isHindi ? 'कृपया केवल .csv फ़ाइल चुनें।' : 'Please select a valid .csv file.');
                        return;
                      }
                      if (file.size > 5 * 1024 * 1024) {
                        onShowToast(isHindi ? 'CSV फ़ाइल 5 MB से छोटी होनी चाहिए।' : 'CSV file must be smaller than 5 MB.');
                        return;
                      }
                      onShowToast(`Parsed CSV selection: ${file.name}`);
                    };
                    input.click();
                  }}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[var(--white)] border border-[var(--border)] text-sm font-bold text-[var(--text)] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <FileSpreadsheet className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                  <span>Import CSV</span>
                </TactileButton>
                <TactileButton
                  onClick={onOpenMaterialLister}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[#D99B36] text-[#183D2A] text-sm font-bold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <PackagePlus className="w-4 h-4" />
                  </motion.span>
                  <span>+ Food & Input</span>
                </TactileButton>
                <TactileButton
                  onClick={() => onNavigate('s-sell')}
                  className="col-span-2 sm:col-span-1 min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white text-sm font-bold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Sparkles className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>+ New Harvest Listing</span>
                </TactileButton>
              </div>
            </div>

            {farmerProducts.length === 0 ? (
              <div className="rounded-2xl bg-[var(--white)] border border-[var(--border)] p-8 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-[var(--leaf)] mx-auto" />
                <p className="text-sm font-bold text-[var(--text)]">
                  {isHindi ? 'कोई सक्रिय फसल सूची नहीं है' : 'No crop listings yet'}
                </p>
                <TactileButton
                  onClick={() => onNavigate('s-sell')}
                  className="min-h-[48px] px-5 rounded-xl bg-[#183D2A] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <PackagePlus className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>{isHindi ? 'फसल जोड़ें' : 'Add First Harvest'}</span>
                </TactileButton>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {farmerProducts.map((p) => (
                  <TactileCard
                    key={p.id}
                    onClick={() => onOpenOriginModal?.(p.id)}
                    className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-3xl shrink-0 inline-block">
                        {p.emoji}
                      </motion.span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--text)] truncate">
                          {p.name} · <span className="text-[var(--leaf)]">{p.grade}</span>
                        </div>
                        <div className="text-sm text-[var(--text2)] tabular-nums mt-0.5">
                          {p.availableKg} {p.unit} · ₹{p.pricePerKg}/{p.unit}
                        </div>
                        <div className="text-xs text-[var(--text3)] tabular-nums mt-0.5">
                          Rating {p.rating.toFixed(1)} ({p.reviewsCount} reviews)
                        </div>
                      </div>
                    </div>

                    <TactileButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenOriginModal?.(p.id);
                      }}
                      className="min-h-[48px] px-3.5 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] text-sm font-bold shrink-0 cursor-pointer flex items-center gap-1.5"
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <QrCode className="w-4 h-4" />
                      </motion.span>
                      <span>Batch QR</span>
                    </TactileButton>
                  </TactileCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BANK & UPI EARNINGS */}
        {activeTab === 'earnings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-2xl bg-[#183D2A] text-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D99B36]">
                  {isHindi ? 'पंजीकृत UPI भुगतान खाता' : 'Registered Farmer UPI'}
                </span>
                <span className="text-xs font-semibold text-[#8FD49E]">Verified SBI</span>
              </div>
              <div>
                <div className="text-sm text-white/80">
                  {isHindi ? 'मासिक कुल कमाई' : 'Monthly Harvest Earnings'}
                </div>
                <div className="font-serif-soil text-3xl font-bold text-white mt-1 tabular-nums">
                  ₹48,250
                </div>
              </div>
              <div className="rounded-xl bg-white/10 p-3.5 text-sm flex items-center justify-between">
                <div>
                  <div className="text-white/75 text-xs">UPI ID</div>
                  <div className="font-mono font-bold text-white mt-0.5">rameshpatel@oksbi</div>
                </div>
                <span className="text-[#8FD49E] font-bold text-xs">Escrow Ready</span>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[var(--white)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'हालिया एस्क्रो और UPI लेन-देन' : 'Escrow Settlement Ledger'}
              </h3>
              <div className="space-y-2.5">
                {dispatches.map((d) => (
                  <TactileCard
                    key={d.id}
                    onClick={() => {
                      setSelectedDispatchId(d.id);
                      setActiveTab('logistics');
                    }}
                    className="rounded-xl bg-[var(--cream2)] border border-[var(--border)] p-3.5 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-2xl shrink-0 inline-block">
                        {d.emoji}
                      </motion.span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--text)] truncate">{d.cropName}</div>
                        <div className="text-xs text-[var(--text3)] tabular-nums truncate">
                          {d.crateCount} crates ({d.quantityKg} kg)
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-[var(--text)] tabular-nums">
                        ₹{d.totalPayout.toLocaleString('en-IN')}
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          d.payoutStatus === 'transferred_to_upi'
                            ? 'text-[#347A45]'
                            : 'text-[var(--amber-dark)]'
                        }`}
                      >
                        {d.payoutStatus === 'transferred_to_upi' ? 'UPI Settled' : 'OTP Escrow'}
                      </div>
                    </div>
                  </TactileCard>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
