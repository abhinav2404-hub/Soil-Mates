import React, { useState, useEffect, useRef } from 'react';
import { SupportedLanguage } from '../types';
import { Mic, MicOff, X, Volume2, Sparkles, Send } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BottomSheetModal,
  TactileButton,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface VoiceQueryModalProps {
  isOpen: boolean;
  context: string;
  currentLanguage: SupportedLanguage;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  onSelectOption?: (option: string) => void;
}

export const VoiceQueryModal: React.FC<VoiceQueryModalProps> = ({
  isOpen,
  context,
  currentLanguage,
  onClose,
  onShowToast,
  onSelectOption
}) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [manualQuery, setManualQuery] = useState<string>('');
  const [responseMsg, setResponseMsg] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const prefersReducedMotion = useReducedMotion();

  const isHindi = currentLanguage === 'Hindi';

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = isHindi ? 'hi-IN' : 'en-IN';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }
  };

  const stopRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const startRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setIsListening(false);
      return;
    }

    try {
      stopRecognition();
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = isHindi ? 'hi-IN' : 'en-IN';

      recognition.onresult = (event: any) => {
        const speechResult = event.results[0][0].transcript;
        setTranscript(speechResult);
        setManualQuery(speechResult);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        const errCode = event?.error;
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          setMicError(
            isHindi
              ? 'माइक की अनुमति नहीं मिली। आप नीचे टाइप कर सकते हैं या शॉर्टकट चुन सकते हैं।'
              : 'Microphone permission denied. Type your question below or tap a quick option.'
          );
        } else if (errCode === 'no-speech') {
          setMicError(
            isHindi
              ? 'कोई आवाज़ सुनाई नहीं दी। माइक फिर दबाएं या नीचे लिखें।'
              : 'No speech detected. Tap the mic to retry or type below.'
          );
        } else {
          setMicError(
            isHindi
              ? 'वॉइस सेवा अभी उपलब्ध नहीं है। नीचे टाइप करके पूछें।'
              : 'Voice capture is unavailable right now. Please type below.'
          );
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setSpeechSupported(true);
      setMicError(null);
      setIsListening(true);
    } catch {
      setSpeechSupported(false);
      setIsListening(false);
      setMicError(
        isHindi
          ? 'इस ब्राउज़र में माइक समर्थन उपलब्ध नहीं है। नीचे लिखकर पूछें।'
          : 'Speech recognition is unavailable in this browser. Type below instead.'
      );
    }
  };

  useEffect(() => {
    if (!isOpen) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      stopRecognition();
      return;
    }

    setResponseMsg(null);
    setMicError(null);
    setManualQuery('');

    let introPrompt = '';
    if (context === 'login') {
      introPrompt = isHindi
        ? 'नमस्ते! बोलें या चुनें: "किसान" या "खरीदार"।'
        : 'Welcome! Speak or tap "Farmer" or "Buyer" to continue.';
    } else if (context === 'vendor') {
      introPrompt = isHindi
        ? 'थोक मंडी भाव या बल्क ऑर्डर के बारे में पूछें।'
        : 'Ask about mandi wholesale rates or bulk farmer lots.';
    } else {
      introPrompt = isHindi
        ? 'बोलिए, आपकी फसल, मंडी भाव या ऑर्डर में क्या मदद चाहिए?'
        : 'Speak or type your question about crops, mandi prices, or orders.';
    }
    setTranscript(introPrompt);
    speakText(introPrompt);
    startRecognition();

    return () => {
      stopRecognition();
    };
  }, [isOpen, context, currentLanguage]);

  const handleClose = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    stopRecognition();
    onClose();
  };

  const handleResolveQuery = (customText?: string) => {
    stopRecognition();
    const input = (customText ?? manualQuery) || transcript;
    const lower = input.toLowerCase();
    let reply = '';

    if (context === 'login') {
      if (lower.includes('kisan') || lower.includes('farmer') || lower.includes('किसान')) {
        reply = isHindi
          ? 'किसान पोर्टल चुना गया! आगे बढ़ रहे हैं।'
          : 'Farmer portal selected! Switching to Farmer account.';
        onSelectOption?.('farmer');
      } else if (
        lower.includes('buyer') ||
        lower.includes('consumer') ||
        lower.includes('खरीदार')
      ) {
        reply = isHindi
          ? 'खरीदार बाज़ार चुना गया! आगे बढ़ रहे हैं।'
          : 'Consumer marketplace selected! Switching to Buyer account.';
        onSelectOption?.('consumer');
      } else {
        reply = isHindi
          ? 'कृपया "मैं किसान हूँ" या "मैं खरीदार हूँ" चुनें।'
          : 'Please say or tap "I am Farmer" or "I am Buyer".';
      }
    } else if (
      lower.includes('price') ||
      lower.includes('mandi') ||
      lower.includes('rate') ||
      lower.includes('भाव') ||
      lower.includes('मंडी')
    ) {
      reply = isHindi
        ? 'करोंद मंडी (भोपाल) में आज टमाटर ₹32–₹40/किलो और शरबती गेहूं ₹42/किलो पर है।'
        : 'Bhopal Karond Mandi reference rates today: Tomato ₹32–₹40/kg and Sharbati Wheat ₹42/kg.';
    } else if (context === 'vendor') {
      reply = isHindi
        ? 'आज थोक टमाटर ₹34/किलो है और विदिशा से 220 किग्रा ग्रेड-A बैच तैयार है।'
        : 'Tomato wholesale reference is ₹34/kg today with Grade-A batches available from Vidisha.';
    } else {
      reply = isHindi
        ? 'पत्ती पर धब्बों (अर्ली ब्लाइट) के लिए मैन्कोज़ेब 2 ग्राम प्रति लीटर या नीम तेल का छिड़काव करें।'
        : 'For fungal leaf spots (Early Blight), apply Mancozeb 2g/L or organic Neem oil spray in the evening.';
    }

    setResponseMsg(reply);
    speakText(reply);
    onShowToast(isHindi ? 'आवाज़ सहायता उत्तर तैयार है' : 'Voice reply ready');
  };

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="sm:max-w-md"
      ariaLabel="Voice Assistant"
    >
      <div className="p-4 sm:p-5 bg-[var(--cream)] space-y-4 overflow-x-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#183D2A] text-[#D99B36] flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)] truncate">
                {isHindi ? 'आवाज़ सहायक' : 'Voice Assistant'}
              </h3>
              <p className="text-xs text-[var(--text3)] truncate">
                {currentLanguage} & English
              </p>
            </div>
          </div>
          <TactileButton
            onClick={handleClose}
            aria-label="Close voice assistant"
            className="min-w-[48px] min-h-[48px] rounded-full bg-[var(--cream2)] hover:bg-[var(--border)] text-[var(--text)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        {/* Listening Panel */}
        <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <TactileButton
              onClick={() => (isListening ? stopRecognition() : startRecognition())}
              className={`w-16 h-16 rounded-full flex items-center justify-center shadow-md cursor-pointer ${
                isListening ? 'bg-[#D99B36] text-[#183D2A]' : 'bg-[#183D2A] text-white'
              }`}
              aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                {isListening ? <Mic className="w-7 h-7" /> : <MicOff className="w-7 h-7" />}
              </motion.span>
            </TactileButton>
          </div>

          {/* Active Microphone Waveform */}
          <div className="flex items-center justify-center gap-1.5 h-6 py-1" aria-hidden="true">
            {[0.4, 0.8, 1.2, 0.6, 1.0, 0.5, 0.9, 0.7].map((factor, idx) => (
              <motion.span
                key={idx}
                animate={
                  isListening && !prefersReducedMotion
                    ? { scaleY: [0.35, factor * 1.3, 0.35] }
                    : { scaleY: isListening ? factor : 0.35 }
                }
                transition={
                  isListening && !prefersReducedMotion
                    ? {
                        repeat: Infinity,
                        duration: 0.75,
                        delay: idx * 0.08,
                        ease: 'easeInOut'
                      }
                    : { duration: 0.15 }
                }
                className="w-1.5 h-5 bg-[#347A45] rounded-full origin-center"
              />
            ))}
          </div>

          <div className="text-sm font-bold text-[var(--text)]">
            {isListening
              ? isHindi
                ? 'माइक सुन रहा है... बोलिए'
                : 'Listening to your voice...'
              : micError
              ? micError
              : speechSupported
              ? isHindi
                ? 'बोलने के लिए माइक दबाएं या नीचे लिखें'
                : 'Tap mic to speak or type below'
              : isHindi
              ? 'इस ब्राउज़र में माइक उपलब्ध नहीं — नीचे टाइप या टैप करें'
              : 'Mic unavailable — type or tap an option below'}
          </div>

          <div className="text-sm font-medium text-[var(--text2)] bg-[var(--cream)] rounded-xl p-3 border border-[var(--border)] leading-relaxed">
            "{transcript}"
          </div>
        </div>

        {/* Manual Input Fallback */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualQuery.trim()) {
              setTranscript(manualQuery.trim());
              handleResolveQuery(manualQuery.trim());
            }
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={manualQuery}
            onChange={(e) => setManualQuery(e.target.value)}
            placeholder={isHindi ? 'यहाँ लिखकर भी पूछ सकते हैं...' : 'Or type in Hindi / English...'}
            className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-xl bg-[var(--white)] border border-[var(--border)] text-sm text-[var(--text)] placeholder-[var(--text3)] outline-none focus:border-[#347A45]"
          />
          <TactileButton
            type="submit"
            className="min-w-[48px] min-h-[48px] px-3 rounded-xl bg-[#347A45] hover:bg-[#2a6539] text-white flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Send query"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <Send className="w-4 h-4" />
            </motion.span>
          </TactileButton>
        </form>

        {/* Quick Voice Tap Options */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--text3)] uppercase tracking-wider">
            {isHindi ? 'या सीधे चुनें:' : 'Quick voice shortcuts:'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {context === 'login' ? (
              <>
                <TactileButton
                  onClick={() => handleResolveQuery('Farmer login')}
                  className="min-h-[48px] px-3 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf2)] border border-[#347A45]/25 text-sm font-bold flex items-center justify-center cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? '"मैं किसान हूँ"' : '"I am Farmer"'}
                  </motion.span>
                </TactileButton>
                <TactileButton
                  onClick={() => handleResolveQuery('Consumer buyer login')}
                  className="min-h-[48px] px-3 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf2)] border border-[#347A45]/25 text-sm font-bold flex items-center justify-center cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? '"मैं खरीदार हूँ"' : '"I am Buyer"'}
                  </motion.span>
                </TactileButton>
              </>
            ) : (
              <>
                <TactileButton
                  onClick={() => handleResolveQuery('Tomato disease treatment')}
                  className="min-h-[48px] px-3 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf2)] border border-[#347A45]/25 text-sm font-bold flex items-center justify-center cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? '"पत्ती धब्बा इलाज"' : '"Leaf spot cure"'}
                  </motion.span>
                </TactileButton>
                <TactileButton
                  onClick={() => handleResolveQuery('Today mandi prices')}
                  className="min-h-[48px] px-3 rounded-xl bg-[var(--amber-pale)] text-[var(--amber-dark)] dark:text-[#F3C46D] border border-[#D99B36]/30 text-sm font-bold flex items-center justify-center cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? '"आज का मंडी भाव"' : '"Mandi rates"'}
                  </motion.span>
                </TactileButton>
              </>
            )}
          </div>
        </div>

        {/* Spoken Response Box */}
        {responseMsg && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[var(--leaf-pale)] border border-[#347A45]/30 rounded-2xl p-3.5 text-sm text-[var(--text)] space-y-1.5"
          >
            <div className="font-bold flex items-center justify-between text-[var(--leaf2)] text-xs">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-4 h-4" />
                <span>{isHindi ? 'बोला गया उत्तर:' : 'Spoken Reply:'}</span>
              </span>
              <TactileButton
                onClick={() => speakText(responseMsg)}
                className="min-h-[48px] px-3 inline-flex items-center gap-1.5 rounded-xl hover:bg-[var(--white)]/60 text-xs font-bold cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Volume2 className="w-3.5 h-3.5" />
                </motion.span>
                <span className="underline">{isHindi ? 'दोबारा सुनें' : 'Replay'}</span>
              </TactileButton>
            </div>
            <p className="leading-relaxed font-medium text-sm">{responseMsg}</p>
          </motion.div>
        )}

        {/* Main Action Button */}
        <TactileButton
          onClick={() => handleResolveQuery()}
          className="w-full min-h-[48px] px-4 rounded-xl text-sm font-bold text-white bg-[#183D2A] hover:bg-[#23543B] shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
            <Sparkles className="w-4 h-4 text-[#D99B36]" />
          </motion.span>
          <span>
            {isListening
              ? isHindi
                ? 'विश्लेषण करें और उत्तर दें'
                : 'Analyze & Answer Voice'
              : isHindi
              ? 'उत्तर प्राप्त करें'
              : 'Get Voice Answer'}
          </span>
        </TactileButton>
      </div>
    </BottomSheetModal>
  );
};
