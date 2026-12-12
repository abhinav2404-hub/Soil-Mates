import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ScreenId, OrderItem, CartItem, SupportedLanguage } from '../types';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  CreditCard,
  Building,
  Banknote,
  Loader2,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface PaymentMethodScreenProps {
  amount?: number;
  cart: CartItem[];
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onPlaceOrder: (order: OrderItem) => void;
  onShowToast: (msg: string) => void;
}

export const PaymentMethodScreen: React.FC<PaymentMethodScreenProps> = ({
  amount = 308,
  cart,
  currentLanguage = 'English',
  onNavigate,
  onPlaceOrder,
  onShowToast
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [upiId, setUpiId] = useState<string>('priya@okhdfcbank');
  const [cardNumber, setCardNumber] = useState<string>('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState<string>('12/29');
  const [cardCvv, setCardCvv] = useState<string>('424');
  const [cardName, setCardName] = useState<string>('Priya Sharma');
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const isSubmittingRef = useRef(false);

  const totalPayable =
    amount > 0
      ? amount
      : cart.reduce((acc, item) => acc + item.produce.pricePerKg * item.quantity, 308);

  const handlePay = () => {
    if (isSubmittingRef.current || paymentState === 'processing') return;
    isSubmittingRef.current = true;
    if (selectedMethod === 'upi' && (!upiId.trim() || upiId.toLowerCase().includes('fail'))) {
      setPaymentState('processing');
      setTimeout(() => {
        isSubmittingRef.current = false;
        setPaymentState('failed');
        setErrorMessage(
          isHindi
            ? 'सिम्युलेटेड UPI त्रुटि (सही UPI ID डालकर फिर प्रयास करें)।'
            : 'Simulated UPI failure triggered (update UPI ID and retry).'
        );
      }, 750);
      return;
    }

    setPaymentState('processing');
    onShowToast(isHindi ? 'टेस्ट एस्क्रो भुगतान प्रक्रिया में है...' : 'Processing test-mode escrow payment...');

    setTimeout(() => {
      isSubmittingRef.current = false;
      setPaymentState('success');
      const orderNum = `SM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const summary =
        cart.length > 0
          ? cart.map((c) => `${c.quantity}kg × ${c.produce.name}`).join(', ')
          : 'Fresh Produce Bundle';

      const newOrder: OrderItem = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        dateStr: 'Just now',
        status: 'in_transit',
        statusLabel: 'Confirmed (Test Mode)',
        itemsSummary: summary,
        pickupInfo: 'Sonpur Farm Hub',
        totalAmount: totalPayable,
        eta: 'Today, 6 – 8 PM',
        riderName: 'Mukesh Kumar (Rider #402)',
        riderPhone: '+91 94251 09871',
        steps: [
          { title: 'Order confirmed', description: `Test ${selectedMethod.toUpperCase()}`, timestamp: 'Just now', status: 'done' },
          { title: 'Packed at farm', description: 'Crate sealed', timestamp: 'Just now', status: 'done' },
          { title: 'Out for pickup', description: 'Rider assigned', timestamp: 'In progress', status: 'active' },
          { title: 'Out for delivery', description: 'Arriving soon', timestamp: 'Pending', status: 'pending' },
          { title: 'Delivered', description: 'OTP handover', timestamp: 'Pending', status: 'pending' }
        ],
        blockchainTrail: {
          originVerified: true,
          qualityCertified: true,
          coldChainMaintained: true,
          deliveryPartnerAssigned: true,
          otpDelivered: false
        }
      };

      onPlaceOrder(newOrder);
    }, 900);
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => onNavigate('s-cart')}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label={isHindi ? 'कार्ट पर वापस' : 'Back to Cart'}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-5 h-5" />
              </motion.span>
            </TactileButton>
            <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
              {isHindi ? 'चेकआउट भुगतान' : 'Checkout Payment'}
            </h1>
          </div>
          <span className="text-xs font-semibold text-[#D99B36] flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-4 h-4" />
            {isHindi ? 'टेस्ट मोड' : 'Test Mode'}
          </span>
        </div>
      </div>

      <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-5 pb-6 space-y-4">
        {paymentState === 'processing' ? (
          <TactileCard
            interactive={false}
            className="bg-[var(--white)] rounded-2xl p-8 text-center border border-[var(--border)] space-y-3"
          >
            <Loader2 className="w-10 h-10 text-[var(--leaf)] animate-spin mx-auto" />
            <h2 className="font-serif-soil text-lg font-bold text-[var(--text)]">
              {isHindi ? 'टेस्ट लेनदेन पूरा हो रहा है...' : 'Processing test transaction...'}
            </h2>
            <p className="text-sm text-[var(--text3)] tabular-nums">
              ₹{totalPayable} · {selectedMethod.toUpperCase()}
            </p>
          </TactileCard>
        ) : paymentState === 'success' ? (
          <TactileCard
            interactive={false}
            className="bg-[var(--white)] rounded-2xl p-6 sm:p-8 text-center border border-[var(--border)] space-y-4"
          >
            <CheckCircle2 className="w-12 h-12 text-[var(--leaf)] mx-auto" />
            <h2 className="font-serif-soil text-xl font-bold text-[var(--text)]">
              {isHindi ? 'टेस्ट ऑर्डर पक्का हुआ!' : 'Test Order Confirmed'}
            </h2>
            <p className="text-sm text-[var(--text2)]">
              {isHindi ? 'नीचे अपनी डिलीवरी और हैंडओवर पिन देखें।' : 'Track delivery progress and handover PIN below.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
              <TactileButton
                onClick={() => onNavigate('s-track')}
                className="min-h-[48px] px-5 rounded-xl bg-[#183D2A] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isHindi ? 'ऑर्डर ट्रैक करें' : 'Track Order'}</span>
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ArrowRight className="w-4 h-4 text-[#D99B36]" />
                </motion.span>
              </TactileButton>
              <TactileButton
                onClick={() => onNavigate('s-home')}
                className="min-h-[48px] px-5 rounded-xl border border-[var(--border)] bg-[var(--cream2)] text-sm font-bold text-[var(--text)] cursor-pointer flex items-center justify-center"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                  {isHindi ? 'बाज़ार देखें' : 'Marketplace'}
                </motion.span>
              </TactileButton>
            </div>
          </TactileCard>
        ) : paymentState === 'failed' ? (
          <TactileCard
            interactive={false}
            className="bg-[var(--white)] rounded-2xl p-6 sm:p-8 text-center border border-[var(--border)] space-y-4"
          >
            <AlertCircle className="w-12 h-12 text-[var(--coral)] mx-auto" />
            <h2 className="font-serif-soil text-lg font-bold text-[var(--text)]">
              {isHindi ? 'भुगतान असफल रहा' : 'Payment Failed'}
            </h2>
            <p className="text-sm text-[var(--coral)]">{errorMessage}</p>
            <TactileButton
              onClick={() => {
                setPaymentState('idle');
                setUpiId('priya@okhdfcbank');
              }}
              className="min-h-[48px] px-6 rounded-xl bg-[#183D2A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <RefreshCw className="w-4 h-4 text-[#D99B36]" />
              </motion.span>
              <span>{isHindi ? 'फिर प्रयास करें' : 'Retry Payment'}</span>
            </TactileButton>
          </TactileCard>
        ) : (
          <div className="space-y-4">
            <TactileCard
              interactive={false}
              className="bg-[var(--white)] rounded-2xl p-5 border border-[var(--border)] flex items-center justify-between gap-2 flex-wrap"
            >
              <div>
                <div className="text-xs text-[var(--text3)] uppercase font-bold">
                  {isHindi ? 'कुल देय राशि' : 'Total Payable'}
                </div>
                <div className="font-serif-soil text-2xl font-bold text-[var(--text)] tabular-nums">
                  ₹{totalPayable}
                </div>
              </div>
              <span className="text-xs font-bold text-[var(--amber-dark)] bg-[var(--amber-pale)] px-2.5 py-1 rounded-lg">
                {isHindi ? 'टेस्ट मोड (कोई शुल्क नहीं)' : 'TEST MODE (No real charge)'}
              </span>
            </TactileCard>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'upi', label: 'UPI', icon: Smartphone },
                { id: 'card', label: isHindi ? 'कार्ड' : 'Card', icon: CreditCard },
                { id: 'netbanking', label: isHindi ? 'नेटबैंकिंग' : 'NetBanking', icon: Building },
                { id: 'cod', label: isHindi ? 'नकद (COD)' : 'Cash COD', icon: Banknote }
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <TactileButton
                    key={m.id}
                    onClick={() => setSelectedMethod(m.id as 'upi' | 'card' | 'netbanking' | 'cod')}
                    className={`min-h-[48px] px-3 rounded-xl text-sm font-bold border flex items-center justify-center gap-2 cursor-pointer ${
                      selectedMethod === m.id
                        ? 'bg-[#183D2A] text-white border-[#183D2A]'
                        : 'bg-[var(--white)] text-[var(--text2)] border-[var(--border)]'
                    }`}
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Icon className="w-4 h-4" />
                    </motion.span>
                    <span>{m.label}</span>
                  </TactileButton>
                );
              })}
            </div>

            <div className="bg-[var(--white)] rounded-2xl p-5 border border-[var(--border)] space-y-3">
              {selectedMethod === 'upi' && (
                <div className="space-y-2">
                  <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[var(--leaf)]" />
                    <span>{isHindi ? 'टेस्ट UPI ID' : 'Test UPI VPA'}</span>
                  </div>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-semibold outline-none focus:border-[#347A45]"
                  />
                </div>
              )}

              {selectedMethod === 'card' && (
                <div className="space-y-2.5">
                  <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[var(--leaf)]" />
                    <span>{isHindi ? 'टेस्ट कार्ड विवरण' : 'Test Card Input'}</span>
                  </div>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-mono outline-none focus:border-[#347A45]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-mono outline-none focus:border-[#347A45]"
                    />
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-mono outline-none focus:border-[#347A45]"
                    />
                  </div>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm outline-none focus:border-[#347A45]"
                  />
                </div>
              )}

              {selectedMethod === 'netbanking' && (
                <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                  <Building className="w-4 h-4 text-[var(--leaf)]" />
                  <span>{isHindi ? 'सिम्युलेटेड नेटबैंकिंग फ्लो' : 'Select Bank in Simulated NetBanking Flow'}</span>
                </div>
              )}

              {selectedMethod === 'cod' && (
                <div className="text-sm text-[var(--text2)] leading-relaxed">
                  {isHindi
                    ? 'डिलीवरी जांच और पिन सत्यापन के समय नकद भुगतान करें।'
                    : 'Pay upon doorstep inspection and PIN handover.'}
                </div>
              )}
            </div>

            <TactileButton
              onClick={handlePay}
              className="w-full min-h-[48px] rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer tabular-nums"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <Lock className="w-4 h-4 text-[#D99B36]" />
              </motion.span>
              <span>{isHindi ? `टेस्ट ऑर्डर करें · ₹${totalPayable}` : `Place Test Order · ₹${totalPayable}`}</span>
            </TactileButton>
          </div>
        )}
      </div>
    </div>
  );
};
