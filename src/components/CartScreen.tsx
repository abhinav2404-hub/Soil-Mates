import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CartItem, ScreenId, OrderItem, SupportedLanguage } from '../types';
import {
  ArrowLeft,
  Trash2,
  ShieldCheck,
  Lock,
  X,
  Minus,
  Plus,
  ShoppingBag,
  MapPin,
  CheckCircle2,
  Clock,
  CreditCard,
  Smartphone,
  Building,
  Banknote,
  Loader2,
  ArrowRight
} from 'lucide-react';
import {
  TactileButton,
  TactileCard,
  BottomSheetModal,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface CartScreenProps {
  cart: CartItem[];
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onUpdateQuantity: (produceId: string, delta: number) => void;
  onRemoveItem: (produceId: string) => void;
  onPlaceOrder: (newOrder: OrderItem) => void;
  onShowToast: (msg: string) => void;
  registerBackHandler?: (handler: (() => boolean) | null) => void;
}

const DELIVERY_SLOTS = [
  { id: 'today', label: 'Today, 6 – 8 PM', labelHi: 'आज, शाम 6 – 8 बजे', time: 'Same-day cold dispatch', timeHi: 'आज ही ताज़ा डिस्पैच' },
  { id: 'tomorrow-am', label: 'Tomorrow, 7 – 9 AM', labelHi: 'कल, सुबह 7 – 9 बजे', time: 'Morning harvest slot', timeHi: 'सुबह की ताज़ा फसल स्लॉट' },
  { id: 'tomorrow-pm', label: 'Tomorrow, 5 – 7 PM', labelHi: 'कल, शाम 5 – 7 बजे', time: 'Evening delivery slot', timeHi: 'शाम डिलीवरी स्लॉट' }
];

const ADDRESSES = [
  { id: 'home', title: 'Home', titleHi: 'घर', address: 'Priya Sharma · Flat 402, Green Meadows, Arera Colony, Bhopal 462016' },
  { id: 'work', title: 'Work', titleHi: 'ऑफिस', address: 'Priya Sharma · 3rd Floor, MP Nagar Zone-II, Bhopal 462011' }
];

export const CartScreen: React.FC<CartScreenProps> = ({
  cart,
  currentLanguage = 'English',
  onNavigate,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onShowToast,
  registerBackHandler
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [checkoutStep, setCheckoutStep] = useState<number>(1);
  const [selectedAddress, setSelectedAddress] = useState<string>('home');
  const [customAddress, setCustomAddress] = useState<string>('');
  const [isAddingAddress, setIsAddingAddress] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('today');
  const [deliveryInstruction, setDeliveryInstruction] = useState<string>('Leave at door');
  const [paymentMethod, setPaymentMethod] = useState<string>('upi');
  const [upiId, setUpiId] = useState<string>('priya@okhdfcbank');
  const [cardNumber, setCardNumber] = useState<string>('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState<string>('12/29');
  const [cardCvv, setCardCvv] = useState<string>('424');
  const [cardName, setCardName] = useState<string>('Priya Sharma');

  const [isOtpModalOpen, setIsOtpModalOpen] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>('111111');
  const [otpError, setOtpError] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [paymentSuccessData, setPaymentSuccessData] = useState<{
    orderNumber: string;
    amount: number;
    method: string;
    txnRef: string;
  } | null>(null);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(() => {
      if (paymentSuccessData) {
        setPaymentSuccessData(null);
        onNavigate('s-home');
        return true;
      }
      if (isOtpModalOpen) {
        setIsOtpModalOpen(false);
        return true;
      }
      if (checkoutStep > 1) {
        setCheckoutStep((prev) => Math.max(1, prev - 1));
        return true;
      }
      return false;
    });
    return () => registerBackHandler(null);
  }, [registerBackHandler, paymentSuccessData, isOtpModalOpen, checkoutStep, onNavigate]);

  const subtotal = cart.reduce((acc, item) => acc + item.produce.pricePerKg * item.quantity, 0);
  const discount = Math.round(subtotal * 0.05);
  const finalTotal = Math.max(0, subtotal - discount);

  const handleContinueStep = () => {
    if (checkoutStep === 1 && isAddingAddress && !customAddress.trim()) {
      onShowToast(isHindi ? 'कृपया डिलीवरी पता लिखें या सहेजा पता चुनें।' : 'Please enter a delivery address or select a saved one.');
      return;
    }
    setCheckoutStep((prev) => prev + 1);
  };

  const handleExecutePayment = () => {
    if (isProcessingPayment) return;
    if (paymentMethod === 'upi' && !upiId.trim()) {
      onShowToast(isHindi ? 'कृपया सही UPI ID दर्ज करें।' : 'Please enter a valid UPI ID.');
      return;
    }
    if (paymentMethod === 'card') {
      setOtpError('');
      setIsOtpModalOpen(true);
      return;
    }
    processOrderCompletion();
  };

  const processOrderCompletion = () => {
    if (isProcessingPayment) return;
    if (isOtpModalOpen && otpCode.trim().length < 4) {
      setOtpError(isHindi ? 'कृपया मान्य OTP (111111) दर्ज करें।' : 'Enter valid test OTP (111111).');
      return;
    }
    setIsOtpModalOpen(false);
    setIsProcessingPayment(true);
    onShowToast(isHindi ? 'ऑर्डर और एस्क्रो की पुष्टि हो रही है...' : 'Confirming test-mode order & escrow...');

    setTimeout(() => {
      setIsProcessingPayment(false);
      const orderNum = `SM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const summary = cart.map((c) => `${c.quantity} ${c.produce.unit} × ${c.produce.name}`).join(', ');
      const chosenSlotObj = DELIVERY_SLOTS.find((s) => s.id === selectedSlot);

      const newOrder: OrderItem = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        dateStr: 'Just now',
        status: 'in_transit',
        statusLabel: 'Order placed · Farm packing',
        itemsSummary: summary,
        pickupInfo: 'Direct dispatch from Sonpur Farm Hub',
        totalAmount: finalTotal,
        eta: chosenSlotObj ? chosenSlotObj.label : 'Today, 6-8 PM',
        riderName: 'Mukesh Kumar (Rider #402)',
        riderPhone: '+91 94251 09871',
        steps: [
          { title: 'Order placed (Test Mode)', description: `Selected ${paymentMethod.toUpperCase()}`, timestamp: 'Just now', status: 'done' },
          { title: 'Packed at farm', description: 'Crate prepared with batch tag', timestamp: 'Just now', status: 'done' },
          { title: 'Out for pickup', description: 'Rider assigned to route', timestamp: 'In progress', status: 'active' },
          { title: 'Out for delivery', description: 'Arriving within slot', timestamp: 'Pending', status: 'pending' },
          { title: 'Delivered', description: 'OTP handover complete', timestamp: 'Pending', status: 'pending' }
        ],
        blockchainTrail: {
          originVerified: true,
          qualityCertified: true,
          coldChainMaintained: true,
          deliveryPartnerAssigned: true,
          otpDelivered: false
        }
      };

      setPaymentSuccessData({
        orderNumber: orderNum,
        amount: finalTotal,
        method: paymentMethod.toUpperCase() === 'UPI' ? `UPI (${upiId})` : paymentMethod.toUpperCase(),
        txnRef: `DEMO-${Math.floor(100000 + Math.random() * 900000)}`
      });

      onPlaceOrder(newOrder);
    }, 850);
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => {
                if (checkoutStep > 1) setCheckoutStep(checkoutStep - 1);
                else onNavigate('s-home');
              }}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label={isHindi ? 'पीछे जाएं' : 'Go back'}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-5 h-5" />
              </motion.span>
            </TactileButton>
            <div className="min-w-0">
              <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
                {checkoutStep === 1
                  ? isHindi ? 'मेरा कार्ट' : 'Shopping Cart'
                  : isHindi ? 'चेकआउट' : 'Checkout'}
              </h1>
              <p className="text-xs text-[#F8F6EF]/80 truncate">
                {isHindi ? 'सीधा खेत से घर चेकआउट (टेस्ट मोड)' : 'Direct Farmgate Checkout (Test Mode)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D99B36] shrink-0">
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">{isHindi ? 'टेस्ट एस्क्रो' : 'Test Mode Escrow'}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 pb-6">
        {cart.length === 0 && !paymentSuccessData ? (
          <TactileCard
            interactive={false}
            className="max-w-lg mx-auto bg-[var(--white)] rounded-2xl p-6 sm:p-8 text-center border border-[var(--border)] space-y-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-serif-soil text-xl font-bold text-[var(--text)]">
              {isHindi ? 'आपका कार्ट खाली है' : 'Your cart is empty'}
            </h2>
            <p className="text-sm text-[var(--text3)] leading-relaxed">
              {isHindi
                ? 'सत्यापित किसानों से ताज़ी सब्ज़ियां, फल, अनाज और कृषि सामग्री जोड़ें।'
                : 'Explore fresh vegetables, fruits, grains, and farm goods from verified farmers.'}
            </p>
            <TactileButton
              onClick={() => onNavigate('s-home')}
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 mx-auto cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ShoppingBag className="w-4 h-4 text-[#D99B36]" />
              </motion.span>
              <span>{isHindi ? 'बाज़ार देखें' : 'Browse Marketplace'}</span>
            </TactileButton>
          </TactileCard>
        ) : (
          <div className="space-y-5">
            {/* Step Progress */}
            <div className="bg-[var(--white)] rounded-2xl p-2 sm:p-3.5 border border-[var(--border)] grid grid-cols-4 gap-1 sm:gap-1.5 max-w-2xl">
              {[
                { num: 1, label: isHindi ? 'कार्ट' : 'Cart' },
                { num: 2, label: isHindi ? 'समय' : 'Slot' },
                { num: 3, label: isHindi ? 'भुगतान' : 'Pay' },
                { num: 4, label: isHindi ? 'पुष्टि' : 'Review' }
              ].map((s) => {
                const isDone = checkoutStep > s.num;
                const isCurrent = checkoutStep === s.num;
                const canJump = s.num < checkoutStep;
                return (
                  <TactileButton
                    key={s.num}
                    disabled={!canJump}
                    onClick={() => canJump && setCheckoutStep(s.num)}
                    className={`min-h-[48px] px-1 sm:px-2 rounded-xl flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold min-w-0 ${
                      isCurrent
                        ? 'bg-[#183D2A] text-white'
                        : isDone
                        ? 'bg-[var(--leaf-pale)] text-[var(--leaf2)] cursor-pointer'
                        : 'bg-[var(--cream2)] text-[var(--text3)]'
                    }`}
                  >
                    <motion.span
                      whileTap={ICON_BOUNCE_WHILE_TAP}
                      className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold tabular-nums shrink-0 ${
                        isDone
                          ? 'bg-[#347A45] text-white'
                          : isCurrent
                          ? 'bg-[#D99B36] text-[#183D2A]'
                          : 'bg-[var(--white)] text-[var(--text3)] border border-[var(--border)]'
                      }`}
                    >
                      {isDone ? '✓' : s.num}
                    </motion.span>
                    <span className="truncate">{s.label}</span>
                  </TactileButton>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 7 Cols: Active Step */}
              <div className="lg:col-span-7 space-y-4 min-w-0">
                {checkoutStep === 1 && (
                  <>
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <TactileCard
                          key={item.produce.id}
                          interactive={false}
                          className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] flex items-start gap-3.5"
                        >
                          <div className="w-12 h-12 rounded-xl bg-[var(--leaf-pale)] flex items-center justify-center text-2xl shrink-0">
                            {item.produce.emoji}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold text-[var(--text)] truncate">
                              {item.produce.name}
                            </div>
                            <div className="text-sm text-[var(--text3)] truncate tabular-nums">
                              ₹{item.produce.pricePerKg}/{item.produce.unit} · {item.produce.farmName}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                              <div className="flex items-center gap-1.5">
                                <TactileButton
                                  onClick={() => onUpdateQuantity(item.produce.id, -1)}
                                  aria-label={isHindi ? 'मात्रा घटाएं' : 'Decrease quantity'}
                                  className="min-h-[48px] min-w-[48px] rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center cursor-pointer"
                                >
                                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                                    <Minus className="w-4 h-4" />
                                  </motion.span>
                                </TactileButton>
                                <span className="text-sm font-bold min-w-[32px] text-center tabular-nums">
                                  {item.quantity}
                                </span>
                                <TactileButton
                                  onClick={() => onUpdateQuantity(item.produce.id, 1)}
                                  aria-label={isHindi ? 'मात्रा बढ़ाएं' : 'Increase quantity'}
                                  className="min-h-[48px] min-w-[48px] rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center cursor-pointer"
                                >
                                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                                    <Plus className="w-4 h-4" />
                                  </motion.span>
                                </TactileButton>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="font-serif-soil text-lg font-bold text-[var(--leaf)] tabular-nums">
                                  ₹{item.produce.pricePerKg * item.quantity}
                                </span>
                                <TactileButton
                                  onClick={() => onRemoveItem(item.produce.id)}
                                  aria-label={isHindi ? 'हटाएं' : 'Remove item'}
                                  className="min-h-[48px] min-w-[48px] rounded-xl text-[var(--text3)] hover:text-[var(--coral)] flex items-center justify-center cursor-pointer"
                                >
                                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                                    <Trash2 className="w-4 h-4" />
                                  </motion.span>
                                </TactileButton>
                              </div>
                            </div>
                          </div>
                        </TactileCard>
                      ))}
                    </div>

                    {/* Delivery Address */}
                    <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
                      <h3 className="text-sm font-bold text-[var(--text)]">
                        {isHindi ? 'डिलीवरी पता चुनें' : 'Delivery Address'}
                      </h3>
                      <div className="space-y-2.5">
                        {ADDRESSES.map((addr) => {
                          const selected = selectedAddress === addr.id && !isAddingAddress;
                          return (
                            <TactileButton
                              key={addr.id}
                              onClick={() => {
                                setSelectedAddress(addr.id);
                                setIsAddingAddress(false);
                              }}
                              className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-start gap-3 cursor-pointer ${
                                selected
                                  ? 'bg-[var(--leaf-pale)] border-[#347A45]'
                                  : 'bg-[var(--cream2)] border-[var(--border)]'
                              }`}
                            >
                              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex mt-0.5 shrink-0">
                                <MapPin className="w-4 h-4 text-[var(--leaf)]" />
                              </motion.span>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-bold text-[var(--text)]">
                                  {isHindi ? addr.titleHi : addr.title}
                                </div>
                                <div className="text-sm text-[var(--text3)] mt-0.5 leading-snug">{addr.address}</div>
                              </div>
                            </TactileButton>
                          );
                        })}

                        <TactileButton
                          onClick={() => setIsAddingAddress(!isAddingAddress)}
                          className="w-full min-h-[48px] px-3.5 rounded-xl border border-dashed border-[var(--border)] text-sm font-bold text-[var(--leaf)] text-left cursor-pointer flex items-center gap-2"
                        >
                          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                            <Plus className="w-4 h-4" />
                          </motion.span>
                          <span>{isHindi ? 'नया पता लिखें' : 'Enter Custom Address'}</span>
                        </TactileButton>

                        {isAddingAddress && (
                          <input
                            type="text"
                            value={customAddress}
                            onChange={(e) => setCustomAddress(e.target.value)}
                            placeholder={isHindi ? 'गली, कॉलोनी, शहर, पिनकोड...' : 'Street, landmark, city, pincode...'}
                            className="w-full min-h-[48px] px-3.5 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] outline-none focus:border-[#347A45]"
                          />
                        )}
                      </div>
                    </div>
                  </>
                )}

                {checkoutStep === 2 && (
                  <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-4">
                    <h3 className="font-serif-soil text-lg font-bold text-[var(--text)]">
                      {isHindi ? 'डिलीवरी समय स्लॉट चुनें' : 'Choose Delivery Time Slot'}
                    </h3>
                    <div className="space-y-2.5">
                      {DELIVERY_SLOTS.map((slot) => (
                        <TactileButton
                          key={slot.id}
                          onClick={() => setSelectedSlot(slot.id)}
                          className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer ${
                            selectedSlot === slot.id
                              ? 'bg-[var(--leaf-pale)] border-[#347A45]'
                              : 'bg-[var(--cream2)] border-[var(--border)]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                              <Clock className="w-4 h-4 text-[var(--leaf)]" />
                            </motion.span>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[var(--text)]">
                                {isHindi ? slot.labelHi : slot.label}
                              </div>
                              <div className="text-sm text-[var(--text3)]">
                                {isHindi ? slot.timeHi : slot.time}
                              </div>
                            </div>
                          </div>
                          {selectedSlot === slot.id && (
                            <CheckCircle2 className="w-5 h-5 text-[#347A45] shrink-0" />
                          )}
                        </TactileButton>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      {[
                        { id: 'Leave at door', label: isHindi ? 'दरवाज़े पर रखें' : 'Leave at door' },
                        { id: 'Call on arrival', label: isHindi ? 'पहुंचकर कॉल करें' : 'Call on arrival' }
                      ].map((inst) => (
                        <TactileButton
                          key={inst.id}
                          onClick={() => setDeliveryInstruction(inst.id)}
                          className={`min-h-[48px] px-2 rounded-xl border text-sm font-bold cursor-pointer flex items-center justify-center ${
                            deliveryInstruction === inst.id
                              ? 'bg-[#183D2A] text-white border-[#183D2A]'
                              : 'bg-[var(--cream2)] text-[var(--text2)] border-[var(--border)]'
                          }`}
                        >
                          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                            {inst.label}
                          </motion.span>
                        </TactileButton>
                      ))}
                    </div>
                  </div>
                )}

                {checkoutStep === 3 && (
                  <div className="space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-[var(--amber-pale)] border border-[#D99B36]/40 text-sm font-bold text-[var(--amber-dark)]">
                      {isHindi
                        ? 'टेस्ट मोड — यह केवल डेमो भुगतान है; कोई असली पैसा नहीं कटेगा।'
                        : 'TEST MODE — simulated checkout only; no real payment is charged.'}
                    </div>

                    <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
                      <h3 className="font-serif-soil text-lg font-bold text-[var(--text)]">
                        {isHindi ? 'भुगतान का तरीका' : 'Payment Method'}
                      </h3>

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
                              onClick={() => setPaymentMethod(m.id)}
                              className={`min-h-[48px] px-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer ${
                                paymentMethod === m.id
                                  ? 'bg-[#183D2A] text-white border-[#183D2A]'
                                  : 'bg-[var(--cream2)] text-[var(--text2)] border-[var(--border)]'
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

                      {paymentMethod === 'upi' && (
                        <div className="pt-2 space-y-1.5">
                          <label className="block text-xs font-bold text-[var(--text2)]">UPI ID</label>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                          />
                        </div>
                      )}

                      {paymentMethod === 'card' && (
                        <div className="pt-2 space-y-2.5">
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-mono text-[var(--text)] outline-none focus:border-[#347A45]"
                            placeholder="Card Number"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-mono text-[var(--text)] outline-none focus:border-[#347A45]"
                              placeholder="MM/YY"
                            />
                            <input
                              type="password"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              maxLength={4}
                              className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm font-mono text-[var(--text)] outline-none focus:border-[#347A45]"
                              placeholder="CVV"
                            />
                          </div>
                          <input
                            type="text"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] outline-none focus:border-[#347A45]"
                            placeholder="Name on Card"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {checkoutStep === 4 && (
                  <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
                    <h3 className="font-serif-soil text-lg font-bold text-[var(--text)]">
                      {isHindi ? 'ऑर्डर सारांश जांचें' : 'Review Order Summary'}
                    </h3>
                    <div className="text-sm text-[var(--text2)] space-y-2.5 leading-relaxed">
                      <div>
                        <strong>{isHindi ? 'पता:' : 'Address:'}</strong>{' '}
                        {isAddingAddress && customAddress
                          ? customAddress
                          : selectedAddress === 'home'
                          ? ADDRESSES[0].address
                          : ADDRESSES[1].address}
                      </div>
                      <div>
                        <strong>{isHindi ? 'समय:' : 'Delivery Slot:'}</strong>{' '}
                        {(() => {
                          const s = DELIVERY_SLOTS.find((slot) => slot.id === selectedSlot);
                          return s ? (isHindi ? s.labelHi : s.label) : '';
                        })()}{' '}
                        ({deliveryInstruction})
                      </div>
                      <div>
                        <strong>{isHindi ? 'भुगतान:' : 'Payment Mode:'}</strong> {paymentMethod.toUpperCase()} (Test Mode)
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 5 Cols: Order Total & Proceed CTA */}
              <div className="lg:col-span-5 lg:sticky lg:top-20 bg-[var(--white)] rounded-2xl p-4 sm:p-6 border border-[var(--border)] space-y-4">
                <h3 className="font-serif-soil text-lg font-bold text-[var(--text)]">
                  {isHindi ? 'बिल विवरण' : 'Price Summary'}
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[var(--text2)]">
                    <span>{isHindi ? `उप-योग (${cart.length} आइटम)` : `Subtotal (${cart.length} items)`}</span>
                    <span className="tabular-nums font-semibold">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[var(--leaf)] font-semibold">
                    <span>{isHindi ? 'सीधी किसान छूट (5%)' : 'Direct Farmer Discount (5%)'}</span>
                    <span className="tabular-nums">-₹{discount}</span>
                  </div>
                  <div className="pt-3 border-t border-[var(--border)] flex justify-between items-center">
                    <span className="font-bold text-sm text-[var(--text)]">
                      {isHindi ? 'कुल देय राशि' : 'Total Payable'}
                    </span>
                    <span className="font-serif-soil text-2xl font-bold text-[var(--text)] tabular-nums">
                      ₹{finalTotal}
                    </span>
                  </div>
                </div>

                {checkoutStep < 4 ? (
                  <TactileButton
                    onClick={handleContinueStep}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {checkoutStep === 1
                        ? isHindi ? 'समय चुनें' : 'Continue to Delivery Slot'
                        : checkoutStep === 2
                        ? isHindi ? 'भुगतान चुनें' : 'Continue to Payment'
                        : isHindi ? 'सारांश देखें' : 'Review Order'}
                    </span>
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <ArrowRight className="w-4 h-4 text-[#D99B36]" />
                    </motion.span>
                  </TactileButton>
                ) : (
                  <TactileButton
                    onClick={handleExecutePayment}
                    disabled={isProcessingPayment}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 tabular-nums"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      {isProcessingPayment ? (
                        <Loader2 className="w-4 h-4 text-[#D99B36] animate-spin" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#D99B36]" />
                      )}
                    </motion.span>
                    <span>
                      {isProcessingPayment
                        ? isHindi ? 'ऑर्डर पक्का हो रहा है...' : 'Confirming Order...'
                        : isHindi ? `ऑर्डर करें · ₹${finalTotal}` : `Place Test Order · ₹${finalTotal}`}
                    </span>
                  </TactileButton>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Card OTP Bottom Sheet */}
      <BottomSheetModal
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        maxWidthClass="sm:max-w-sm"
        ariaLabel="Test Bank OTP"
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif-soil text-xl font-bold text-[var(--text)]">
                {isHindi ? 'टेस्ट बैंक OTP' : 'Test Bank OTP'}
              </h3>
              <p className="text-sm text-[var(--text3)] mt-1">
                {isHindi ? `₹${finalTotal} की पुष्टि के लिए 111111 दर्ज करें` : `Enter test OTP 111111 to confirm ₹${finalTotal}`}
              </p>
            </div>
            <TactileButton
              onClick={() => setIsOtpModalOpen(false)}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center text-[var(--text3)] hover:bg-[var(--cream2)] cursor-pointer"
              aria-label="Close OTP dialog"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <X className="w-5 h-5" />
              </motion.span>
            </TactileButton>
          </div>

          <input
            type="text"
            value={otpCode}
            onChange={(e) => {
              setOtpCode(e.target.value);
              setOtpError('');
            }}
            maxLength={6}
            className="w-full min-h-[52px] px-3 bg-[var(--cream2)] rounded-xl text-center text-2xl font-mono font-bold tracking-[0.25em] text-[var(--text)] border border-[var(--border)] outline-none focus:border-[#347A45]"
          />

          {otpError && <p className="text-sm text-[var(--coral)] font-semibold">{otpError}</p>}

          <TactileButton
            onClick={processOrderCompletion}
            disabled={isProcessingPayment}
            className="w-full min-h-[48px] rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              {isProcessingPayment ? (
                <Loader2 className="w-4 h-4 text-[#D99B36] animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#D99B36]" />
              )}
            </motion.span>
            <span>
              {isProcessingPayment
                ? isHindi ? 'प्रोसेस हो रहा है...' : 'Processing...'
                : isHindi ? 'भुगतान पक्का करें' : 'Confirm Test Payment'}
            </span>
          </TactileButton>
        </div>
      </BottomSheetModal>

      {/* Success Bottom Sheet */}
      <BottomSheetModal
        isOpen={Boolean(paymentSuccessData)}
        onClose={() => {
          setPaymentSuccessData(null);
          onNavigate('s-home');
        }}
        maxWidthClass="sm:max-w-sm"
        ariaLabel="Order confirmed"
      >
        {paymentSuccessData && (
          <div className="p-5 sm:p-6 space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-serif-soil text-xl font-bold text-[var(--text)]">
                {isHindi ? 'ऑर्डर पक्का हो गया!' : 'Order Confirmed'}
              </h3>
              <p className="text-sm text-[var(--text2)] mt-1.5 leading-relaxed">
                {isHindi
                  ? `ऑर्डर ${paymentSuccessData.orderNumber} (₹${paymentSuccessData.amount}) टेस्ट मोड में दर्ज हो गया है।`
                  : `Order ${paymentSuccessData.orderNumber} (₹${paymentSuccessData.amount}) recorded in test mode.`}
              </p>
            </div>
            <div className="space-y-2.5 pt-1">
              <TactileButton
                onClick={() => {
                  setPaymentSuccessData(null);
                  onNavigate('s-track');
                }}
                className="w-full min-h-[48px] rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isHindi ? 'ऑर्डर और पिन देखें' : 'Track Order & View PIN'}</span>
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ArrowRight className="w-4 h-4 text-[#D99B36]" />
                </motion.span>
              </TactileButton>
              <TactileButton
                onClick={() => {
                  setPaymentSuccessData(null);
                  onNavigate('s-home');
                }}
                className="w-full min-h-[48px] rounded-xl border border-[var(--border)] bg-[var(--cream2)] text-sm font-bold text-[var(--text)] cursor-pointer flex items-center justify-center gap-2"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ShoppingBag className="w-4 h-4 text-[var(--leaf)]" />
                </motion.span>
                <span>{isHindi ? 'बाज़ार पर वापस जाएं' : 'Back to Marketplace'}</span>
              </TactileButton>
            </div>
          </div>
        )}
      </BottomSheetModal>
    </div>
  );
};
