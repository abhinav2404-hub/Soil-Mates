import React from 'react';
import { motion } from 'framer-motion';
import { SupportedLanguage } from '../types';
import { X, Phone, MessageSquare, HelpCircle, MessageCircle } from 'lucide-react';
import {
  BottomSheetModal,
  TactileButton,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface SupportModalProps {
  isOpen: boolean;
  currentLanguage?: SupportedLanguage;
  onClose: () => void;
  onOpenChat: () => void;
  onShowToast: (msg: string) => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  currentLanguage = 'English',
  onClose,
  onOpenChat,
  onShowToast
}) => {
  const isHindi = currentLanguage === 'Hindi';

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="sm:max-w-md"
      ariaLabel="Help and farmer support"
    >
      <div className="p-4 sm:p-5 bg-[var(--cream)] space-y-3.5 overflow-x-hidden">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#183D2A] text-[#D99B36] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)] truncate">
                {isHindi ? 'सहायता और किसान सपोर्ट' : 'Help & Farmer Support'}
              </h3>
              <p className="text-xs text-[var(--text3)] truncate">
                {isHindi ? 'हेल्पलाइन, फसल सलाह व सवाल' : 'Helpline, crop guidance & FAQs'}
              </p>
            </div>
          </div>
          <TactileButton
            onClick={onClose}
            aria-label="Close support modal"
            className="min-w-[48px] min-h-[48px] rounded-full bg-[var(--cream2)] hover:bg-[var(--border)] text-[var(--text)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        <TactileButton
          onClick={() =>
            onShowToast(
              isHindi ? 'टोल-फ्री हेल्पलाइन: 1800-111-7645 (SOIL)' : 'Toll-free helpline reference: 1800-111-7645 (SOIL)'
            )
          }
          className="w-full text-left bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 cursor-pointer hover:border-[#347A45] transition-colors shadow-xs"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <Phone className="w-4 h-4 text-[#347A45]" />
            </motion.span>
            <span>{isHindi ? 'किसान व विक्रेता हेल्पलाइन' : 'Kisan & Vendor Helpline'}</span>
          </div>
          <p className="text-sm text-[var(--text3)] mt-1 leading-relaxed">
            <strong>1800-111-SOIL</strong> —{' '}
            {isHindi
              ? 'खेती की सलाह, लिस्टिंग और डिलीवरी सहायता।'
              : 'Support for agronomy advice, listings, and dispatch inquiries.'}
          </p>
        </TactileButton>

        <TactileButton
          onClick={() =>
            onShowToast(isHindi ? 'व्हाट्सएप डेस्क: +91 94251 00000' : 'WhatsApp desk reference: +91 94251 00000')
          }
          className="w-full text-left bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 cursor-pointer hover:border-[#347A45] transition-colors shadow-xs"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <MessageSquare className="w-4 h-4 text-[#347A45]" />
            </motion.span>
            <span>{isHindi ? 'व्हाट्सएप फसल हेल्पडेस्क' : 'WhatsApp Crop Helpdesk'}</span>
          </div>
          <p className="text-sm text-[var(--text3)] mt-1 leading-relaxed">
            {isHindi
              ? 'स्थानीय कृषि सहायता के साथ पत्ती की फोटो या बैच ID साझा करें।'
              : 'Share leaf photos or batch IDs with local extension desk support.'}
          </p>
        </TactileButton>

        <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)] mb-2">
            <HelpCircle className="w-4 h-4 text-[#D99B36]" />
            <span>{isHindi ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently Asked Questions'}</span>
          </div>
          <div className="text-sm text-[var(--text2)] space-y-2 leading-relaxed">
            <div>
              • <strong>{isHindi ? 'भुगतान कैसे मिलता है?' : 'How do payouts work?'}</strong>{' '}
              {isHindi ? 'पिकअप सत्यापन के बाद UPI से भुगतान।' : 'Settled via UPI after pickup verification.'}
            </div>
            <div>
              • <strong>{isHindi ? 'क्या फसल डॉक्टर मुफ्त है?' : 'Is AI Crop Doctor free?'}</strong>{' '}
              {isHindi ? 'सभी किसानों के लिए पूरी तरह मुफ्त।' : 'Included free for all registered farmers.'}
            </div>
            <div>
              • <strong>{isHindi ? 'भाषा कैसे बदलें?' : 'How do I switch to Hindi?'}</strong>{' '}
              {isHindi ? '"More" या प्रोफ़ाइल में भाषा चुनें।' : 'Tap Language in the More menu or Profile.'}
            </div>
          </div>
        </div>

        <TactileButton
          onClick={() => {
            onClose();
            onOpenChat();
          }}
          className="w-full min-h-[48px] py-3 rounded-xl text-sm font-bold bg-[#183D2A] hover:bg-[#23543B] text-white shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
            <MessageCircle className="w-4 h-4 text-[#D99B36]" />
          </motion.span>
          <span>{isHindi ? 'सॉइल मेट सहायक खोलें' : 'Open Soil Mate Helper'}</span>
        </TactileButton>
      </div>
    </BottomSheetModal>
  );
};
