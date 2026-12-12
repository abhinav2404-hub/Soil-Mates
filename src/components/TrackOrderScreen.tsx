import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { OrderItem, ScreenId, SupportedLanguage } from '../types';
import {
  ArrowLeft,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Navigation,
  Thermometer,
  Home,
  User,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface TrackOrderScreenProps {
  order: OrderItem;
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
}

const FARM_LOCATION = { lat: 23.2845, lng: 77.378 };
const HOMESTEAD_LOCATION = { lat: 23.2185, lng: 77.434 };

const ROUTE_WAYPOINTS = [
  { lat: 23.2845, lng: 77.378, label: 'Farm Warehouse Dispatch' },
  { lat: 23.268, lng: 77.392, label: 'Kolar Bypass Checkpoint' },
  { lat: 23.251, lng: 77.408, label: 'Shahpura Ring Road' },
  { lat: 23.235, lng: 77.421, label: 'Arera Colony Avenue' },
  { lat: 23.2185, lng: 77.434, label: 'Delivered at Destination Gate' }
];

export const TrackOrderScreen: React.FC<TrackOrderScreenProps> = ({
  order,
  currentLanguage = 'English',
  onNavigate,
  onShowToast
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [deliveryProgress, setDeliveryProgress] = useState<number>(1);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [otpVerified, setOtpVerified] = useState<boolean>(false);
  const [isMapExpanded, setIsMapExpanded] = useState<boolean>(false);

  const mapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';
  const courierLocation = useMemo(() => ROUTE_WAYPOINTS[deliveryProgress], [deliveryProgress]);
  const isDelivered = deliveryProgress === ROUTE_WAYPOINTS.length - 1;

  useEffect(() => {
    if (!isSimulating) return;
    const timer = setInterval(() => {
      setDeliveryProgress((prev) => {
        if (prev < ROUTE_WAYPOINTS.length - 1) {
          const next = prev + 1;
          if (next === ROUTE_WAYPOINTS.length - 1) {
            setIsSimulating(false);
            onShowToast(isHindi ? 'डेमो कूरियर आगमन पूरा हुआ।' : 'Simulated courier arrival complete.');
          }
          return next;
        }
        setIsSimulating(false);
        return prev;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [isSimulating, onShowToast, isHindi]);

  const remainingDistanceKm = isDelivered
    ? '0.0'
    : ((ROUTE_WAYPOINTS.length - 1 - deliveryProgress) * 1.4).toFixed(1);
  const remainingEtaMinutes = isDelivered
    ? isHindi ? 'पहुंच गया' : 'Arrived'
    : `${(ROUTE_WAYPOINTS.length - 1 - deliveryProgress) * 7} mins`;

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => onNavigate('s-orders')}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label={isHindi ? 'ऑर्डर पर वापस' : 'Back to Orders'}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-5 h-5" />
              </motion.span>
            </TactileButton>
            <div className="min-w-0">
              <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
                {isHindi ? `ऑर्डर ${order.orderNumber}` : `Order ${order.orderNumber}`}
              </h1>
              <p className="text-xs text-[#F8F6EF]/80 truncate">
                {isHindi ? 'डिस्पैच रूट और डिलीवरी चरण (डेमो)' : 'Dispatch Route & Milestone Tracking (Demo)'}
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-[#D99B36] shrink-0">
            {isDelivered ? (isHindi ? 'पहुंचा' : 'Delivered') : isHindi ? 'रास्ते में' : 'In Transit'}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Map & Courier Card */}
          <TactileCard
            interactive={false}
            className="lg:col-span-7 bg-[var(--white)] rounded-2xl overflow-hidden border border-[var(--border)] min-w-0"
          >
            <div className="p-4 bg-[var(--cream2)] border-b border-[var(--border)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--text)] truncate">
                  {isDelivered
                    ? isHindi ? 'गंतव्य पर पहुंचा दिया गया' : 'Delivered to Destination'
                    : `${order.riderName || 'Mukesh Kumar'} ${isHindi ? 'रास्ते में हैं' : 'En Route'}`}
                </div>
                <div className="text-sm text-[var(--text3)] tabular-nums truncate">
                  {isDelivered
                    ? 'Plot 42, Arera Colony, Bhopal'
                    : `${remainingDistanceKm} km · Est. ${remainingEtaMinutes}`}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-bold text-[var(--leaf)]">
                  {isDelivered ? (isHindi ? 'पूर्ण' : 'Completed') : isHindi ? 'रवाना' : 'Dispatched'}
                </span>
                <TactileButton
                  onClick={() => setIsMapExpanded((prev) => !prev)}
                  aria-expanded={isMapExpanded}
                  aria-label={isMapExpanded ? (isHindi ? 'मैप छोटा करें' : 'Collapse map') : (isHindi ? 'मैप बड़ा करें' : 'Expand map')}
                  className="min-h-[48px] px-3 rounded-xl bg-[var(--white)] border border-[var(--border)] text-xs font-bold text-[var(--text)] flex items-center gap-1.5 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    {isMapExpanded ? <Minimize2 className="w-4 h-4 text-[var(--leaf)]" /> : <Maximize2 className="w-4 h-4 text-[var(--leaf)]" />}
                  </motion.span>
                  <span>{isMapExpanded ? (isHindi ? 'छोटा करें' : 'Collapse') : (isHindi ? 'मैप बढ़ाएं' : 'Expand')}</span>
                </TactileButton>
              </div>
            </div>

            <div
              className={`w-full relative bg-[var(--cream2)] overflow-hidden transition-[height] duration-200 ease-out ${
                isMapExpanded ? 'h-96 sm:h-[28rem]' : 'h-56 sm:h-64'
              }`}
            >
              {mapsApiKey ? (
                <APIProvider apiKey={mapsApiKey}>
                  <Map
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    defaultCenter={{ lat: 23.2515, lng: 77.406 }}
                    defaultZoom={12}
                    gestureHandling="greedy"
                    style={{ width: '100%', height: '100%' }}
                  >
                    <AdvancedMarker position={FARM_LOCATION} title="Farm Hub">
                      <Pin background="#183D2A" glyphColor="#FFFFFF" borderColor="#347A45" />
                    </AdvancedMarker>
                    <AdvancedMarker position={HOMESTEAD_LOCATION} title="Destination">
                      <Pin background="#D99B36" glyphColor="#183D2A" borderColor="#183D2A" />
                    </AdvancedMarker>
                    <AdvancedMarker position={courierLocation} title="Courier">
                      <div className="w-8 h-8 rounded-full bg-[#347A45] text-white flex items-center justify-center text-sm border-2 border-white shadow-md">
                        🛵
                      </div>
                    </AdvancedMarker>
                  </Map>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 bg-[var(--cream2)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--white)] px-3.5 py-2.5 rounded-xl border border-[var(--border)]">
                    <span className="flex items-center gap-1.5 text-[var(--text2)] font-semibold">
                      <Thermometer className="w-4 h-4 text-[var(--leaf)]" />
                      <span>Crate: 4.2°C</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-bold text-[var(--leaf)]">
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{isHindi ? 'डेमो मार्ग' : 'Simulated Corridor'}</span>
                    </span>
                  </div>

                  <div className="my-auto max-w-md w-full mx-auto space-y-3">
                    <div className="relative h-2.5 bg-[var(--border)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#347A45] transition-all duration-500"
                        style={{
                          width: `${(deliveryProgress / (ROUTE_WAYPOINTS.length - 1)) * 100}%`
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-xs font-bold text-[var(--text2)]">
                      <span>Sonpur Farm</span>
                      <span>Bhopal Delivery</span>
                    </div>
                  </div>

                  <div className="text-center">
                    <span className="inline-block text-xs font-bold text-[var(--text)] bg-[var(--white)] px-3.5 py-2 rounded-xl border border-[var(--border)]">
                      {courierLocation.label}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text)] truncate">
                      {order.riderName || 'Mukesh Kumar'}
                    </div>
                    <div className="text-xs text-[var(--text3)] truncate">Electric Cold-Box Scooter · MP-04-TR-8821</div>
                  </div>
                </div>

                <motion.a
                  whileTap={{ scale: 0.96, y: 1.5 }}
                  href={`tel:${order.riderPhone || '+919425109871'}`}
                  className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white text-sm font-bold flex items-center gap-2 shrink-0"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Phone className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>{isHindi ? 'कॉल करें' : 'Call'}</span>
                </motion.a>
              </div>

              <div className="pt-3 border-t border-[var(--border)] space-y-2">
                <div className="text-xs text-[var(--text3)] font-semibold">
                  {isHindi ? 'डेमो रूट नियंत्रण:' : 'Interactive Demo Route Controls:'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <TactileButton
                    onClick={() => {
                      if (isDelivered) {
                        setDeliveryProgress(1);
                        setIsSimulating(false);
                      } else {
                        setIsSimulating(!isSimulating);
                      }
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-sm font-bold text-[var(--text)] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <RefreshCw className={`w-4 h-4 ${isSimulating ? 'animate-spin' : ''}`} />
                    </motion.span>
                    <span className="truncate">
                      {isDelivered
                        ? isHindi ? 'रीसेट' : 'Reset Demo'
                        : isSimulating
                        ? isHindi ? 'रोकें' : 'Pause'
                        : isHindi ? 'चलाएं' : 'Simulate'}
                    </span>
                  </TactileButton>
                  <TactileButton
                    onClick={() => {
                      setDeliveryProgress(ROUTE_WAYPOINTS.length - 1);
                      setIsSimulating(false);
                      onShowToast(isHindi ? 'ऑर्डर डिलीवर चिह्नित (डेमो)।' : 'Order marked delivered (demo).');
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <CheckCircle2 className="w-4 h-4" />
                    </motion.span>
                    <span className="truncate">{isHindi ? 'डिलीवर हुआ' : 'Mark Delivered'}</span>
                  </TactileButton>
                </div>
              </div>
            </div>
          </TactileCard>

          {/* Right Column: PIN Handover & Milestones */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            <TactileCard
              interactive={false}
              className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[var(--amber-pale)] text-[var(--amber-dark)] flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif-soil text-base font-bold text-[var(--text)]">
                    {isHindi ? 'डिलीवरी पता और पिन' : 'Delivery Destination & PIN'}
                  </h2>
                  <p className="text-sm text-[var(--text3)] mt-0.5 leading-snug">
                    Plot 42, Green Meadows, Arera Colony, Bhopal
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--cream2)] border border-[var(--border)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text3)]">
                    {isHindi ? 'हैंडओवर पिन (OTP)' : 'Handover PIN'}
                  </div>
                  <div className="text-3xl font-mono font-extrabold tracking-[0.2em] text-[var(--text)] tabular-nums mt-0.5">
                    {otpVerified ? '✓ DONE' : '4892'}
                  </div>
                </div>
                <TactileButton
                  onClick={() => {
                    setOtpVerified(true);
                    setDeliveryProgress(ROUTE_WAYPOINTS.length - 1);
                    onShowToast(isHindi ? 'हैंडओवर पिन सत्यापित।' : 'Delivery handover PIN verified.');
                  }}
                  className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <ShieldCheck className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>{otpVerified ? (isHindi ? 'सत्यापित' : 'Verified') : isHindi ? 'पिन सत्यापित करें' : 'Verify PIN'}</span>
                </TactileButton>
              </div>
            </TactileCard>

            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3.5">
              <h2 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'डिलीवरी चरण' : 'Delivery Milestones'}
              </h2>

              <div className="space-y-2.5">
                {order.steps.map((step, idx) => {
                  const isDone = isDelivered ? true : idx < deliveryProgress;
                  const isActive = !isDelivered && idx === deliveryProgress;
                  const isExpanded = expandedStep === idx;

                  return (
                    <TactileButton
                      key={idx}
                      onClick={() => setExpandedStep(isExpanded ? null : idx)}
                      className="w-full min-h-[56px] text-left flex items-start gap-3 p-3.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isDone
                            ? 'bg-[#347A45] text-white'
                            : isActive
                            ? 'bg-[#D99B36] text-[#183D2A]'
                            : 'bg-[var(--white)] text-[var(--text3)] border border-[var(--border)]'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[var(--text)] truncate">{step.title}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-xs text-[var(--text3)] font-medium">
                              {isDone ? (isHindi ? 'पूर्ण' : 'Done') : isActive ? (isHindi ? 'सक्रिय' : 'Active') : step.timestamp}
                            </span>
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                              {isExpanded ? <ChevronUp className="w-4 h-4 text-[var(--text3)]" /> : <ChevronDown className="w-4 h-4 text-[var(--text3)]" />}
                            </motion.span>
                          </div>
                        </div>
                        <p className="text-sm text-[var(--text2)] mt-0.5 leading-snug">{step.description}</p>
                        {isExpanded && (
                          <div className="mt-2 pt-2 border-t border-[var(--border)] text-xs text-[var(--text3)] flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-[var(--leaf)] shrink-0" />
                            <span>{isHindi ? 'SoilChain लॉग में सत्यापित' : 'Checkpoint verified in SoilChain log'}</span>
                          </div>
                        )}
                      </div>
                    </TactileButton>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
