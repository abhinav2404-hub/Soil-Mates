import React from 'react';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { LogOut, X } from 'lucide-react';
import { SoilMatesLogo } from './SoilMatesLogo';
import { SupportedLanguage } from '../types';

/**
 * Shared 180ms 3D tactile press config.
 * Note: framer-motion executes onClick immediately without delaying for whileTap.
 */
export const TACTILE_TAP_TRANSITION = {
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1] as const
};

export const TACTILE_WHILE_TAP = {
  scale: 0.96,
  y: 1.5,
  rotateX: 5
};

export const ICON_BOUNCE_WHILE_TAP = {
  scale: [1, 1.24, 0.94, 1],
  y: [0, -2.5, 0],
  transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }
};

interface TactileButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
}

export const TactileButton: React.FC<TactileButtonProps> = ({
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}) => {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : TACTILE_WHILE_TAP}
      transition={TACTILE_TAP_TRANSITION}
      style={{ transformPerspective: 650 }}
      className={`touch-manipulation select-none ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
};

interface TactileCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  interactive?: boolean;
}

export const TactileCard: React.FC<TactileCardProps> = ({
  children,
  className = '',
  interactive = true,
  ...rest
}) => {
  return (
    <motion.div
      whileTap={interactive ? { scale: 0.975, y: 1.5, rotateX: 3 } : undefined}
      transition={TACTILE_TAP_TRANSITION}
      style={{ transformPerspective: 750 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

interface BottomSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  ariaLabel?: string;
}

/**
 * Mobile-first bottom sheet (slides cleanly from bottom on 360px-430px phones,
 * centered dialog on larger screens) with AnimatePresence.
 */
export const BottomSheetModal: React.FC<BottomSheetModalProps> = ({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'sm:max-w-lg',
  ariaLabel = 'Modal dialog'
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
          style={{
            paddingLeft: 'env(safe-area-inset-left, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)'
          }}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${maxWidthClass} max-h-[88dvh] overflow-y-auto scroll-pb-8 bg-[var(--card-bg)] text-[var(--text)] rounded-t-3xl sm:rounded-3xl border border-[var(--border)] shadow-2xl safe-pb`}
          >
            {/* Mobile grab indicator */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <span className="w-10 h-1 rounded-full bg-[var(--border)]" />
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface AppLoadingScreenProps {
  isVisible: boolean;
  message?: string;
}

export const AppLoadingScreen: React.FC<AppLoadingScreenProps> = ({
  isVisible,
  message = 'Preparing Soil Mates...'
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-[#F8F6EF] dark:bg-[#0B140F] flex flex-col items-center justify-center px-6 text-center"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4"
          >
            <SoilMatesLogo size="hero" />
          </motion.div>
          <h2 className="font-serif-soil text-2xl font-bold text-[#183D2A] dark:text-[#F4F1E8]">
            Soil Mates
          </h2>
          <p className="text-sm text-[var(--text3)] mt-1.5 font-medium">{message}</p>
          <div className="w-40 h-1.5 rounded-full bg-[#E2DDD0] dark:bg-[#24382B] overflow-hidden mt-5">
            <motion.div
              initial={{ scaleX: 0.2 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              style={{ transformOrigin: 'left' }}
              className="w-full h-full rounded-full bg-gradient-to-r from-[#347A45] to-[#D99B36]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface SignOutConfirmModalProps {
  isOpen: boolean;
  currentLanguage: SupportedLanguage;
  onCancel: () => void;
  onConfirm: () => void;
}

export const SignOutConfirmModal: React.FC<SignOutConfirmModalProps> = ({
  isOpen,
  currentLanguage,
  onCancel,
  onConfirm
}) => {
  const isHindi = currentLanguage === 'Hindi';

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onCancel}
      maxWidthClass="sm:max-w-sm"
      ariaLabel="Confirm sign out"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FDECEA] dark:bg-[#311917] text-[#C0392B] dark:text-[#F07167] flex items-center justify-center shrink-0">
            <LogOut className="w-6 h-6" />
          </div>
          <TactileButton
            onClick={onCancel}
            className="min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center text-[var(--text3)] hover:bg-[var(--cream2)] cursor-pointer"
            aria-label="Close"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        <h3 className="font-serif-soil text-xl font-bold text-[var(--text)] mt-3">
          {isHindi ? 'क्या आप साइन आउट करना चाहते हैं?' : 'Sign out of Soil Mates?'}
        </h3>
        <p className="text-sm text-[var(--text2)] mt-1.5 leading-relaxed">
          {isHindi
            ? 'आप किसी भी समय अपने खाते से दोबारा लॉग इन कर सकते हैं।'
            : 'You will return to the login screen. Your saved cart and preferences stay safe.'}
        </p>

        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <TactileButton
            onClick={onCancel}
            className="min-h-[48px] rounded-xl border border-[var(--border)] bg-[var(--cream2)] text-[var(--text)] text-sm font-bold flex items-center justify-center cursor-pointer"
          >
            {isHindi ? 'रद्द करें' : 'Stay Signed In'}
          </TactileButton>
          <TactileButton
            onClick={onConfirm}
            className="min-h-[48px] rounded-xl bg-[#C0392B] hover:bg-[#a93226] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <LogOut className="w-4 h-4" />
            </motion.span>
            <span>{isHindi ? 'साइन आउट' : 'Sign Out'}</span>
          </TactileButton>
        </div>
      </div>
    </BottomSheetModal>
  );
};
