import React, { useState, useEffect } from 'react';
import { MandiPriceItem, ScreenId, SupportedLanguage } from '../types';
import { useMarketRates } from '../hooks/useMarketRates';
import {
  TrendingUp,
  TrendingDown,
  Filter,
  X,
  ShieldCheck,
  Camera,
  RefreshCw,
  Info,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { MarketPriceTrend } from './MarketPriceTrend';
import {
  TactileButton,
  BottomSheetModal,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface MarketScreenProps {
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
  onOpenOriginModal?: (produceId?: string) => void;
  onOpenQRScanner?: () => void;
  isOffline?: boolean;
  registerBackHandler?: (handler: (() => boolean) | null) => void;
}

export const MarketScreen: React.FC<MarketScreenProps> = ({
  currentLanguage = 'English',
  onNavigate,
  onShowToast,
  onOpenOriginModal,
  onOpenQRScanner,
  isOffline = false,
  registerBackHandler
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const { rates, isLoading, isStale, lastUpdated, provider, disclaimer, refetch } = useMarketRates();

  const [activeTab, setActiveTab] = useState<'all' | 'vegetables' | 'grains' | 'fruits'>('all');
  const [selectedCrop, setSelectedCrop] = useState<MandiPriceItem | null>(null);
  const [chartCropId, setChartCropId] = useState<string>('m-1');
  const [selectedMandi, setSelectedMandi] = useState<string>('all');

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(() => {
      if (selectedCrop) {
        setSelectedCrop(null);
        return true;
      }
      return false;
    });
    return () => registerBackHandler(null);
  }, [registerBackHandler, selectedCrop]);

  const formattedUpdated = (() => {
    if (!lastUpdated) return null;
    try {
      return new Date(lastUpdated).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return null;
    }
  })();

  const filteredPrices = rates.filter((item) => {
    const matchCategory = activeTab === 'all' || item.category === activeTab;
    const matchMandi = selectedMandi === 'all' || item.mandi.toLowerCase().includes(selectedMandi.toLowerCase());
    return matchCategory && matchMandi;
  });

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header Banner */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif-soil text-xl sm:text-2xl font-bold text-white">
              {isHindi ? 'मंडी भाव विश्लेषण' : 'Mandi Price Intelligence'}
            </h1>
            <p className="text-sm text-[#F8F6EF]/80 mt-0.5 leading-snug">
              {isHindi
                ? 'प्रमुख भारतीय मंडियों के भाव और 7-दिन का रुझान'
                : 'Regional APMC rates and 7-day movement'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <TactileButton
              onClick={() => {
                refetch();
                onShowToast(isHindi ? 'मंडी भाव ताज़ा किए जा रहे हैं...' : 'Refreshing Mandi rates...');
              }}
              className="min-h-[48px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm sm:text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </motion.span>
              <span>{isHindi ? 'ताज़ा करें' : 'Refresh'}</span>
            </TactileButton>
            {onOpenQRScanner && (
              <TactileButton
                onClick={onOpenQRScanner}
                className="min-h-[48px] px-3.5 rounded-xl bg-[#347A45] hover:bg-[#2A6839] text-white text-sm sm:text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Camera className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'टैग स्कैन' : 'Scan Tag'}</span>
              </TactileButton>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6 space-y-5">
        {(isOffline || isStale) && (
          <div className="rounded-2xl bg-[var(--amber-pale)] border border-[#D99B36]/45 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-[var(--text)]">
              <Clock className="w-4 h-4 text-[#A6701B] shrink-0" />
              <span className="font-semibold leading-snug">
                {isHindi
                  ? `सहेजे गए मंडी भाव दिखाए जा रहे हैं${formattedUpdated ? ` (अपडेट: ${formattedUpdated})` : ''}।`
                  : `Showing saved mandi benchmarks${formattedUpdated ? ` (Updated ${formattedUpdated})` : ''}.`}
              </span>
            </div>
            <TactileButton
              onClick={() => void refetch()}
              className="min-h-[48px] px-3.5 rounded-xl bg-[#183D2A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D99B36]" />
              <span>{isHindi ? 'पुनः प्रयास' : 'Retry'}</span>
            </TactileButton>
          </div>
        )}

        {/* Provider Disclosure */}
        <div className="rounded-2xl bg-[var(--leaf-pale)] border border-[var(--border)] p-3.5 sm:p-4 flex items-start gap-3 text-sm">
          <Info className="w-4 h-4 text-[var(--leaf)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="font-bold text-[var(--text)]">{provider}</div>
            <p className="text-xs sm:text-sm text-[var(--text2)] mt-0.5 leading-snug">{disclaimer}</p>
          </div>
        </div>

        {/* Two-Column Desktop Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left: Chart & Market Signals */}
          <div className="lg:col-span-7 space-y-4">
            <MarketPriceTrend
              rates={rates}
              selectedCropId={chartCropId}
              onSelectCrop={(crop) => {
                setChartCropId(crop.id);
              }}
            />

            <div className="rounded-2xl bg-[var(--amber-pale)] border border-[#D99B36]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div>
                <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                  {isHindi ? 'बेचने के लिए उपज तैयार है?' : 'Have Harvest Ready to List?'}
                </h3>
                <p className="text-sm text-[var(--text2)] mt-0.5 leading-snug">
                  {isHindi
                    ? 'अपनी फसल सीधे खरीदारों को बेचें।'
                    : 'Publish directly to buyers at your preferred rate.'}
                </p>
              </div>
              <TactileButton
                onClick={() => onNavigate('s-sell')}
                className="w-full sm:w-auto min-h-[48px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <TrendingUp className="w-4 h-4 text-[#D99B36]" />
                </motion.span>
                <span>{isHindi ? 'फसल लिस्ट करें' : 'List Harvest'}</span>
              </TactileButton>
            </div>
          </div>

          {/* Right: Filters & Mandi Rate Board */}
          <div className="lg:col-span-5 space-y-4">
            {/* Swipeable Filters */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
              {[
                { id: 'all', label: isHindi ? 'सभी' : 'All' },
                { id: 'vegetables', label: isHindi ? 'सब्ज़ियाँ' : 'Vegetables' },
                { id: 'grains', label: isHindi ? 'अनाज' : 'Grains' },
                { id: 'fruits', label: isHindi ? 'फल' : 'Fruits' }
              ].map((tab) => (
                <TactileButton
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`min-h-[48px] px-4 rounded-xl text-sm sm:text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#183D2A] text-white'
                      : 'bg-[var(--white)] text-[var(--text2)] border border-[var(--border)]'
                  }`}
                >
                  {tab.label}
                </TactileButton>
              ))}
            </div>

            <div className="flex items-center gap-2.5 bg-[var(--white)] border border-[var(--border)] rounded-xl px-3 min-h-[48px]">
              <Filter className="w-4 h-4 text-[var(--text3)] shrink-0" />
              <select
                aria-label="Filter by APMC Mandi"
                value={selectedMandi}
                onChange={(e) => setSelectedMandi(e.target.value)}
                className="bg-transparent text-sm font-bold text-[var(--text)] outline-none flex-1 min-h-[48px] cursor-pointer"
              >
                <option value="all">{isHindi ? 'सभी मंडी केंद्र' : 'All Regional Mandis'}</option>
                <option value="Karond">Karond Mandi, Bhopal</option>
                <option value="Sehore">Sehore Mandi</option>
                <option value="Vidisha">Vidisha Mandi</option>
                <option value="Indore">Indore Mandi</option>
              </select>
            </div>

            {/* Rate Board */}
            <div className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                <h2 className="font-serif-soil text-base font-bold text-[var(--text)]">
                  {isHindi ? `भाव तालिका (${filteredPrices.length})` : `Rate Board (${filteredPrices.length})`}
                </h2>
                <span className="text-xs text-[var(--text3)]">
                  {isHindi ? 'विवरण के लिए टैप करें' : 'Tap to inspect'}
                </span>
              </div>

              {filteredPrices.length === 0 ? (
                <div className="py-6 text-center space-y-2.5">
                  <p className="text-sm text-[var(--text3)]">
                    {isHindi
                      ? 'इस फ़िल्टर के लिए कोई मंडी भाव नहीं मिला।'
                      : 'No rates matched your selected filter.'}
                  </p>
                  <TactileButton
                    onClick={() => {
                      setActiveTab('all');
                      setSelectedMandi('all');
                    }}
                    className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white text-sm font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <RefreshCw className="w-4 h-4 text-[#D99B36]" />
                    </motion.span>
                    <span>{isHindi ? 'सभी दिखाएं' : 'Reset Filters'}</span>
                  </TactileButton>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {filteredPrices.map((item) => (
                    <TactileButton
                      key={item.id}
                      onClick={() => {
                        setChartCropId(item.id);
                        setSelectedCrop(item);
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between text-left hover:bg-[var(--cream2)] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-2xl shrink-0">
                          {item.emoji}
                        </motion.span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--text)] truncate">
                            {item.crop}
                          </div>
                          <div className="text-xs text-[var(--text3)] truncate">
                            {item.unit} · {item.mandi}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-serif-soil text-base font-bold text-[var(--text)] tabular-nums">
                          ₹{item.price}
                        </div>
                        <div
                          className={`text-xs font-bold flex items-center justify-end gap-0.5 tabular-nums ${
                            item.changeType === 'up' ? 'text-[var(--leaf)]' : 'text-[var(--coral)]'
                          }`}
                        >
                          {item.changeType === 'up' ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {item.changeType === 'up' ? '+' : '-'}
                            {item.changePercent}%
                          </span>
                        </div>
                      </div>
                    </TactileButton>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Crop Detail Bottom Sheet Modal */}
      <BottomSheetModal
        isOpen={Boolean(selectedCrop)}
        onClose={() => setSelectedCrop(null)}
        maxWidthClass="sm:max-w-md"
        ariaLabel={selectedCrop?.crop || 'Crop price detail'}
      >
        {selectedCrop && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-3xl shrink-0">{selectedCrop.emoji}</span>
                <div className="min-w-0">
                  <h3 className="font-serif-soil text-lg font-bold text-[var(--text)] truncate">
                    {selectedCrop.crop}
                  </h3>
                  <p className="text-xs text-[var(--text3)] truncate">{selectedCrop.mandi}</p>
                </div>
              </div>
              <TactileButton
                onClick={() => setSelectedCrop(null)}
                aria-label="Close modal"
                className="min-h-[48px] min-w-[48px] rounded-xl bg-[var(--cream2)] text-[var(--text)] flex items-center justify-center cursor-pointer shrink-0"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <X className="w-4 h-4" />
                </motion.span>
              </TactileButton>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)]">
                <div className="text-xs text-[var(--text3)]">Current</div>
                <div className="font-serif-soil text-base font-bold text-[var(--leaf)] tabular-nums">
                  ₹{selectedCrop.price}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)]">
                <div className="text-xs text-[var(--text3)]">7d High</div>
                <div className="font-serif-soil text-base font-bold text-[var(--text)] tabular-nums">
                  ₹{Math.max(...selectedCrop.history.map((h) => h.price))}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)]">
                <div className="text-xs text-[var(--text3)]">7d Low</div>
                <div className="font-serif-soil text-base font-bold text-[var(--text3)] tabular-nums">
                  ₹{Math.min(...selectedCrop.history.map((h) => h.price))}
                </div>
              </div>
            </div>

            <div className="h-36 w-full bg-[var(--cream2)] rounded-xl p-2 border border-[var(--border)] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={selectedCrop.history} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" interval={0} tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                  <YAxis width={38} tick={{ fontSize: 10, fill: 'var(--text3)' }} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip />
                  <Line type="monotone" dataKey="price" stroke="#347A45" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 rounded-xl bg-[var(--leaf-pale)] text-sm text-[var(--text)] leading-snug">
              <strong>Note:</strong> {selectedCrop.trendNote}.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <TactileButton
                onClick={() => {
                  setSelectedCrop(null);
                  onOpenOriginModal?.();
                }}
                className="min-h-[48px] px-4 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-sm font-bold text-[var(--text)] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <ShieldCheck className="w-4 h-4 text-[var(--leaf)]" />
                </motion.span>
                <span>Origin Record</span>
              </TactileButton>
              <TactileButton
                onClick={() => {
                  setSelectedCrop(null);
                  onNavigate('s-sell');
                }}
                className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white text-sm font-bold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <TrendingUp className="w-4 h-4 text-[#D99B36]" />
                </motion.span>
                <span>Sell {selectedCrop.crop}</span>
              </TactileButton>
            </div>
          </div>
        )}
      </BottomSheetModal>
    </div>
  );
};

