import React from 'react';
import { motion } from 'framer-motion';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/agriData';
import { X, Globe, Check } from 'lucide-react';
import {
  BottomSheetModal,
  TactileButton,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface LanguageModalProps {
  isOpen: boolean;
  currentLanguage: SupportedLanguage;
  onClose: () => void;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  currentLanguage,
  onClose,
  onSelectLanguage
}) => {
  const isHindi = currentLanguage === 'Hindi';

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="sm:max-w-md"
      ariaLabel="Choose language"
    >
      <div className="p-4 sm:p-5 bg-[var(--cream)] space-y-4 overflow-x-hidden">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#183D2A] text-[#D99B36] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)] truncate">
                {isHindi ? 'भाषा चुनें / Language' : 'Choose Language / भाषा चुनें'}
              </h3>
              <p className="text-xs text-[var(--text3)] truncate">
                {isHindi ? 'हिन्दी व अंग्रेजी प्रमुख · 23 भाषाएं' : 'Hindi & English priority · 23 languages'}
              </p>
            </div>
          </div>
          <TactileButton
            onClick={onClose}
            aria-label="Close language picker"
            className="min-w-[48px] min-h-[48px] rounded-full bg-[var(--cream2)] hover:bg-[var(--border)] text-[var(--text)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        <div className="max-h-80 overflow-y-auto no-scrollbar grid grid-cols-2 gap-2.5 pr-0.5">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = currentLanguage === lang.code;
            const isTop = lang.code === 'Hindi' || lang.code === 'English';
            return (
              <TactileButton
                key={lang.code}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                className={`min-h-[54px] p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'border-[#347A45] bg-[var(--leaf-pale)] text-[var(--leaf2)] font-bold ring-1 ring-[#347A45]'
                    : isTop
                    ? 'border-[#D99B36]/50 bg-[var(--white)] text-[var(--text)] hover:bg-[var(--leaf-pale)]/50'
                    : 'border-[var(--border)] bg-[var(--white)] text-[var(--text)] hover:bg-[var(--leaf-pale)]/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate flex items-center gap-1">
                    <span className="truncate">{lang.name}</span>
                    {isTop && (
                      <span className="text-xs text-[#D99B36] font-extrabold shrink-0">★</span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text3)] font-medium mt-0.5 truncate">
                    {lang.native}
                  </div>
                </div>
                {isSelected && (
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <Check className="w-4 h-4 text-[#347A45]" />
                  </motion.span>
                )}
              </TactileButton>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text3)] text-center pt-1 leading-relaxed">
          {isHindi
            ? 'हिन्दी और अंग्रेजी के लिए सभी मुख्य स्क्रीन और आवाज़ तुरंत बदल जाते हैं।'
            : 'Speech synthesis and primary screens adapt immediately for Hindi and English.'}
        </p>
      </div>
    </BottomSheetModal>
  );
};
