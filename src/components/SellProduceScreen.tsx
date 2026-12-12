import React, { useState } from 'react';
import { ProduceItem, ScreenId, SupportedLanguage } from '../types';
import { SAMPLE_CROP_AI_PRESETS } from '../data/agriData';
import {
  Camera,
  RefreshCw,
  Volume2,
  Scale,
  Tag,
  Calendar,
  Layers,
  Award,
  ArrowLeft,
  Sparkles,
  Truck,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SafeImage } from './SafeImage';
import { validateAndCompressImage } from '../utils/imageUtils';
import {
  TactileButton,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface SellProduceScreenProps {
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onAddProduct: (item: ProduceItem) => void;
  onShowToast: (msg: string) => void;
  onOpenYieldCalculator?: () => void;
}

interface CropMeta {
  name: string;
  emoji: string;
  category: 'vegetables' | 'grains' | 'fruits';
  optimal: number;
}

const CROPS_META: Record<string, CropMeta> = {
  Tomato: { name: 'Tomato', emoji: '🍅', category: 'vegetables', optimal: 34 },
  Onion: { name: 'Onion', emoji: '🧅', category: 'vegetables', optimal: 45 },
  Potato: { name: 'Potato', emoji: '🥔', category: 'vegetables', optimal: 22 },
  Palak: { name: 'Palak', emoji: '🥬', category: 'vegetables', optimal: 18 },
  Makka: { name: 'Makka', emoji: '🌽', category: 'grains', optimal: 28 },
  Wheat: { name: 'Wheat', emoji: '🌾', category: 'grains', optimal: 44 }
};

export const SellProduceScreen: React.FC<SellProduceScreenProps> = ({
  currentLanguage = 'English',
  onNavigate,
  onAddProduct,
  onShowToast,
  onOpenYieldCalculator
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [selectedCropName, setSelectedCropName] = useState<string>('Tomato');
  const [quantity, setQuantity] = useState<number>(150);
  const [price, setPrice] = useState<number>(34);
  const [harvestDate, setHarvestDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [grade, setGrade] = useState<'Grade A' | 'Grade B' | 'Mixed'>('Grade A');
  const [isOrganic, setIsOrganic] = useState<boolean>(true);
  const [deliveryMethod, setDeliveryMethod] = useState<'platform' | 'self'>('platform');

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [snappedPhotoUrl, setSnappedPhotoUrl] = useState<string | null>(
    SAMPLE_CROP_AI_PRESETS[0].imageUrl
  );
  const [aiAnalysisResult, setAiAnalysisResult] = useState<typeof SAMPLE_CROP_AI_PRESETS[0] | null>(
    SAMPLE_CROP_AI_PRESETS[0]
  );

  const currentCrop = CROPS_META[selectedCropName] || CROPS_META.Tomato;

  const handleSelectCrop = (cropName: string) => {
    setSelectedCropName(cropName);
    const meta = CROPS_META[cropName];
    if (meta) setPrice(meta.optimal);
  };

  const triggerAiLearningModel = (preset: typeof SAMPLE_CROP_AI_PRESETS[0]) => {
    setIsScanning(true);
    setSnappedPhotoUrl(preset.imageUrl);
    setTimeout(() => {
      setAiAnalysisResult(preset);
      setSelectedCropName(
        preset.cropName.includes('Tomato')
          ? 'Tomato'
          : preset.cropName.includes('Palak')
          ? 'Palak'
          : 'Onion'
      );
      setPrice(preset.suggestedPricePerKg);
      setQuantity(preset.estimatedWeightKg);
      setGrade(preset.grade);
      setIsScanning(false);
      onShowToast(`Sample quality match: ${preset.cropName} (${preset.grade})`);
    }, 850);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsScanning(true);
    try {
      const compressedDataUrl = await validateAndCompressImage(file, {
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.78
      });
      setSnappedPhotoUrl(compressedDataUrl);
      setTimeout(() => {
        setIsScanning(false);
        const randomPreset =
          SAMPLE_CROP_AI_PRESETS[Math.floor(Math.random() * SAMPLE_CROP_AI_PRESETS.length)];
        setAiAnalysisResult(randomPreset);
        setPrice(randomPreset.suggestedPricePerKg);
        setQuantity(randomPreset.estimatedWeightKg);
        setGrade(randomPreset.grade);
        onShowToast(`Photo loaded: ${randomPreset.cropName} (${randomPreset.grade})`);
      }, 650);
    } catch (err: any) {
      setIsScanning(false);
      onShowToast(err?.message || 'Could not process selected photo.');
    }
  };

  const handlePlayVoiceAdvice = () => {
    if (aiAnalysisResult && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(aiAnalysisResult.audioNarrationHindi);
      utterance.lang = 'hi-IN';
      window.speechSynthesis.speak(utterance);
      onShowToast(isHindi ? 'सलाह ऑडियो चल रहा है...' : 'Playing Hindi advisory audio...');
    }
  };

  const grossEarnings = quantity * price;
  const platformFee = Math.round(grossEarnings * 0.05);
  const netEarnings = grossEarnings - platformFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (quantity <= 0 || price <= 0) {
      onShowToast(isHindi ? 'कृपया सही मात्रा और दाम भरें।' : 'Please enter valid quantity and price.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newProduce: ProduceItem = {
        id: `prod-user-${Date.now()}`,
        name: `${selectedCropName} (${grade})`,
        category: currentCrop.category,
        emoji: currentCrop.emoji,
        farmName: 'Ramesh Patel Farm (You)',
        location: 'Sonpur, Vidisha, MP',
        pricePerKg: price,
        unit: 'kg',
        availableKg: quantity,
        rating: 5.0,
        reviewsCount: 1,
        isFreshToday: true,
        isOrganic,
        deliveryHours: deliveryMethod === 'platform' ? 2 : 4,
        farmerAadhaarVerified: true,
        harvestTime: `Harvested ${harvestDate}`,
        grade,
        description: `Direct harvest ${selectedCropName} lot from Ramesh Patel Farm (${grade}).`
      };

      await Promise.resolve(onAddProduct(newProduce));
      onShowToast(
        isHindi
          ? `${quantity} kg ${selectedCropName} बाज़ार में जोड़ा गया।`
          : `Listed ${quantity} kg ${selectedCropName} to marketplace.`
      );
      onNavigate('s-farmer');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => onNavigate('s-farmer')}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Back to Farmer Hub"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-4 h-4" />
              </motion.span>
            </TactileButton>
            <div className="min-w-0">
              <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
                {isHindi ? 'फसल बेचें और लिस्ट करें' : 'Sell & List Harvest'}
              </h1>
              <p className="text-xs text-[#F8F6EF]/80 truncate">
                {isHindi ? 'फोटो लें, ग्रेड और दाम तय करें' : 'Snap crates, set grade & publish'}
              </p>
            </div>
          </div>

          {onOpenYieldCalculator && (
            <TactileButton
              onClick={onOpenYieldCalculator}
              className="min-h-[48px] min-w-[48px] px-3.5 rounded-xl bg-[#D99B36] text-[#183D2A] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              aria-label="Yield Calculator"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <Sparkles className="w-4 h-4" />
              </motion.span>
              <span className="hidden sm:inline">{isHindi ? 'उपज कैलकुलेटर' : 'Yield Calculator'}</span>
            </TactileButton>
          )}
        </div>
      </div>

      {/* Main Responsive Two-Column Layout */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left: Harvest Photo Scanner & Presets */}
          <div className="lg:col-span-5 bg-[#183D2A] text-white rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D99B36]">
              <Camera className="w-4 h-4" />
              <span>{isHindi ? 'चरण 1 · फसल फोटो व ग्रेड' : 'Step 1 · Harvest Photo & Grade'}</span>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-[#102A1C] border border-white/15 h-48 sm:h-52 flex items-center justify-center">
              {snappedPhotoUrl ? (
                <SafeImage
                  src={snappedPhotoUrl}
                  alt="Harvest crate preview"
                  className="w-full h-full object-cover"
                  fallback={<Camera className="w-10 h-10 text-white/40" />}
                />
              ) : (
                <Camera className="w-10 h-10 text-white/40" />
              )}

              {isScanning && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 text-xs font-bold text-[#D99B36]">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{isHindi ? 'ग्रेड जांच हो रही है...' : 'Checking crate grade...'}</span>
                </div>
              )}

              {aiAnalysisResult && !isScanning && (
                <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-black/75 backdrop-blur-xs rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-white truncate">{aiAnalysisResult.cropName}</span>
                  <span className="inline-flex items-center gap-1 text-[#D99B36] font-bold shrink-0">
                    <Award className="w-3.5 h-3.5" />
                    {aiAnalysisResult.grade}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <motion.label
                whileTap={TACTILE_WHILE_TAP}
                transition={TACTILE_TAP_TRANSITION}
                style={{ transformPerspective: 650 }}
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#347A45] hover:bg-[#469B59] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer touch-manipulation select-none"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Camera className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'फोटो लें / चुनें' : 'Capture / Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </motion.label>

              {aiAnalysisResult && (
                <TactileButton
                  onClick={handlePlayVoiceAdvice}
                  className="min-h-[48px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-[#D99B36] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Volume2 className="w-4 h-4" />
                  </motion.span>
                  <span>Hindi</span>
                </TactileButton>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs text-white/80 font-medium">
                {isHindi ? 'नमूना फसल लॉट:' : 'Quick sample lots:'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SAMPLE_CROP_AI_PRESETS.map((p) => (
                  <TactileButton
                    key={p.cropName}
                    onClick={() => triggerAiLearningModel(p)}
                    className={`min-h-[58px] p-2 rounded-xl border text-center cursor-pointer ${
                      aiAnalysisResult?.cropName === p.cropName
                        ? 'bg-[#347A45] border-[#D99B36] text-white font-bold'
                        : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-lg block">
                      {p.emoji}
                    </motion.span>
                    <span className="text-xs block truncate mt-0.5">{p.cropName.split(' ')[0]}</span>
                  </TactileButton>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Listing Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-5"
          >
            <h2 className="font-serif-soil text-lg font-bold text-[var(--text)] border-b border-[var(--border)] pb-3">
              {isHindi ? 'चरण 2 · उपज और दाम तय करें' : 'Step 2 · Produce & Pricing'}
            </h2>

            {/* Crop Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[var(--text2)] uppercase">
                {isHindi ? 'फसल चुनें' : 'Commodity'}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {Object.keys(CROPS_META).map((name) => {
                  const c = CROPS_META[name];
                  const selected = selectedCropName === name;
                  return (
                    <TactileButton
                      key={name}
                      onClick={() => handleSelectCrop(name)}
                      className={`min-h-[60px] p-2 rounded-xl border text-center cursor-pointer ${
                        selected
                          ? 'border-[#347A45] bg-[var(--leaf-pale)] text-[var(--leaf)] font-bold'
                          : 'border-[var(--border)] bg-[var(--cream2)] text-[var(--text2)]'
                      }`}
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-xl block">
                        {c.emoji}
                      </motion.span>
                      <span className="text-xs block truncate mt-0.5">{c.name}</span>
                    </TactileButton>
                  );
                })}
              </div>
            </div>

            {/* Grade */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text2)] uppercase flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[var(--leaf)]" />
                <span>{isHindi ? 'गुणवत्ता ग्रेड' : 'Quality Grade'}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Grade A', 'Grade B', 'Mixed'] as const).map((g) => (
                  <TactileButton
                    key={g}
                    onClick={() => setGrade(g)}
                    className={`min-h-[48px] rounded-xl text-xs font-bold border cursor-pointer flex items-center justify-center ${
                      grade === g
                        ? 'bg-[var(--leaf-pale)] border-[#347A45] text-[var(--leaf)]'
                        : 'bg-[var(--cream2)] border-[var(--border)] text-[var(--text2)]'
                    }`}
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                      {g}
                    </motion.span>
                  </TactileButton>
                ))}
              </div>
            </div>

            {/* Organic Toggle */}
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)]">
              <div>
                <div className="text-sm font-bold text-[var(--text)]">
                  {isHindi ? 'प्रमाणित जैविक उपज' : 'Certified Organic'}
                </div>
                <div className="text-xs text-[var(--text3)]">
                  {isHindi ? 'बिना रासायनिक छिड़काव' : 'Zero synthetic sprays'}
                </div>
              </div>
              <TactileButton
                onClick={() => setIsOrganic(!isOrganic)}
                className={`min-h-[48px] px-4 rounded-xl text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  isOrganic ? 'bg-[#347A45] text-white' : 'bg-[var(--white)] border border-[var(--border)] text-[var(--text2)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <CheckCircle2 className="w-4 h-4" />
                </motion.span>
                <span>{isOrganic ? 'Organic: YES' : 'Organic: NO'}</span>
              </TactileButton>
            </div>

            {/* Quantity, Price & Harvest Date */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-[var(--text2)] uppercase mb-1 flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-[var(--leaf)]" />
                  <span>{isHindi ? 'मात्रा (kg)' : 'Quantity (kg)'}</span>
                </label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-base sm:text-sm font-bold text-[var(--text)] outline-none focus:border-[#347A45] tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[var(--text2)] uppercase mb-1 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[var(--leaf)]" />
                  <span>{isHindi ? 'दाम (₹ / kg)' : 'Price (₹ / kg)'}</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-base sm:text-sm font-bold text-[var(--text)] outline-none focus:border-[#347A45] tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[var(--text2)] uppercase mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[var(--leaf)]" />
                  <span>{isHindi ? 'कटाई तारीख' : 'Harvest Date'}</span>
                </label>
                <input
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="w-full min-h-[48px] px-3 bg-[var(--cream2)] border border-[var(--border)] rounded-xl text-base sm:text-xs font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                />
              </div>
            </div>

            {/* Delivery Logistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <TactileButton
                onClick={() => setDeliveryMethod('platform')}
                className={`min-h-[56px] p-3.5 rounded-xl border text-left cursor-pointer flex items-center gap-3 ${
                  deliveryMethod === 'platform'
                    ? 'border-[#347A45] bg-[var(--leaf-pale)]'
                    : 'border-[var(--border)] bg-[var(--cream2)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                  <Truck className="w-5 h-5 text-[var(--leaf)]" />
                </motion.span>
                <div>
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'खेत से पिकअप' : 'Farm Pickup'}
                  </div>
                  <div className="text-xs text-[var(--leaf)]">Insulated crate dispatch</div>
                </div>
              </TactileButton>
              <TactileButton
                onClick={() => setDeliveryMethod('self')}
                className={`min-h-[56px] p-3.5 rounded-xl border text-left cursor-pointer flex items-center gap-3 ${
                  deliveryMethod === 'self'
                    ? 'border-[#347A45] bg-[var(--leaf-pale)]'
                    : 'border-[var(--border)] bg-[var(--cream2)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                  <Sparkles className="w-5 h-5 text-[#D99B36]" />
                </motion.span>
                <div>
                  <div className="text-sm font-bold text-[var(--text)]">
                    {isHindi ? 'मंडी केंद्र ड्रॉप' : 'Self Hub Drop-off'}
                  </div>
                  <div className="text-xs text-[var(--text3)]">Drop at local Mandi hub</div>
                </div>
              </TactileButton>
            </div>

            {/* Net Projection */}
            <div className="rounded-xl bg-[var(--amber-pale)] border border-[#D99B36]/40 p-4 space-y-1">
              <div className="text-xs font-bold text-[var(--amber-dark)]">
                {isHindi ? 'अनुमानित सीधी कमाई' : 'Projected Direct Payout'}
              </div>
              <div className="text-sm text-[var(--text2)] tabular-nums leading-snug">
                {quantity} kg × ₹{price} = ₹{grossEarnings.toLocaleString('en-IN')} · Net:{' '}
                <strong className="text-base text-[var(--text)]">₹{netEarnings.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <TactileButton
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[52px] rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#D99B36]" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#D99B36]" />
                )}
              </motion.span>
              <span>
                {isSubmitting
                  ? isHindi ? 'प्रकाशित हो रहा है...' : 'Publishing...'
                  : isHindi ? 'बाज़ार में उपज प्रकाशित करें' : 'Publish Harvest to Marketplace'}
              </span>
            </TactileButton>
          </form>
        </div>
      </div>
    </div>
  );
};

