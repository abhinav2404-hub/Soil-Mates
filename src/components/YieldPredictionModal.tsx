import React, { useState, useId } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  TrendingUp,
  X,
  Share2,
  Calendar,
  Scale,
  ArrowRight,
  RefreshCw,
  Sliders
} from 'lucide-react';
import {
  BottomSheetModal,
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface YieldPredictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyToListing?: (cropName: string, quantityKg: number, pricePerKg: number) => void;
  onShowToast: (msg: string) => void;
}

interface CropYieldProfile {
  id: string;
  name: string;
  variety: string;
  emoji: string;
  category: 'Vegetables' | 'Grains' | 'Tubers' | 'Oilseeds';
  baseYieldQuintalsPerAcre: number;
  yieldVariancePercent: number;
  durationDays: number;
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'All-Season';
  avgCultivationCostPerAcre: number;
  currentMandiRatePerKg: number;
  projectedHarvestRatePerKg: {
    min: number;
    expected: number;
    peak: number;
  };
  priceTrendReason: string;
  riskFactor: 'Low' | 'Medium' | 'High';
  waterNeed: 'Medium' | 'High' | 'Low';
  harvestAdvice: string;
}

const CROP_PROFILES: CropYieldProfile[] = [
  {
    id: 'tom-pusa',
    name: 'Tomato',
    variety: 'Pusa Ruby Hybrid',
    emoji: '🍅',
    category: 'Vegetables',
    baseYieldQuintalsPerAcre: 195,
    yieldVariancePercent: 12,
    durationDays: 75,
    season: 'Rabi',
    avgCultivationCostPerAcre: 52000,
    currentMandiRatePerKg: 32,
    projectedHarvestRatePerKg: { min: 28, expected: 36, peak: 44 },
    priceTrendReason: 'Seasonal dip in competing southern arrivals supports +18% higher central APMC demand.',
    riskFactor: 'Medium',
    waterNeed: 'Medium',
    harvestAdvice: 'Stagger harvest across 4 pickings; drip fertigation boosts Grade-A fruit firmness.'
  },
  {
    id: 'wht-sharbati',
    name: 'Wheat',
    variety: 'Sharbati Sehore Gold',
    emoji: '🌾',
    category: 'Grains',
    baseYieldQuintalsPerAcre: 22,
    yieldVariancePercent: 8,
    durationDays: 120,
    season: 'Rabi',
    avgCultivationCostPerAcre: 24000,
    currentMandiRatePerKg: 42,
    projectedHarvestRatePerKg: { min: 38, expected: 45, peak: 49 },
    priceTrendReason: 'Strong urban retail demand; flour millers booking early lots above MSP.',
    riskFactor: 'Low',
    waterNeed: 'Medium',
    harvestAdvice: 'Combine harvest at 12% grain moisture to prevent shattered ears and preserve golden luster.'
  },
  {
    id: 'on-nasik',
    name: 'Onion',
    variety: 'Agri-Found Dark Red',
    emoji: '🧅',
    category: 'Vegetables',
    baseYieldQuintalsPerAcre: 135,
    yieldVariancePercent: 15,
    durationDays: 105,
    season: 'Rabi',
    avgCultivationCostPerAcre: 48000,
    currentMandiRatePerKg: 40,
    projectedHarvestRatePerKg: { min: 35, expected: 46, peak: 58 },
    priceTrendReason: 'Regional storage drawdown supports firmer wholesale bids for cured red lots.',
    riskFactor: 'High',
    waterNeed: 'Medium',
    harvestAdvice: 'Field-cure under shade for 48 hours to dry neck scales and maximize 3-month shelf life.'
  },
  {
    id: 'plk-green',
    name: 'Palak (Spinach)',
    variety: 'All Green Broad Leaf',
    emoji: '🥬',
    category: 'Vegetables',
    baseYieldQuintalsPerAcre: 55,
    yieldVariancePercent: 10,
    durationDays: 35,
    season: 'All-Season',
    avgCultivationCostPerAcre: 22000,
    currentMandiRatePerKg: 18,
    projectedHarvestRatePerKg: { min: 16, expected: 21, peak: 26 },
    priceTrendReason: 'Consistent quick urban demand; morning harvest batches clear quickly at mandi gates.',
    riskFactor: 'Low',
    waterNeed: 'High',
    harvestAdvice: 'Cut 2cm above root collar to allow 3 regenerative flushes over 45 days.'
  },
  {
    id: 'pot-kufri',
    name: 'Potato',
    variety: 'Kufri Jyoti / Chipsona',
    emoji: '🥔',
    category: 'Tubers',
    baseYieldQuintalsPerAcre: 145,
    yieldVariancePercent: 10,
    durationDays: 90,
    season: 'Rabi',
    avgCultivationCostPerAcre: 44000,
    currentMandiRatePerKg: 20,
    projectedHarvestRatePerKg: { min: 18, expected: 24, peak: 30 },
    priceTrendReason: 'Processing units contracting wafer-grade potatoes with specific gravity > 1.08.',
    riskFactor: 'Medium',
    waterNeed: 'Medium',
    harvestAdvice: 'Dehaulm 10 days prior to digging to harden skin coat against transit bruising.'
  },
  {
    id: 'soy-js',
    name: 'Soybean',
    variety: 'JS-9560 Malwa',
    emoji: '🌱',
    category: 'Oilseeds',
    baseYieldQuintalsPerAcre: 12,
    yieldVariancePercent: 14,
    durationDays: 90,
    season: 'Kharif',
    avgCultivationCostPerAcre: 18000,
    currentMandiRatePerKg: 48,
    projectedHarvestRatePerKg: { min: 44, expected: 52, peak: 57 },
    priceTrendReason: 'Crushing parity favorable for solvent extraction plants; meal export demand steady.',
    riskFactor: 'Medium',
    waterNeed: 'Low',
    harvestAdvice: 'Harvest immediately when 95% of pods turn golden-brown to prevent pod shattering.'
  }
];

