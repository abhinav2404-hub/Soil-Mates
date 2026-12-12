import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage, ScreenId, SupportedLanguage } from '../types';
import { MessageCircle, X, Send, Sprout, ArrowRight } from 'lucide-react';
import {
  TactileButton,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface ChatBotPanelProps {
  isOpen: boolean;
  currentLanguage?: SupportedLanguage;
  onToggle: () => void;
  onClose: () => void;
  onNavigate: (screen: ScreenId) => void;
  farmerName?: string;
}

export const ChatBotPanel: React.FC<ChatBotPanelProps> = ({
  isOpen,
  currentLanguage = 'English',
  onToggle,
  onClose,
  onNavigate,
  farmerName
}) => {
  const isHindi = currentLanguage === 'Hindi';

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-1',
      sender: 'bot',
      text: isHindi
        ? 'नमस्ते! मैं आपका Soil Mate सहायक हूँ। फसल रोग, मंडी भाव या ऑर्डर ट्रैकिंग के बारे में पूछें।'
        : 'Namaste! I am your Soil Mate Quick Assistant. Ask about crop disease, mandi prices, or tracking your orders.',
      time: isHindi ? 'अभी' : 'Just now'
    },
    {
      id: 'msg-2',
      sender: 'bot',
      text: isHindi
        ? 'उदाहरण: "टमाटर मंडी भाव", "पत्ती धब्बा इलाज", "ऑर्डर स्टेटस", या "भाषा बदलें"।': 'Try asking: "tomato price today", "how to cure leaf spots", "vendor orders", or "switch to Hindi".',
      time: isHindi ? 'अभी' : 'Just now'
    }
  ]);
  const [inputVal, setInputVal] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (farmerName) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: 'bot',
          text: isHindi
            ? `${farmerName} के साथ पूछताछ शुरू हुई। उपज गुणवत्ता, पैकिंग या थोक डिलीवरी के बारे में पूछें।`
            : `Inquiry started for ${farmerName}. Ask about harvest quality, packaging, or bulk dispatch options.`,
          time: isHindi ? 'अभी' : 'Just now'
        }
      ]);
    }
  }, [farmerName, isHindi]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const quickPrompts = isHindi
    ? ['टमाटर मंडी भाव', 'पत्ती धब्बा इलाज', 'विक्रेता थोक भाव', 'ऑर्डर स्टेटस']
    : ['Tomato Mandi Price', 'Diagnose Leaf Spot', 'Vendor Bulk Rates', 'Hindi Support'];

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputVal).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      time: isHindi ? 'अभी' : 'Now'
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');

    setTimeout(() => {
      const lower = text.toLowerCase();
      let botReply = isHindi
        ? 'मुझसे फसल जांच, मंडी भाव, ऑर्डर ट्रैकिंग, भुगतान या प्रोफ़ाइल सेटिंग्स के बारे में पूछें।'
        : 'Ask me about crop diagnosis, mandi rates, tracking orders, payments, or profile settings.';
      let actionScreen: ScreenId | undefined = undefined;
      let actionLabel: string | undefined = undefined;

      if (
        lower.includes('price') ||
        lower.includes('mandi') ||
        lower.includes('rate') ||
        lower.includes('tomato') ||
        lower.includes('भाव') ||
        lower.includes('मंडी') ||
        lower.includes('टमाटर')
      ) {
        botReply = isHindi
          ? 'भोपाल मंडी में टमाटर का संदर्भ भाव ₹32–₹40/किलो है। सभी मंडियों की तुलना करने के लिए मंडी भाव खोलें।'
          : 'Reference Bhopal tomato mandi rate is ₹32–₹40/kg. Open Mandi Price Intelligence to compare markets.';
        actionScreen = 's-market';
        actionLabel = isHindi ? 'मंडी भाव बोर्ड खोलें' : 'Open Mandi Price Board';
      } else if (
        lower.includes('photo') ||
        lower.includes('camera') ||
        lower.includes('disease') ||
        lower.includes('leaf') ||
        lower.includes('spot') ||
        lower.includes('blight') ||
        lower.includes('symptom') ||
        lower.includes('पत्ती') ||
        lower.includes('धब्बा') ||
        lower.includes('रोग') ||
        lower.includes('इलाज')
      ) {
        botReply = isHindi
          ? 'रोग की पहचान और सही जैविक/रासायनिक दवा की मात्रा जानने के लिए AI फसल डॉक्टर में पत्ती की फोटो अपलोड करें।'
          : 'Open AI Crop Doctor to upload or capture a clear daylight leaf photo for disease detection and dosage advice.';
        actionScreen = 's-ai';
        actionLabel = isHindi ? 'AI फसल डॉक्टर खोलें' : 'Launch AI Crop Doctor';
      } else if (
        lower.includes('vendor') ||
        lower.includes('bulk') ||
        lower.includes('procure') ||
        lower.includes('विक्रेता') ||
        lower.includes('थोक')
      ) {
        botReply = isHindi
          ? 'विक्रेता हब आपको सीधे सत्यापित किसानों से थोक खरीद के लिए जोड़ता है।'
          : 'Vendor Hub connects you with verified farmer harvest batches for wholesale procurement.';
        actionScreen = 's-vendor';
        actionLabel = isHindi ? 'विक्रेता हब पर जाएं' : 'Go to Vendor Hub';
      } else if (lower.includes('hindi') || lower.includes('भाषा') || lower.includes('language')) {
        botReply = isHindi
          ? 'प्रोफ़ाइल और सेटिंग्स खोलकर कभी भी हिन्दी, अंग्रेजी या 20+ भारतीय भाषाओं में बदलें।'
          : 'Open Profile & Settings to switch between Hindi, English, and 20+ Indian languages anytime.';
        actionScreen = 's-profile';
        actionLabel = isHindi ? 'प्रोफ़ाइल सेटिंग्स खोलें' : 'Open Profile Settings';
      } else if (
        lower.includes('order') ||
        lower.includes('track') ||
        lower.includes('delivery') ||
        lower.includes('ऑर्डर') ||
        lower.includes('डिलीवरी')
      ) {
        botReply = isHindi
          ? 'मेरे ऑर्डर में जाकर डिलीवरी स्टेटस, कूरियर विवरण और लाइव रूट ट्रैकिंग देखें।'
          : 'Open My Orders to view status timelines, courier dispatch details, and route tracking.';
        actionScreen = 's-orders';
        actionLabel = isHindi ? 'मेरे ऑर्डर देखें' : 'View My Orders';
      } else if (lower.includes('bill') || lower.includes('amount') || lower.includes('payment') || lower.includes('cost')) {
        botReply = isHindi
          ? 'बिल और भुगतान विवरण के लिए अपना कार्ट या मेरे ऑर्डर देखें।'
          : 'Check your Cart or My Orders for itemized billing and payment methods.';
        actionScreen = 's-orders';
        actionLabel = isHindi ? 'ऑर्डर बिल देखें' : 'Check Order Bills';
      } else if (lower.includes('setting') || lower.includes('logout') || lower.includes('profile')) {
        botReply = isHindi
          ? 'थीम, भाषा या साइन आउट के लिए प्रोफ़ाइल व सेटिंग्स खोलें।'
          : 'Open Profile & Settings to adjust theme, language, or sign out securely.';
        actionScreen = 's-profile';
        actionLabel = isHindi ? 'प्रोफ़ाइल सेटिंग्स' : 'Go to Profile Settings';
      } else if (lower.includes('help') || lower.includes('support') || lower.includes('call')) {
        botReply = isHindi
          ? 'किसान हेल्पलाइन: 1800-111-SOIL। आप "अधिक" मेनू से सहायता भी खोल सकते हैं।'
          : 'Kisan Helpline reference: 1800-111-SOIL. You can also view FAQs from Support inside More.';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: botReply,
          time: isHindi ? 'अभी' : 'Now',
          actionScreen,
          actionLabel
        }
      ]);
    }, 220);
  };

  return (
    <>
      {/* Floating Action Button positioned safely above the bottom navigation bar on all screens */}
      <motion.button
        type="button"
        whileTap={TACTILE_WHILE_TAP}
        transition={TACTILE_TAP_TRANSITION}
        style={{
          transformPerspective: 650,
          bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
          right: 'max(0.875rem, env(safe-area-inset-right, 0px))'
        }}
        onClick={onToggle}
        className="fixed w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#183D2A] hover:bg-[#23543B] text-white border-2 border-[#D99B36]/60 flex items-center justify-center shadow-xl z-20 cursor-pointer"
        title={isHindi ? 'Soil Mate सहायक खोलें' : 'Open Soil Mate Quick Assistant'}
        aria-label={isHindi ? 'सहायक चैट खोलें' : 'Toggle quick assistant chat'}
      >
        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
          <MessageCircle className="w-5 h-5 text-[#D99B36]" />
        </motion.span>
      </motion.button>

      {/* Slide-Up Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
              right: 'max(0.75rem, env(safe-area-inset-right, 0px))'
            }}
            className="fixed left-3 sm:left-auto sm:w-96 h-[460px] max-h-[calc(100dvh-152px)] bg-[var(--cream)] border border-[var(--border)] rounded-2xl shadow-2xl z-40 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-3.5 bg-[#183D2A] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#347A45] flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <strong className="font-serif-soil text-sm font-bold text-white block leading-tight truncate">
                    {isHindi ? 'सॉइल मेट सहायक' : 'Soil Mate Helper'}
                  </strong>
                  <span className="block text-xs text-[#D99B36] font-medium truncate">
                    {isHindi ? 'फसल, मंडी और ऑर्डर गाइड' : 'Quick Agronomy & Mandi Guide'}
                  </span>
                </div>
              </div>

              <TactileButton
                onClick={onClose}
                aria-label="Close chat assistant"
                className="min-w-[48px] min-h-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <X className="w-5 h-5" />
                </motion.span>
              </TactileButton>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-2.5 bg-[var(--cream)]">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[88%] rounded-2xl p-3 text-sm leading-relaxed shadow-xs ${
                    m.sender === 'user'
                      ? 'ml-auto bg-[#347A45] text-white'
                      : 'bg-[var(--white)] text-[var(--text)] border border-[var(--border)]'
                  }`}
                >
                  <div>{m.text}</div>
                  {m.actionScreen && m.actionLabel && (
                    <TactileButton
                      onClick={() => {
                        onNavigate(m.actionScreen!);
                        onClose();
                      }}
                      className="mt-2.5 w-full min-h-[48px] py-2 px-3 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf2)] text-sm font-bold border border-[#347A45]/25 hover:bg-[#347A45] hover:text-white transition-colors cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{m.actionLabel}</span>
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </motion.span>
                    </TactileButton>
                  )}
                  <div
                    className={`text-xs mt-1 text-right ${
                      m.sender === 'user' ? 'text-white/75' : 'text-[var(--text3)]'
                    }`}
                  >
                    {m.time}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts (>= 48px touch height) */}
            <div className="px-3 py-2 bg-[var(--cream2)] border-t border-[var(--border)] flex gap-2 overflow-x-auto no-scrollbar">
              {quickPrompts.map((p, idx) => (
                <TactileButton
                  key={idx}
                  onClick={() => handleSendMessage(p)}
                  className="min-h-[48px] px-3.5 py-1.5 rounded-xl bg-[var(--white)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] whitespace-nowrap hover:bg-[var(--leaf-pale)] cursor-pointer shrink-0 flex items-center"
                >
                  {p}
                </TactileButton>
              ))}
            </div>

            {/* Input Box */}
            <div className="p-2.5 bg-[var(--white)] border-t border-[var(--border)] flex gap-2 items-center">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                placeholder={isHindi ? 'फसल, रोग या मंडी के बारे में पूछें...' : 'Ask about crops, disease, mandi...'}
                className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2 bg-[var(--cream)] border border-[var(--border)] rounded-xl text-sm font-medium text-[var(--text)] placeholder-[var(--text3)] outline-none focus:border-[#347A45]"
              />
              <TactileButton
                onClick={() => handleSendMessage()}
                aria-label="Send chat message"
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#183D2A] hover:bg-[#23543B] flex items-center justify-center text-white shadow-xs cursor-pointer shrink-0"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Send className="w-5 h-5 text-[#D99B36]" />
                </motion.span>
              </TactileButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
