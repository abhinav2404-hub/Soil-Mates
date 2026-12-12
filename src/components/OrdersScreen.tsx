import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { OrderItem, ScreenId, SupportedLanguage } from '../types';
import { Package, MapPin, Star, Navigation, ShoppingBag, Clock, RefreshCw } from 'lucide-react';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface OrdersScreenProps {
  orders: OrderItem[];
  currentLanguage?: SupportedLanguage;
  isOffline?: boolean;
  isStale?: boolean;
  lastUpdated?: string | null;
  onRefreshOrders?: () => void;
  onNavigate: (screen: ScreenId) => void;
  onSelectOrder: (order: OrderItem) => void;
  onShowToast: (msg: string) => void;
}

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  orders,
  currentLanguage = 'English',
  isOffline = false,
  isStale = false,
  lastUpdated = null,
  onRefreshOrders,
  onNavigate,
  onSelectOrder,
  onShowToast
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');

  const formattedUpdated = useMemo(() => {
    if (!lastUpdated) return null;
    try {
      return new Date(lastUpdated).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return null;
    }
  }, [lastUpdated]);

  const filteredOrders = orders.filter((o) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'active') return o.status === 'in_transit' || o.status === 'processing';
    if (activeFilter === 'delivered') return o.status === 'delivered';
    if (activeFilter === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-serif-soil text-xl sm:text-2xl font-bold text-white truncate">
              {isHindi ? 'ऑर्डर और डिलीवरी' : 'Orders & Logistics'}
            </h1>
            <p className="text-sm text-[#F8F6EF]/80 mt-0.5 leading-snug">
              {isHindi
                ? 'डिलीवरी प्रगति, डिस्पैच विवरण और ऑर्डर इतिहास देखें'
                : 'Inspect dispatch milestones, delivery status, and order history'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6 text-[#D99B36]" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-6 space-y-5">
        {(isOffline || isStale) && (
          <div className="rounded-2xl bg-[var(--amber-pale)] border border-[#D99B36]/45 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-[var(--text)]">
              <Clock className="w-4 h-4 text-[#A6701B] shrink-0" />
              <span className="font-semibold leading-snug">
                {isHindi
                  ? `सहेजे गए ऑर्डर दिखाए जा रहे हैं${formattedUpdated ? ` (अपडेट: ${formattedUpdated})` : ''}।`
                  : `Showing saved orders${formattedUpdated ? ` (Updated ${formattedUpdated})` : ''}.`}
              </span>
            </div>
            {onRefreshOrders && (
              <TactileButton
                onClick={onRefreshOrders}
                className="min-h-[48px] px-3.5 rounded-xl bg-[#183D2A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#D99B36]" />
                <span>{isHindi ? 'पुनः प्रयास' : 'Retry'}</span>
              </TactileButton>
            )}
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3 px-3 sm:mx-0 sm:px-0">
          {[
            { id: 'all', label: isHindi ? 'सभी ऑर्डर' : 'All Orders' },
            { id: 'active', label: isHindi ? 'रास्ते में' : 'In Transit' },
            { id: 'delivered', label: isHindi ? 'पहुंच चुके' : 'Delivered' },
            { id: 'cancelled', label: isHindi ? 'रद्द' : 'Cancelled' }
          ].map((tab) => (
            <TactileButton
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as 'all' | 'active' | 'delivered' | 'cancelled')}
              className={`min-h-[48px] px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer shrink-0 flex items-center ${
                activeFilter === tab.id
                  ? 'bg-[#183D2A] text-white'
                  : 'bg-[var(--white)] text-[var(--text2)] border border-[var(--border)] hover:bg-[var(--leaf-pale)]'
              }`}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                {tab.label}
              </motion.span>
            </TactileButton>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <TactileCard
            interactive={false}
            className="bg-[var(--white)] rounded-2xl p-6 sm:p-8 border border-[var(--border)] text-center space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-[var(--cream2)] text-[var(--text3)] flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <p className="text-base font-bold text-[var(--text)]">
              {isHindi ? 'इस श्रेणी में कोई ऑर्डर नहीं है' : 'No orders in this filter'}
            </p>
            <p className="text-sm text-[var(--text3)]">
              {isHindi
                ? 'सभी ऑर्डर देखें या बाज़ार से ताज़ी फसल खरीदें।'
                : 'View all orders or browse the marketplace.'}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              {activeFilter !== 'all' && (
                <TactileButton
                  onClick={() => setActiveFilter('all')}
                  className="min-h-[48px] px-5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-sm font-bold text-[var(--text)] cursor-pointer flex items-center"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? 'सभी दिखाएं' : 'Show All'}
                  </motion.span>
                </TactileButton>
              )}
              <TactileButton
                onClick={() => onNavigate('s-home')}
                className="min-h-[48px] px-5 rounded-xl bg-[#183D2A] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ShoppingBag className="w-4 h-4 text-[#D99B36]" />
                </motion.span>
                <span>{isHindi ? 'बाज़ार देखें' : 'Browse Market'}</span>
              </TactileButton>
            </div>
          </TactileCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOrders.map((ord) => {
              const isDelivered = ord.status === 'delivered';
              const isInTransit = ord.status === 'in_transit';

              return (
                <TactileCard
                  key={ord.id}
                  interactive={false}
                  className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-serif-soil text-base font-bold text-[var(--text)] truncate">
                          {ord.orderNumber}
                        </div>
                        <div className="text-xs text-[var(--text3)]">{ord.dateStr}</div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                          isDelivered
                            ? 'bg-[var(--leaf-pale)] text-[var(--leaf)]'
                            : isInTransit
                            ? 'bg-[var(--amber-pale)] text-[var(--amber-dark)]'
                            : 'bg-[var(--cream2)] text-[var(--text2)]'
                        }`}
                      >
                        {isInTransit
                          ? isHindi ? 'रास्ते में' : 'In Transit'
                          : isDelivered
                          ? isHindi ? 'पहुंचा' : 'Delivered'
                          : isHindi ? 'प्रोसेसिंग' : 'Processing'}
                      </span>
                    </div>

                    <div className="text-sm text-[var(--text2)] leading-relaxed">{ord.itemsSummary}</div>

                    <div className="rounded-xl bg-[var(--cream2)] px-3 py-2.5 text-sm text-[var(--text2)] flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[var(--leaf)] shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        {ord.pickupInfo} · ETA: {ord.eta}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2.5">
                    <span className="font-serif-soil text-xl font-bold text-[var(--text)] tabular-nums">
                      ₹{ord.totalAmount}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {isDelivered ? (
                        <TactileButton
                          onClick={() =>
                            onShowToast(isHindi ? 'धन्यवाद! आपकी रेटिंग दर्ज हो गई।' : 'Thank you! Rating recorded.')
                          }
                          className="min-h-[48px] px-4 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-sm font-bold text-[var(--text)] flex items-center gap-1.5 cursor-pointer"
                        >
                          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                            <Star className="w-4 h-4 text-[#D99B36]" />
                          </motion.span>
                          <span>{isHindi ? 'रेट करें' : 'Rate'}</span>
                        </TactileButton>
                      ) : null}

                      <TactileButton
                        onClick={() => {
                          onSelectOrder(ord);
                          onNavigate('s-track');
                        }}
                        className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                          <Navigation className="w-4 h-4 text-[#D99B36]" />
                        </motion.span>
                        <span>{isHindi ? 'ट्रैक करें' : 'Track Details'}</span>
                      </TactileButton>
                    </div>
                  </div>
                </TactileCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