export const YieldPredictionModal: React.FC<YieldPredictionModalProps> = ({
  isOpen,
  onClose,
  onApplyToListing,
  onShowToast
}) => {
  const farmSizeInputId = useId();
  const sowingDateInputId = useId();
  const [selectedCropId, setSelectedCropId] = useState<string>('tom-pusa');
  const [acres, setAcres] = useState<number>(2.0);
  const [irrigation, setIrrigation] = useState<'drip' | 'sprinkler' | 'flood' | 'rainfed'>('drip');
  const [soilType, setSoilType] = useState<'black_cotton' | 'alluvial' | 'red_loam'>('black_cotton');
  const [farmingType, setFarmingType] = useState<'organic' | 'natural' | 'integrated'>('organic');
  const [sowingDate, setSowingDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 15);
    return d.toISOString().split('T')[0];
  });
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const currentCrop = CROP_PROFILES.find((c) => c.id === selectedCropId) || CROP_PROFILES[0];

  const irrigationMultiplier =
    irrigation === 'drip'
      ? 1.18
      : irrigation === 'sprinkler'
      ? 1.08
      : irrigation === 'flood'
      ? 1.0
      : 0.82;

  const soilMultiplier =
    soilType === 'black_cotton' ? 1.05 : soilType === 'alluvial' ? 1.08 : 0.94;

  const farmingYieldMultiplier =
    farmingType === 'organic' ? 0.96 : farmingType === 'natural' ? 0.92 : 1.04;

  const pricePremiumMultiplier =
    farmingType === 'organic' ? 1.25 : farmingType === 'natural' ? 1.15 : 1.0;

  const calculatedQuintalsPerAcre =
    currentCrop.baseYieldQuintalsPerAcre *
    irrigationMultiplier *
    soilMultiplier *
    farmingYieldMultiplier;

  const totalQuintals = Math.round(calculatedQuintalsPerAcre * acres * 10) / 10;
  const totalKg = Math.round(totalQuintals * 100);
  const minKg = Math.round(totalKg * (1 - currentCrop.yieldVariancePercent / 100));
  const maxKg = Math.round(totalKg * (1 + currentCrop.yieldVariancePercent / 100));
  const estimatedCrates = Math.round(totalKg / 25);

  const expectedRate = Math.round(
    currentCrop.projectedHarvestRatePerKg.expected * pricePremiumMultiplier
  );
  const minRate = Math.round(
    currentCrop.projectedHarvestRatePerKg.min * pricePremiumMultiplier
  );
  const peakRate = Math.round(
    currentCrop.projectedHarvestRatePerKg.peak * pricePremiumMultiplier
  );

  const grossEstimatedRevenue = totalKg * expectedRate;
  const estimatedCost = Math.round(currentCrop.avgCultivationCostPerAcre * acres);
  const netEstimatedProfit = Math.max(0, grossEstimatedRevenue - estimatedCost);
  const estimatedRoi = Math.round((netEstimatedProfit / estimatedCost) * 100);

  const estimatedHarvestDate = new Date(sowingDate);
  estimatedHarvestDate.setDate(estimatedHarvestDate.getDate() + currentCrop.durationDays);
  const harvestDateFormatted = estimatedHarvestDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const handleRecalculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
      onShowToast('Yield & price estimate updated.');
    }, 350);
  };

  const handleApplyToSell = () => {
    if (onApplyToListing) {
      onApplyToListing(currentCrop.name, totalKg, expectedRate);
    }
    onShowToast(`Pre-filled ${totalKg}kg ${currentCrop.name} in Sell Produce!`);
    onClose();
  };

  const handleShareSummary = () => {
    const summaryText = `Soil Mates Yield Estimate
Crop: ${currentCrop.name} (${currentCrop.variety})
Farm Size: ${acres} Acres
Estimated Harvest: ${totalQuintals} Quintals (${totalKg.toLocaleString('en-IN')} kg)
Harvest Date: ${harvestDateFormatted}
Reference Mandi Price: ₹${expectedRate}/kg (Range ₹${minRate} - ₹${peakRate})
Gross Revenue: ₹${grossEstimatedRevenue.toLocaleString('en-IN')}
Net Estimated Profit: ₹${netEstimatedProfit.toLocaleString('en-IN')} (+${estimatedRoi}% ROI)`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(summaryText);
      onShowToast('Forecast summary copied to clipboard.');
    }
  };

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="sm:max-w-xl"
      ariaLabel="Yield and Revenue Calculator"
    >
      <div className="bg-[var(--cream)] flex flex-col overflow-x-hidden">
        {/* Header */}
        <div className="p-4 bg-[#183D2A] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#347A45] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-[#D99B36]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif-soil text-base font-bold text-white truncate">
                  Yield & Revenue Calculator
                </h3>
                <span className="text-[10px] bg-[#D99B36] text-[#183D2A] px-2 py-0.5 rounded font-bold shrink-0">
                  ICAR Model
                </span>
              </div>
              <p className="text-xs text-white/75 truncate">
                Yield planner & reference APMC estimator
              </p>
            </div>
          </div>

          <TactileButton
            onClick={onClose}
            aria-label="Close yield calculator"
            className="min-w-[48px] min-h-[48px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 text-sm text-[var(--text)]">
          {/* Step 1: Crop Selection Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[var(--text2)] uppercase tracking-wider">
              1. Select Crop & Variety
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CROP_PROFILES.map((crop) => {
                const isSelected = crop.id === selectedCropId;
                return (
                  <TactileButton
                    key={crop.id}
                    onClick={() => {
                      setSelectedCropId(crop.id);
                      handleRecalculate();
                    }}
                    className={`min-h-[72px] p-3 rounded-2xl border text-left flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--leaf-pale)] border-[#347A45] ring-2 ring-[#347A45]/25'
                        : 'bg-[var(--white)] border-[var(--border)] hover:bg-[var(--cream2)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-xl inline-block">
                        {crop.emoji}
                      </motion.span>
                      <span className="text-[10px] bg-[var(--cream2)] text-[var(--text2)] px-1.5 py-0.5 rounded font-bold uppercase">
                        {crop.season}
                      </span>
                    </div>
                    <div className="mt-1 min-w-0">
                      <div className="font-bold text-sm text-[var(--text)] truncate">
                        {crop.name}
                      </div>
                      <div className="text-xs text-[var(--text3)] truncate">
                        {crop.variety.split(' ')[0]}
                      </div>
                    </div>
                  </TactileButton>
                );
              })}
            </div>
          </div>

          {/* Step 2: Farm Parameters */}
          <div className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text2)] uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#347A45]" />
                <span>2. Farm Land & Setup</span>
              </span>
              <span className="text-xs font-bold text-[var(--leaf2)] tabular-nums">
                {acres} Acres ({Math.round(acres * 1.6)} Bigha)
              </span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0.25"
                max="25"
                step="0.25"
                value={acres}
                onChange={(e) => setAcres(Number(e.target.value))}
                className="flex-1 accent-[#347A45] cursor-pointer h-2 bg-[var(--cream2)] rounded-lg"
              />
              <div className="flex items-center gap-1.5 bg-[var(--cream)] px-2.5 min-h-[48px] rounded-xl border border-[var(--border)] shrink-0">
                <input
                  id={farmSizeInputId}
                  type="number"
                  min="0.1"
                  max="100"
                  step="0.5"
                  value={acres}
                  onChange={(e) => setAcres(Math.max(0.1, Number(e.target.value)))}
                  className="w-12 bg-transparent text-center font-bold text-sm outline-none text-[var(--text)] tabular-nums"
                />
                <label htmlFor={farmSizeInputId} className="text-xs text-[var(--text3)] font-semibold cursor-pointer">
                  Acres
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Water / Irrigation
                </label>
                <select
                  value={irrigation}
                  onChange={(e) => setIrrigation(e.target.value as 'drip' | 'sprinkler' | 'flood' | 'rainfed')}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                >
                  <option value="drip">Drip Irrigation (+18% Yield)</option>
                  <option value="sprinkler">Sprinkler System (+8%)</option>
                  <option value="flood">Canal / Flood (Standard)</option>
                  <option value="rainfed">Rainfed / Barani (-18%)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Soil Composition
                </label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value as 'black_cotton' | 'alluvial' | 'red_loam')}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                >
                  <option value="black_cotton">Black Cotton Soil (Clay)</option>
                  <option value="alluvial">Alluvial Loam (Narmada)</option>
                  <option value="red_loam">Red Sandy Loam</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Farming Standard
                </label>
                <select
                  value={farmingType}
                  onChange={(e) => setFarmingType(e.target.value as 'organic' | 'natural' | 'integrated')}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                >
                  <option value="organic">100% Organic (+25% Price)</option>
                  <option value="natural">Natural / Zero-Budget</option>
                  <option value="integrated">Integrated NPK Standard</option>
                </select>
              </div>

              <div>
                <label htmlFor={sowingDateInputId} className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Sowing Date
                </label>
                <input
                  id={sowingDateInputId}
                  type="date"
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                />
              </div>
            </div>
          </div>

          {/* Projection Dashboard */}
          <TactileCard
            interactive={false}
            className="bg-[#183D2A] text-white rounded-3xl p-4 shadow-lg border border-[#347A45] space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#D99B36]" />
                <span className="text-xs font-bold text-[#F8F6EF] uppercase tracking-wider">
                  Estimated: {currentCrop.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/85">
                <Calendar className="w-3.5 h-3.5 text-[#D99B36]" />
                <span>Harvest: <strong className="text-white">{harvestDateFormatted}</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                <div className="text-[11px] text-white/75 uppercase font-semibold flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-[#63B376]" />
                  <span>Volume</span>
                </div>
                <div className="text-xl font-serif-soil font-extrabold text-white mt-1 tabular-nums">
                  {totalQuintals} <span className="text-xs font-sans font-medium text-white/70">Qtl</span>
                </div>
                <div className="text-xs text-[#63B376] font-bold mt-0.5 tabular-nums">
                  {totalKg.toLocaleString('en-IN')} kg ({estimatedCrates} Crates)
                </div>
                <div className="text-[11px] text-white/70 mt-1 tabular-nums">
                  {minKg.toLocaleString('en-IN')} – {maxKg.toLocaleString('en-IN')} kg
                </div>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                <div className="text-[11px] text-white/75 uppercase font-semibold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-[#D99B36]" />
                  <span>Mandi Rate</span>
                </div>
                <div className="text-xl font-serif-soil font-extrabold text-[#D99B36] mt-1 tabular-nums">
                  ₹{expectedRate} <span className="text-xs font-sans font-medium text-white/70">/ kg</span>
                </div>
                <div className="text-xs text-white/85 font-medium mt-0.5 tabular-nums">
                  ₹{minRate} – ₹{peakRate}/kg
                </div>
                <div className="text-[11px] text-white/70 mt-1 tabular-nums">
                  Today: ₹{currentCrop.currentMandiRatePerKg}/kg
                </div>
              </div>
            </div>

            <div className="bg-[#347A45]/35 border border-white/15 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#F8F6EF]">
                <span>Financial Estimate ({acres} Acres)</span>
                <span className="bg-[#D99B36] text-[#183D2A] px-2.5 py-0.5 rounded-md font-extrabold tabular-nums">
                  ROI: +{estimatedRoi}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div>
                  <div className="text-[10px] text-white/75 uppercase">Gross</div>
                  <div className="text-sm font-extrabold font-serif-soil text-white mt-0.5 tabular-nums">
                    ₹{grossEstimatedRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="border-x border-white/15 px-1">
                  <div className="text-[10px] text-white/75 uppercase">Cost</div>
                  <div className="text-sm font-extrabold font-serif-soil text-white/85 mt-0.5 tabular-nums">
                    ₹{estimatedCost.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#63B376] uppercase font-bold">Profit</div>
                  <div className="text-sm font-extrabold font-serif-soil text-[#63B376] mt-0.5 tabular-nums">
                    ₹{netEstimatedProfit.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-sm text-white/90 leading-relaxed">
              <p><strong className="text-[#D99B36]">Market:</strong> {currentCrop.priceTrendReason}</p>
              <p><strong className="text-[#63B376]">Advice:</strong> {currentCrop.harvestAdvice}</p>
            </div>
          </TactileCard>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <TactileButton
              onClick={handleApplyToSell}
              className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-[#347A45] hover:bg-[#2a6539] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span className="truncate">Pre-List Forecast ({totalKg.toLocaleString('en-IN')} kg @ ₹{expectedRate}/kg)</span>
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </TactileButton>

            <div className="grid grid-cols-2 gap-2">
              <TactileButton
                onClick={handleShareSummary}
                className="min-h-[48px] py-2 px-3 rounded-xl bg-[var(--white)] hover:bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Share2 className="w-4 h-4 text-[#347A45]" />
                </motion.span>
                <span>Copy Summary</span>
              </TactileButton>

              <TactileButton
                onClick={handleRecalculate}
                disabled={isCalculating}
                className="min-h-[48px] px-3 py-2 rounded-xl bg-[var(--cream2)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text)] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <RefreshCw className={`w-4 h-4 ${isCalculating ? 'animate-spin' : ''}`} />
                </motion.span>
                <span>{isCalculating ? 'Updating...' : 'Recalculate'}</span>
              </TactileButton>
            </div>
          </div>
        </div>
      </div>
    </BottomSheetModal>
  );
};
