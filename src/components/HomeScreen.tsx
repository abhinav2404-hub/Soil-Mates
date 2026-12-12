import React, { useState, useMemo } from 'react';
import { ProduceItem, CartItem, ScreenId, SupportedLanguage } from '../types';
import { MANDI_PRICES } from '../data/agriData';
import { AGRI_IMAGES, getProduceImage } from '../assets/agriAssets';
import {
  Star,
  ShieldCheck,
  Search,
  ShoppingCart,
  QrCode,
  TrendingUp,
  Stethoscope,
  Plus,
  Minus,
  X,
  RefreshCw,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { WeatherWidget } from './WeatherWidget';
import { SafeImage } from './SafeImage';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface HomeScreenProps {
  products: ProduceItem[];
  cart?: CartItem[];
  cartCount: number;
  currentLanguage?: SupportedLanguage;
  isOffline?: boolean;
  isStale?: boolean;
  lastUpdated?: string | null;
  onRefreshProducts?: () => void;
  onNavigate: (screen: ScreenId) => void;
  onSelectProduct: (product: ProduceItem) => void;
  onAddToCart: (product: ProduceItem) => void;
  onUpdateQuantity?: (produceId: string, delta: number) => void;
  onOpenOriginModal?: (produceId?: string) => void;
  onOpenQRScanner?: () => void;
  onOpenVendorReviews?: (product: ProduceItem) => void;
  onOpenInstallModal?: () => void;
}

const ProductPhoto: React.FC<{ product: ProduceItem }> = ({ product }) => {
  const [failed, setFailed] = useState(false);
  const resolved = getProduceImage(product.id, product.name, product.category);

  if (!resolved || failed) {
    return (
      <span className="text-5xl transition-transform duration-300 group-hover:scale-110 select-none">
        {product.emoji || '🌾'}
      </span>
    );
  }

  return (
    <img
      src={resolved}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  products,
  cart = [],
  cartCount,
  currentLanguage = 'English',
  isOffline = false,
  isStale = false,
  lastUpdated = null,
  onRefreshProducts,
  onNavigate,
  onSelectProduct,
  onAddToCart,
  onUpdateQuantity,
  onOpenOriginModal,
  onOpenQRScanner,
  onOpenVendorReviews
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const isHindi = currentLanguage === 'Hindi';

  const formattedUpdatedAt = useMemo(() => {
    if (!lastUpdated) return null;
    try {
      return new Date(lastUpdated).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return null;
    }
  }, [lastUpdated]);

  const categories = [
    { id: 'all', label: isHindi ? 'सभी' : 'All' },
    { id: 'top-rated', label: isHindi ? 'शीर्ष 4.8+' : 'Top 4.8+' },
    { id: 'vegetables', label: isHindi ? 'सब्ज़ियाँ' : 'Vegetables' },
    { id: 'fruits', label: isHindi ? 'फल' : 'Fruits' },
    { id: 'grains', label: isHindi ? 'अनाज' : 'Grains' },
    { id: 'dairy', label: isHindi ? 'डेयरी' : 'Dairy' },
    { id: 'staples', label: isHindi ? 'दैनिक खाद्य' : 'Staples' },
    { id: 'herbs', label: isHindi ? 'जड़ी-बूटियाँ' : 'Herbs' },
    { id: 'materials', label: isHindi ? 'सामग्री' : 'Farm Inputs' }
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        activeCategory === 'all' ||
        (activeCategory === 'top-rated' ? p.rating >= 4.8 : p.category === activeCategory);
      const q = searchQuery.toLowerCase();
      const matchSearch =
        p.name.toLowerCase().includes(q) ||
        p.farmName.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, activeCategory, searchQuery]);

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Main Responsive Container */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6 space-y-4 sm:space-y-6">
        {(isOffline || isStale) && (
          <div className="rounded-2xl bg-[var(--amber-pale)] border border-[#D99B36]/45 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-[var(--text)]">
              <Clock className="w-4 h-4 text-[#A6701B] shrink-0" />
              <span className="font-semibold leading-snug">
                {isHindi
                  ? `सहेजी गई फसल सूची दिखाई जा रही है${formattedUpdatedAt ? ` (अपडेट: ${formattedUpdatedAt})` : ''}।`
                  : `Showing saved farm catalog${formattedUpdatedAt ? ` (Updated ${formattedUpdatedAt})` : ''}.`}
              </span>
            </div>
            {onRefreshProducts && (
              <TactileButton
                onClick={onRefreshProducts}
                className="min-h-[48px] px-3.5 rounded-xl bg-[#183D2A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#D99B36]" />
                <span>{isHindi ? 'पुनः प्रयास' : 'Retry'}</span>
              </TactileButton>
            )}
          </div>
        )}

        {/* Search & Quick Tools Bar */}
        <div className="flex flex-col md:flex-row md:items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[var(--text3)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isHindi
                    ? 'फसल, किसान या शहर खोजें...'
                    : 'Search crops, farmers, city...'
                }
                className="w-full min-h-[48px] pl-10 pr-12 rounded-xl bg-[var(--white)] border border-[var(--border)] text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--text3)] focus:outline-none focus:border-[#347A45]"
              />
              {searchQuery && (
                <TactileButton
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] flex items-center justify-center text-[var(--text3)] hover:text-[var(--text)] cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <X className="w-4 h-4" />
                  </motion.span>
                </TactileButton>
              )}
            </div>

            <TactileButton
              onClick={() => onNavigate('s-cart')}
              aria-label="Shopping Cart"
              className="sm:hidden relative min-h-[48px] min-w-[48px] px-3 rounded-xl bg-[#183D2A] text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ShoppingCart className="w-5 h-5" />
              </motion.span>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.75 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#D99B36] text-[#183D2A] text-[11px] font-bold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </motion.span>
              )}
            </TactileButton>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
            {onOpenQRScanner && (
              <TactileButton
                onClick={onOpenQRScanner}
                className="min-h-[48px] px-3 sm:px-4 rounded-xl bg-[var(--white)] border border-[var(--border)] hover:bg-[var(--leaf-pale)] text-sm sm:text-xs font-bold text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <QrCode className="w-4 h-4 text-[#347A45] shrink-0" />
                </motion.span>
                <span className="truncate">{isHindi ? 'स्कैन करें' : 'Scan Crate'}</span>
              </TactileButton>
            )}
            <TactileButton
              onClick={() => onOpenOriginModal?.()}
              className="min-h-[48px] px-3 sm:px-4 rounded-xl bg-[var(--white)] border border-[var(--border)] hover:bg-[var(--leaf-pale)] text-sm sm:text-xs font-bold text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ShieldCheck className="w-4 h-4 text-[#347A45] shrink-0" />
              </motion.span>
              <span className="truncate">{isHindi ? 'उत्पत्ति जांच' : 'Verify Origin'}</span>
            </TactileButton>
          </div>
        </div>

        {/* Hero Feature + Weather Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[var(--border)] shadow-sm min-h-[205px] sm:min-h-[240px] flex flex-col justify-end group bg-[#183D2A]">
            <SafeImage
              src={AGRI_IMAGES.heroOrganicHarvest}
              alt="Fresh harvest direct from Indian farms"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              fallback={<div className="absolute inset-0 bg-gradient-to-br from-[#183D2A] via-[#23543B] to-[#347A45]" />}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#183D2A]/95 via-[#183D2A]/65 to-[#183D2A]/20" />

            <div className="relative z-10 p-4 sm:p-6 text-white space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#D99B36]">
                {isHindi ? 'प्रत्यक्ष किसान बाज़ार' : 'Direct Farmgate Market'}
              </div>
              <h2 className="font-serif-soil text-xl sm:text-3xl font-bold leading-tight text-white">
                {isHindi
                  ? 'खेत से सीधे आपके घर तक ताज़ा उपज'
                  : 'Fresh Harvest From Verified Farms'}
              </h2>
              <p className="text-sm text-[#F8F6EF]/90 max-w-xl leading-snug">
                {isHindi
                  ? 'सीधी खरीद, डिजिटल बैच टैग और किसानों को तुरंत भुगतान।'
                  : 'Fair farmgate rates, batch QR verification, and direct farmer payouts.'}
              </p>
              <div className="pt-1 grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                <TactileButton
                  onClick={() => onNavigate('s-ai')}
                  className="min-h-[48px] px-3 sm:px-4 py-2 rounded-xl bg-[#347A45] hover:bg-[#2A6839] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Stethoscope className="w-4 h-4 shrink-0" />
                  </motion.span>
                  <span className="truncate">{isHindi ? 'फसल डॉक्टर' : 'Crop Doctor'}</span>
                </TactileButton>
                <TactileButton
                  onClick={() => onNavigate('s-market')}
                  className="min-h-[48px] px-3 sm:px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <TrendingUp className="w-4 h-4 text-[#D99B36] shrink-0" />
                  </motion.span>
                  <span className="truncate">{isHindi ? 'मंडी भाव' : 'Mandi Rates'}</span>
                </TactileButton>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between">
            <WeatherWidget currentLanguage={currentLanguage} />
          </div>
        </div>

        {/* Swipeable Category Filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <TactileButton
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[48px] px-4 py-2 rounded-xl text-sm sm:text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#183D2A] text-white shadow-xs'
                    : 'bg-[var(--white)] text-[var(--text2)] border border-[var(--border)] hover:bg-[var(--leaf-pale)]'
                }`}
              >
                {cat.label}
              </TactileButton>
            );
          })}
        </div>

        {/* Main Content Split: 2-Column Mobile Product Grid + Mandi Snapshot */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Catalog Column */}
          <div className="xl:col-span-8 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-soil text-lg sm:text-xl font-bold text-[var(--text)]">
                {activeCategory === 'top-rated'
                  ? isHindi
                    ? 'शीर्ष रेटेड उपज (4.8+)'
                    : 'Top-Rated Produce (4.8+)'
                  : isHindi
                  ? 'उपलब्ध ताज़ा उपज'
                  : 'Fresh Farm Listings'}
              </h2>
              <span className="text-sm font-semibold text-[var(--text3)] tabular-nums shrink-0">
                {filteredProducts.length} {isHindi ? 'उत्पाद' : 'items'}
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl bg-[var(--white)] border border-[var(--border)] p-6 sm:p-8 text-center space-y-2.5">
                <p className="text-base font-bold text-[var(--text)]">
                  {isHindi ? 'कोई उत्पाद नहीं मिला' : 'No matching produce found'}
                </p>
                <p className="text-sm text-[var(--text3)]">
                  {isHindi
                    ? 'कृपया खोज शब्द बदलें या सभी श्रेणियाँ चुनें।'
                    : 'Try clearing your search or choosing All categories.'}
                </p>
                <TactileButton
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-2 min-h-[48px] px-5 py-2 rounded-xl bg-[#183D2A] text-white text-sm font-bold inline-flex items-center justify-center cursor-pointer"
                >
                  {isHindi ? 'फ़िल्टर हटाएं' : 'Reset Filters'}
                </TactileButton>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                {filteredProducts.map((p) => {
                  const cartItem = cart.find((c) => c.produce.id === p.id);
                  const inCartQty = cartItem?.quantity || 0;
                  return (
                  <TactileCard
                    key={p.id}
                    onClick={() => {
                      onSelectProduct(p);
                      onNavigate('s-buy');
                    }}
                    className="bg-[var(--white)] rounded-2xl overflow-hidden border border-[var(--border)] hover:border-[#347A45] hover:shadow-md transition-all cursor-pointer flex flex-col group"
                  >
                    {/* Product Photo with clean fallback */}
                    <div className="h-32 sm:h-40 bg-[var(--leaf-pale)] relative overflow-hidden flex items-center justify-center">
                      <ProductPhoto product={p} />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-[#183D2A]/85 text-white text-[11px] font-bold">
                        {p.isOrganic ? (isHindi ? 'जैविक' : 'Organic') : p.grade}
                      </div>
                      {inCartQty > 0 ? (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-[#347A45] text-white text-[11px] font-bold tabular-nums shadow-xs">
                          {inCartQty} {isHindi ? 'कार्ट में' : 'in cart'}
                        </div>
                      ) : p.discountPercent ? (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-[#D99B36] text-[#183D2A] text-[11px] font-bold tabular-nums">
                          -{p.discountPercent}%
                        </div>
                      ) : null}
                    </div>

                    {/* Card Body */}
                    <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1 text-xs text-[var(--text3)]">
                          <span className="truncate font-medium">{p.farmName}</span>
                          <span className="tabular-nums shrink-0 font-semibold text-[var(--leaf)]">
                            {p.availableKg}{p.unit}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-[var(--text)] mt-1 line-clamp-2 leading-snug group-hover:text-[#347A45] transition-colors">
                          {p.name}
                        </h3>

                        <div className="flex items-center justify-between gap-1 mt-1.5">
                          <TactileButton
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenVendorReviews?.(p);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text)] hover:underline cursor-pointer min-h-[48px] px-1.5 -ml-1.5 rounded-lg"
                          >
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                              <Star className="w-3.5 h-3.5 fill-[#D99B36] text-[#D99B36] shrink-0" />
                            </motion.span>
                            <span className="tabular-nums">{p.rating.toFixed(1)}</span>
                            <span className="text-xs text-[var(--text3)] font-normal hidden sm:inline">
                              ({p.reviewsCount})
                            </span>
                          </TactileButton>

                          {p.vendorTrustScore && (
                            <span className="text-xs font-semibold text-[#347A45] tabular-nums shrink-0">
                              {p.vendorTrustScore}%
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-serif-soil text-base sm:text-lg font-bold text-[var(--text)] tabular-nums">
                            ₹{p.pricePerKg}
                          </span>
                          <span className="text-xs text-[var(--text3)]">/{p.unit}</span>
                        </div>

                        {inCartQty > 0 && onUpdateQuantity ? (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full sm:w-auto min-h-[48px] rounded-xl bg-[#EAF4EC] dark:bg-[#172B1F] border border-[#347A45]/40 flex items-center justify-between overflow-hidden"
                          >
                            <TactileButton
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateQuantity(p.id, -1);
                              }}
                              aria-label={isHindi ? `${p.name} की मात्रा घटाएं` : `Decrease ${p.name} quantity`}
                              className="min-h-[48px] min-w-[44px] flex items-center justify-center text-[#183D2A] dark:text-[#8FD49E] hover:bg-[#347A45]/15 cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </TactileButton>
                            <span className="px-1.5 text-sm font-extrabold text-[#183D2A] dark:text-white tabular-nums">
                              {inCartQty}
                            </span>
                            <TactileButton
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateQuantity(p.id, 1);
                              }}
                              aria-label={isHindi ? `${p.name} की मात्रा बढ़ाएं` : `Increase ${p.name} quantity`}
                              className="min-h-[48px] min-w-[44px] flex items-center justify-center bg-[#183D2A] text-white hover:bg-[#347A45] cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </TactileButton>
                          </div>
                        ) : (
                          <TactileButton
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToCart(p);
                            }}
                            className="w-full sm:w-auto min-h-[48px] px-3 sm:px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                              <Plus className="w-4 h-4" />
                            </motion.span>
                            <span>{isHindi ? 'जोड़ें' : 'Add'}</span>
                          </TactileButton>
                        )}
                      </div>
                    </div>
                  </TactileCard>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar Summary: Mandi Benchmark Rates */}
          <div className="xl:col-span-4 space-y-4">
            <div className="rounded-2xl bg-[var(--white)] border border-[var(--border)] p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                    {isHindi ? 'मंडी मूल्य संकेत' : 'APMC Mandi Rates'}
                  </h3>
                  <p className="text-xs text-[var(--text3)]">
                    {isHindi ? 'क्षेत्रीय मंडी संदर्भ दरें' : 'Regional sample reference feed'}
                  </p>
                </div>
                <TactileButton
                  onClick={() => onNavigate('s-market')}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] text-xs font-bold hover:opacity-90 cursor-pointer shrink-0 flex items-center gap-1.5"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </motion.span>
                  <span>{isHindi ? 'सभी भाव' : 'Full Board'}</span>
                </TactileButton>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {MANDI_PRICES.slice(0, 5).map((m) => (
                  <TactileCard
                    key={m.id}
                    onClick={() => onNavigate('s-market')}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-xl shrink-0 inline-block">
                        {m.emoji}
                      </motion.span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--text)] truncate">{m.crop}</div>
                        <div className="text-xs text-[var(--text3)]">{m.unit}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-serif-soil text-sm font-bold text-[var(--text)] tabular-nums">
                        ₹{m.price}
                      </div>
                      <div
                        className={`text-xs font-bold tabular-nums ${
                          m.changeType === 'up' ? 'text-[#347A45]' : 'text-[var(--coral)]'
                        }`}
                      >
                        {m.changeType === 'up' ? '+' : '-'}
                        {m.changePercent}%
                      </div>
                    </div>
                  </TactileCard>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

