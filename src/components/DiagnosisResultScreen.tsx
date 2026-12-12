import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CropDiagnosis, ScreenId, ProduceItem, SupportedLanguage } from '../types';
import { Volume2, VolumeX, ArrowLeft, ShoppingBag, Info, AlertTriangle } from 'lucide-react';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface DiagnosisResultScreenProps {
  diagnosis: CropDiagnosis;
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onAddToCart: (item: ProduceItem) => void;
  onShowToast: (msg: string) => void;
}

export const DiagnosisResultScreen: React.FC<DiagnosisResultScreenProps> = ({
  diagnosis,
  currentLanguage = 'English',
  onNavigate,
  onAddToCart,
  onShowToast
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechLang, setSpeechLang] = useState<'hi' | 'en'>(
    currentLanguage === 'Hindi' ? 'hi' : 'en'
  );
  const [treatmentTab, setTreatmentTab] = useState<'organic' | 'chemical'>('organic');
  const [acreage, setAcreage] = useState<number>(1);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onShowToast(isHindi ? 'इस ब्राउज़र में वॉइस उपलब्ध नहीं है।' : 'Voice playback is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const textToSpeak =
        speechLang === 'hi' ? diagnosis.hindiNarration : diagnosis.englishNarration;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = speechLang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const rawConfidence = Number(diagnosis.confidence) || 0;
  const normalizedConfidence = Math.max(
    1,
    Math.min(99, rawConfidence <= 1 && rawConfidence > 0 ? Math.round(rawConfidence * 100) : Math.round(rawConfidence))
  );
  const isLowConfidence = normalizedConfidence < 75;
  const medicineCost = diagnosis.recommendedProduct.price * acreage;

  const handleBuyMedicine = () => {
    const medicineItem: ProduceItem = {
      id: `med-${diagnosis.id}-${Date.now()}`,
      name: `${diagnosis.recommendedProduct.name} (${acreage} Acre Pack)`,
      category: 'herbs',
      emoji: '💊',
      farmName: 'Agro-Care Partner Store',
      location: 'Certified Agro Store, Bhopal',
      pricePerKg: medicineCost,
      unit: 'pack',
      availableKg: 50,
      rating: 4.9,
      reviewsCount: 142,
      deliveryHours: 2,
      farmerAadhaarVerified: true,
      harvestTime: 'Verified Batch',
      grade: 'Grade A',
      description: `Treatment for ${diagnosis.diseaseName}. Dosage: ${diagnosis.recommendedProduct.dosage} for ${acreage} Acre.`
    };

    onAddToCart(medicineItem);
    onShowToast(
      isHindi
        ? `${diagnosis.recommendedProduct.name} कार्ट में जोड़ा गया।`
        : `Added ${diagnosis.recommendedProduct.name} to cart.`
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Top Bar */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => onNavigate('s-ai')}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label={isHindi ? 'फसल डॉक्टर पर वापस' : 'Back to Crop Doctor'}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-5 h-5" />
              </motion.span>
            </TactileButton>
            <div className="min-w-0">
              <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
                {isHindi ? 'AI फसल जांच सलाह' : 'AI Crop Screening Report'}
              </h1>
              <p className="text-xs text-[#F8F6EF]/80 truncate">
                {diagnosis.cropName} · {isHindi ? 'केवल सलाह (लैब जांच नहीं)' : 'Advisory Only — Not a Lab Diagnosis'}
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-[#D99B36] tabular-nums shrink-0">
            {normalizedConfidence}% Match
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Diagnosis Summary & Symptoms */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <TactileCard
              interactive={false}
              className="rounded-2xl bg-[var(--coral-pale)] border border-[var(--coral)]/30 p-4 sm:p-5 flex items-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-[var(--white)] flex items-center justify-center text-3xl shrink-0">
                {diagnosis.detectedVisual}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--coral)]">
                  {diagnosis.severity} severity
                </div>
                <h2 className="font-serif-soil text-xl font-bold text-[var(--text)] mt-0.5">
                  {diagnosis.diseaseName}
                </h2>
                <p className="text-sm text-[var(--text3)] italic truncate">{diagnosis.scientificName}</p>
              </div>
            </TactileCard>

            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <div className="flex justify-between text-sm font-bold text-[var(--text)]">
                <span>{isHindi ? 'AI मिलान स्तर' : 'Screening Confidence'}</span>
                <span className="text-[var(--coral)] tabular-nums">{normalizedConfidence}%</span>
              </div>
              <div className="h-2.5 bg-[var(--cream2)] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${isLowConfidence ? 'bg-[var(--coral)]' : 'bg-[#D99B36]'}`}
                  style={{ width: `${normalizedConfidence}%` }}
                />
              </div>
              {isLowConfidence && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-[var(--amber-pale)] border border-[#D99B36]/50 text-xs sm:text-sm text-[var(--text)] flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 text-[#A6701B] shrink-0 mt-0.5" />
                  <p className="leading-snug font-medium">
                    {isHindi
                      ? 'कम मिलान (<75%): कृपया दिन की रोशनी में पत्ती की साफ़ फोटो दोबारा लें और छिड़काव से पहले अपने KVK कृषि विशेषज्ञ से पूछें।'
                      : 'Low Confidence Screening (<75%): Retake a clear daylight leaf photo and verify with your nearest Krishi Vigyan Kendra (KVK) agronomist before spraying.'}
                  </p>
                </div>
              )}
              <p className="text-sm text-[var(--text2)] leading-relaxed">
                {isHindi ? 'सलाह समय:' : 'Recommended action window:'} <strong>{diagnosis.urgencyDays}</strong>.
              </p>
            </div>

            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'पत्ती पर देखे गए लक्षण' : 'Observed Foliar Symptoms'}
              </h3>
              <ul className="space-y-2.5">
                {diagnosis.symptoms.map((symp, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--text2)] leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[var(--coral)] mt-2 shrink-0" />
                    <span>{symp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[var(--sky)] border border-[var(--border)] p-4 text-sm text-[var(--text2)] flex items-start gap-2.5">
              <Info className="w-5 h-5 text-[var(--leaf)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isHindi
                  ? 'यह सलाह प्राथमिक मार्गदर्शन के लिए है। बड़े प्रकोप पर अपने नज़दीकी कृषि विज्ञान केंद्र (KVK) विशेषज्ञ से पुष्टि करें।'
                  : 'Diagnostic guidance is decision support only. For widespread outbreaks or heavy chemical application, verify with your nearest Krishi Vigyan Kendra (KVK) extension officer.'}
              </p>
            </div>
          </div>

          {/* Right: Treatment Protocol, Dosage & Voice Narration */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-4">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'सुझाए गए उपचार चरण' : 'Recommended Treatment Steps'}
              </h3>

              <div className="grid grid-cols-2 p-1 bg-[var(--cream2)] rounded-xl border border-[var(--border)] gap-1">
                <TactileButton
                  onClick={() => setTreatmentTab('organic')}
                  className={`min-h-[48px] text-sm font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
                    treatmentTab === 'organic'
                      ? 'bg-[#183D2A] text-white'
                      : 'text-[var(--text2)] hover:text-[var(--text)]'
                  }`}
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? 'जैविक उपाय' : 'Organic Bio'}
                  </motion.span>
                </TactileButton>
                <TactileButton
                  onClick={() => setTreatmentTab('chemical')}
                  className={`min-h-[48px] text-sm font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
                    treatmentTab === 'chemical'
                      ? 'bg-[#183D2A] text-white'
                      : 'text-[var(--text2)] hover:text-[var(--text)]'
                  }`}
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {isHindi ? 'रासायनिक उपाय' : 'Conventional'}
                  </motion.span>
                </TactileButton>
              </div>

              <div className="space-y-3">
                {(treatmentTab === 'organic'
                  ? diagnosis.organicRemedies || diagnosis.treatmentSteps
                  : diagnosis.chemicalRemedies || diagnosis.treatmentSteps
                ).map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm text-[var(--text2)]">
                    <span className="w-7 h-7 rounded-lg bg-[var(--leaf-pale)] text-[var(--leaf)] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Acreage Dosage & Purchase */}
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold text-[var(--text)]">
                  {isHindi ? 'खेत के अनुसार मात्रा' : 'Farm Acreage Dosage'}
                </span>
                <span className="text-[var(--text3)] tabular-nums">
                  {acreage} Acre ({acreage * 200}L spray · {diagnosis.recommendedProduct.dosage})
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 5].map((ac) => (
                  <TactileButton
                    key={ac}
                    onClick={() => setAcreage(ac)}
                    className={`min-h-[54px] px-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                      acreage === ac
                        ? 'bg-[var(--leaf-pale)] border-[#347A45] text-[var(--leaf)]'
                        : 'bg-[var(--cream2)] border-[var(--border)] text-[var(--text2)]'
                    }`}
                  >
                    <motion.div whileTap={ICON_BOUNCE_WHILE_TAP}>
                      <div>{ac} {isHindi ? 'एकड़' : 'Acre'}</div>
                      <div className="text-xs font-normal text-[var(--text3)] tabular-nums">
                        ₹{diagnosis.recommendedProduct.price * ac}
                      </div>
                    </motion.div>
                  </TactileButton>
                ))}
              </div>

              <TactileButton
                onClick={handleBuyMedicine}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                  <ShoppingBag className="w-4 h-4 text-[#D99B36]" />
                </motion.span>
                <span className="tabular-nums truncate">
                  {isHindi
                    ? `कार्ट में जोड़ें: ${diagnosis.recommendedProduct.name} · ₹${medicineCost}`
                    : `Add ${diagnosis.recommendedProduct.name} (${acreage} Acre · ₹${medicineCost})`}
                </span>
              </TactileButton>

              {/* Bilingual Narration */}
              <div className="flex gap-2">
                <TactileButton
                  onClick={toggleSpeech}
                  className={`flex-1 min-h-[48px] px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer ${
                    isSpeaking
                      ? 'bg-[var(--coral)] text-white border-[var(--coral)]'
                      : 'bg-[var(--cream2)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--leaf-pale)]'
                  }`}
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[var(--leaf)]" />}
                  </motion.span>
                  <span>
                    {isSpeaking
                      ? isHindi ? 'ऑडियो रोकें' : 'Stop Audio'
                      : speechLang === 'hi'
                      ? 'हिन्दी में सुनें'
                      : 'Listen in English'}
                  </span>
                </TactileButton>
                <TactileButton
                  onClick={() => {
                    if (isSpeaking) {
                      window.speechSynthesis?.cancel();
                      setIsSpeaking(false);
                    }
                    setSpeechLang((prev) => (prev === 'hi' ? 'en' : 'hi'));
                  }}
                  className="min-h-[48px] min-w-[56px] rounded-xl border border-[var(--border)] bg-[var(--white)] text-sm font-bold text-[var(--text)] cursor-pointer flex items-center justify-center"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                    {speechLang === 'hi' ? 'EN' : 'HI'}
                  </motion.span>
                </TactileButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
