import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ProduceItem, ProductCategory } from '../types';
import {
  X,
  Plus,
  Sparkles,
  CheckCircle2,
  Package
} from 'lucide-react';
import {
  BottomSheetModal,
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface FarmerMaterialListerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (item: ProduceItem) => void;
  onShowToast: (msg: string) => void;
  onProceedToLogin?: () => void;
  existingProducts?: ProduceItem[];
}

interface QuickPreset {
  name: string;
  category: ProductCategory;
  emoji: string;
  defaultPrice: number;
  unit: string;
  defaultQuantity: number;
  description: string;
  badge: string;
}

const QUICK_FARM_PRESETS: QuickPreset[] = [
  {
    name: 'Fresh A2 Gir Cow Milk',
    category: 'dairy',
    emoji: '🥛',
    defaultPrice: 68,
    unit: 'Litre',
    defaultQuantity: 35,
    description: 'Fresh morning unpasteurized pure A2 Gir cow milk from Sonpur Vidisha dairy herd.',
    badge: 'Daily Morning'
  },
  {
    name: 'Traditional Bilona Cow Ghee',
    category: 'dairy',
    emoji: '🧈',
    defaultPrice: 1450,
    unit: 'kg',
    defaultQuantity: 15,
    description: 'Hand-churned Vedic Bilona curd method A2 desi cow ghee with rich golden aroma.',
    badge: 'Artisanal'
  },
  {
    name: 'Stone-Ground Sharbati Chakki Atta',
    category: 'grains',
    emoji: '🌾',
    defaultPrice: 48,
    unit: 'kg',
    defaultQuantity: 250,
    description: '100% whole grain slow cold stone-milled flour from pristine Sehore Sharbati wheat.',
    badge: 'Daily Staple'
  },
  {
    name: 'Cold-Pressed Kacchi Ghani Mustard Oil',
    category: 'staples',
    emoji: '🛢️',
    defaultPrice: 185,
    unit: 'Litre',
    defaultQuantity: 40,
    description: 'Pure single-press wooden kohlu mustard oil with sharp pungent flavor and natural antioxidants.',
    badge: 'Pantry'
  },
  {
    name: 'Raw Forest Multi-Flora Honey',
    category: 'staples',
    emoji: '🍯',
    defaultPrice: 420,
    unit: 'kg',
    defaultQuantity: 20,
    description: 'Unprocessed, unfiltered raw wild honey harvested near forest boundaries in Vidisha.',
    badge: '100% Pure'
  },
  {
    name: 'Country Free-Range Desi Eggs',
    category: 'dairy',
    emoji: '🥚',
    defaultPrice: 130,
    unit: 'Dozen',
    defaultQuantity: 18,
    description: 'Nutritious brown desi eggs from naturally pasture-fed native village fowls.',
    badge: 'Daily Fresh'
  },
  {
    name: 'Desi Sugarcane Gur (Jaggery)',
    category: 'staples',
    emoji: '🟤',
    defaultPrice: 62,
    unit: 'kg',
    defaultQuantity: 90,
    description: 'Chemical-free natural jaggery blocks made using traditional sugarcane boiling pans.',
    badge: 'Natural Sweet'
  },
  {
    name: 'Wheat Straw Cattle Fodder (Bhoosa)',
    category: 'materials',
    emoji: '🌾',
    defaultPrice: 650,
    unit: 'Quintal',
    defaultQuantity: 25,
    description: 'Clean, dust-sifted dry Sharbati wheat straw fodder packed for dairy livestock nutrition.',
    badge: 'Farm Material'
  },
  {
    name: 'Organic Enriched Vermicompost (50kg)',
    category: 'materials',
    emoji: '🪴',
    defaultPrice: 350,
    unit: '50kg Bag',
    defaultQuantity: 45,
    description: 'Eisenia fetida earthworm castings rich in beneficial microbes and organic carbon.',
    badge: 'Bio-Material'
  },
  {
    name: 'Sun-Dried Cow Dung Cakes (Uple)',
    category: 'materials',
    emoji: '🪵',
    defaultPrice: 120,
    unit: 'Pack of 20',
    defaultQuantity: 30,
    description: 'Hygienically dried desi cow dung cakes for sacred ceremonies and natural bio-ash.',
    badge: 'By-Product'
  }
];

export const FarmerMaterialListerModal: React.FC<FarmerMaterialListerModalProps> = ({
  isOpen,
  onClose,
  onAddProduct,
  onShowToast,
  onProceedToLogin
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom' | 'my_items'>('presets');
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<ProductCategory>('dairy');
  const [emoji, setEmoji] = useState<string>('🥛');
  const [price, setPrice] = useState<number>(65);
  const [quantity, setQuantity] = useState<number>(20);
  const [unit, setUnit] = useState<string>('Litre');
  const [deliveryFrequency, setDeliveryFrequency] = useState<string>('Daily Morning 6:00 - 8:00 AM');
  const [description, setDescription] = useState<string>('');
  const [recentlyAdded, setRecentlyAdded] = useState<ProduceItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleQuickAdd = async (preset: QuickPreset) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const newItem: ProduceItem = {
        id: `p-farm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: preset.name,
        category: preset.category,
        emoji: preset.emoji,
        farmName: 'Ramesh Patel Farm & Dairy',
        location: 'Sonpur, Vidisha, MP',
        pricePerKg: preset.defaultPrice,
        unit: preset.unit,
        availableKg: preset.defaultQuantity,
        rating: 4.9,
        reviewsCount: 14,
        vendorTrustScore: 98,
        repeatBuyerRate: 92,
        totalBatchesSold: 56,
        isFreshToday: true,
        isOrganic: true,
        deliveryHours: preset.category === 'dairy' ? 2 : 6,
        farmerAadhaarVerified: true,
        harvestTime: 'Today 5:30 AM',
        grade: 'Grade A',
        description: preset.description
      };

      await Promise.resolve(onAddProduct(newItem));
      setRecentlyAdded((prev) => [newItem, ...prev]);
      onShowToast(`Added ${preset.name} (${preset.defaultQuantity} ${preset.unit}) to catalog.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!name.trim()) {
      onShowToast('Please enter an item name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newItem: ProduceItem = {
        id: `p-custom-${Date.now()}`,
        name: name.trim(),
        category,
        emoji: emoji || '📦',
        farmName: 'Ramesh Patel Farm & Materials',
        location: 'Sonpur, Vidisha, MP',
        pricePerKg: Number(price) || 50,
        unit: unit || 'kg',
        availableKg: Number(quantity) || 10,
        rating: 5.0,
        reviewsCount: 4,
        vendorTrustScore: 97,
        repeatBuyerRate: 89,
        totalBatchesSold: 28,
        isFreshToday: true,
        isOrganic: true,
        deliveryHours: category === 'dairy' ? 2 : 8,
        farmerAadhaarVerified: true,
        harvestTime: 'Today',
        grade: 'Grade A',
        description: description.trim() || `${name} produced at Sonpur farm. Schedule: ${deliveryFrequency}`
      };

      await Promise.resolve(onAddProduct(newItem));
      setRecentlyAdded((prev) => [newItem, ...prev]);
      onShowToast(`Listed ${name} for buyers.`);

      setName('');
      setDescription('');
      setActiveTab('my_items');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="sm:max-w-xl"
      ariaLabel="Dairy, Staples and Farm Materials"
    >
      <div className="bg-[var(--cream)] flex flex-col overflow-x-hidden">
        {/* Header */}
        <div className="p-4 bg-[#183D2A] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#347A45] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-[#D99B36]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif-soil text-base font-bold text-white truncate">
                  Dairy, Staples & Materials
                </h3>
                <span className="text-[10px] bg-[#D99B36] text-[#183D2A] px-2 py-0.5 rounded font-bold shrink-0">
                  Direct
                </span>
              </div>
              <p className="text-xs text-white/75 truncate">
                Quick-list milk, pantry staples, fodder & vermicompost
              </p>
            </div>
          </div>

          <TactileButton
            onClick={onClose}
            aria-label="Close material lister"
            className="min-w-[48px] min-h-[48px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[var(--cream2)] border-b border-[var(--border)] p-1.5 gap-1 shrink-0">
          <TactileButton
            onClick={() => setActiveTab('presets')}
            className={`flex-1 min-h-[48px] py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
              activeTab === 'presets'
                ? 'bg-[var(--white)] text-[#183D2A] dark:text-[#63B376] shadow-xs border border-[var(--border)]'
                : 'text-[var(--text2)] hover:text-[var(--text)]'
            }`}
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
              Quick Presets
            </motion.span>
          </TactileButton>

          <TactileButton
            onClick={() => setActiveTab('custom')}
            className={`flex-1 min-h-[48px] py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
              activeTab === 'custom'
                ? 'bg-[var(--white)] text-[#183D2A] dark:text-[#63B376] shadow-xs border border-[var(--border)]'
                : 'text-[var(--text2)] hover:text-[var(--text)]'
            }`}
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
              Custom Item
            </motion.span>
          </TactileButton>

          <TactileButton
            onClick={() => setActiveTab('my_items')}
            className={`flex-1 min-h-[48px] py-1.5 text-xs font-bold rounded-xl cursor-pointer tabular-nums ${
              activeTab === 'my_items'
                ? 'bg-[var(--white)] text-[#183D2A] dark:text-[#63B376] shadow-xs border border-[var(--border)]'
                : 'text-[var(--text2)] hover:text-[var(--text)]'
            }`}
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
              Listed ({recentlyAdded.length})
            </motion.span>
          </TactileButton>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-3.5 text-sm text-[var(--text)]">
          {activeTab === 'presets' && (
            <div className="space-y-3">
              <div className="bg-[var(--leaf-pale)] border border-[#347A45]/25 rounded-2xl p-3.5 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#347A45] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-sm text-[var(--text)]">
                    1-Tap Listing for Daily Farm Goods
                  </div>
                  <p className="text-sm text-[var(--text2)] mt-0.5">
                    Tap <strong>+ Add</strong> to publish an item immediately to the marketplace catalog.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUICK_FARM_PRESETS.map((item, idx) => {
                  const isAdded = recentlyAdded.some((r) => r.name === item.name);
                  return (
                    <TactileCard
                      key={idx}
                      interactive={false}
                      className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-3.5 flex flex-col justify-between shadow-xs hover:border-[#347A45] transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl shrink-0">{item.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[var(--text)] leading-tight truncate">
                              {item.name}
                            </div>
                            <span className="text-[11px] bg-[var(--cream2)] text-[var(--text2)] font-semibold px-2 py-0.5 rounded inline-block mt-1">
                              {item.badge}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-[var(--text3)] mt-2 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                        <div className="tabular-nums min-w-0">
                          <div className="text-base font-extrabold text-[var(--leaf2)]">
                            ₹{item.defaultPrice} <span className="text-xs font-normal text-[var(--text3)]">/{item.unit}</span>
                          </div>
                          <div className="text-xs text-[var(--text3)] font-medium">
                            Avail: {item.defaultQuantity} {item.unit}
                          </div>
                        </div>

                        <TactileButton
                          onClick={() => handleQuickAdd(item)}
                          disabled={isAdded || isSubmitting}
                          className={`min-h-[48px] px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60 ${
                            isAdded
                              ? 'bg-[var(--leaf-pale)] text-[var(--leaf2)] border border-[#347A45]/30 cursor-default'
                              : 'bg-[#347A45] hover:bg-[#2a6539] text-white shadow-xs'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                                <CheckCircle2 className="w-4 h-4" />
                              </motion.span>
                              <span>Listed</span>
                            </>
                          ) : (
                            <>
                              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                                <Plus className="w-4 h-4" />
                              </motion.span>
                              <span>Add</span>
                            </>
                          )}
                        </TactileButton>
                      </div>
                    </TactileCard>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'custom' && (
            <form onSubmit={handleCustomSubmit} className="space-y-3.5 bg-[var(--white)] p-4 rounded-3xl border border-[var(--border)] shadow-xs">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                <span className="font-serif-soil text-base font-bold text-[var(--text)]">
                  List Custom Produce or Material
                </span>
                <span className="text-[11px] bg-[var(--leaf-pale)] text-[var(--leaf2)] px-2 py-0.5 rounded font-bold shrink-0">
                  Verified Farm
                </span>
              </div>

              <div className="grid grid-cols-[84px_1fr] gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                    Icon
                  </label>
                  <select
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    className="w-full min-h-[48px] px-2 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-lg text-center outline-none"
                  >
                    <option value="🥛">🥛</option>
                    <option value="🧈">🧈</option>
                    <option value="🌾">🌾</option>
                    <option value="🛢️">🛢️</option>
                    <option value="🍯">🍯</option>
                    <option value="🥚">🥚</option>
                    <option value="🟤">🟤</option>
                    <option value="🪵">🪵</option>
                    <option value="🪴">🪴</option>
                    <option value="🌱">🌱</option>
                    <option value="📦">📦</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fresh Buffalo Paneer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none focus:border-[#347A45]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Item Category
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'dairy' as ProductCategory, unit: 'Litre', label: 'Daily Dairy & Milk' },
                    { id: 'staples' as ProductCategory, unit: 'kg', label: 'Daily Food & Staples' },
                    { id: 'materials' as ProductCategory, unit: 'Quintal', label: 'Farm Materials & Feed' },
                    { id: 'vegetables' as ProductCategory, unit: 'kg', label: 'Veggies & Herbs' }
                  ].map((cat) => (
                    <TactileButton
                      key={cat.id}
                      onClick={() => {
                        setCategory(cat.id);
                        setUnit(cat.unit);
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border text-left text-sm cursor-pointer ${
                        category === cat.id
                          ? 'border-[#347A45] bg-[var(--leaf-pale)] font-bold text-[var(--leaf2)]'
                          : 'border-[var(--border)] bg-[var(--cream)] text-[var(--text)]'
                      }`}
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                        {cat.label}
                      </motion.span>
                    </TactileButton>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full min-h-[48px] px-2 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-bold text-center text-[var(--text)] outline-none tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                    Unit
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full min-h-[48px] px-2 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none"
                  >
                    <option value="Litre">Litre (L)</option>
                    <option value="kg">Kilogram (kg)</option>
                    <option value="Dozen">Dozen</option>
                    <option value="50kg Bag">50kg Bag</option>
                    <option value="Quintal">Quintal (100kg)</option>
                    <option value="Pack">Pack</option>
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full min-h-[48px] px-2 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-bold text-center text-[var(--leaf2)] outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Dispatch Schedule
                </label>
                <select
                  value={deliveryFrequency}
                  onChange={(e) => setDeliveryFrequency(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] outline-none"
                >
                  <option value="Daily Morning 6:00 - 8:00 AM">Daily Morning (6:00 AM - 8:00 AM)</option>
                  <option value="Evening 5:00 - 7:00 PM">Evening Milking (5:00 PM - 7:00 PM)</option>
                  <option value="Instant Farmgate Pickup">Instant Farmgate Pickup</option>
                  <option value="Weekly Sunday Batch">Weekly Scheduled Batch</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text3)] uppercase mb-1">
                  Quality Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe feed, purity, packaging, or harvest freshness..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-sm font-medium text-[var(--text)] outline-none resize-none focus:border-[#347A45]"
                />
              </div>

              <TactileButton
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] py-3 rounded-2xl bg-[#347A45] hover:bg-[#2a6539] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Plus className="w-4 h-4" />
                </motion.span>
                <span>{isSubmitting ? 'Publishing...' : 'Publish Item to Marketplace'}</span>
              </TactileButton>
            </form>
          )}

          {activeTab === 'my_items' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[var(--text)] tabular-nums">
                  Session Farmgate Items ({recentlyAdded.length})
                </span>
                <span className="text-xs text-[var(--leaf2)] font-bold bg-[var(--leaf-pale)] px-2.5 py-0.5 rounded-md shrink-0">
                  Active in Catalog
                </span>
              </div>

              {recentlyAdded.length === 0 ? (
                <div className="p-6 sm:p-8 text-center bg-[var(--white)] rounded-3xl border border-[var(--border)] space-y-2.5">
                  <div className="font-bold text-base text-[var(--text)]">
                    No items listed in this session yet
                  </div>
                  <p className="text-sm text-[var(--text3)] max-w-xs mx-auto">
                    Use <strong>Quick Presets</strong> or <strong>Custom Item</strong> to publish dairy, staples, or farm materials.
                  </p>
                  <TactileButton
                    onClick={() => setActiveTab('presets')}
                    className="min-h-[48px] mt-2 px-5 py-2 rounded-xl bg-[#347A45] text-white text-sm font-bold cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                      Browse Quick Presets
                    </motion.span>
                  </TactileButton>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentlyAdded.map((item) => (
                    <TactileCard
                      key={item.id}
                      interactive={false}
                      className="bg-[var(--white)] border border-[var(--border)] rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-2xl shrink-0">{item.emoji}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[var(--text)] flex items-center gap-2 flex-wrap">
                            <span className="truncate">{item.name}</span>
                            <span className="text-[10px] bg-[var(--leaf-pale)] text-[var(--leaf2)] px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                              Live
                            </span>
                          </div>
                          <div className="text-xs text-[var(--text3)] mt-0.5 tabular-nums">
                            ₹{item.pricePerKg}/{item.unit} · Stock: {item.availableKg} {item.unit}
                          </div>
                        </div>
                      </div>

                      <span className="text-[11px] bg-[var(--cream2)] text-[var(--text2)] px-2 py-0.5 rounded font-bold uppercase shrink-0">
                        {item.category}
                      </span>
                    </TactileCard>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-[var(--white)] border-t border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
          <div className="text-xs text-[var(--text3)] min-w-0 truncate">
            {recentlyAdded.length > 0 ? (
              <span className="text-[var(--leaf2)] font-bold flex items-center gap-1.5 tabular-nums">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{recentlyAdded.length} items added</span>
              </span>
            ) : (
              <span>Farm: Ramesh Patel · Vidisha</span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <TactileButton
              onClick={onClose}
              className="min-h-[48px] px-4 py-2 rounded-xl border border-[var(--border)] text-[var(--text)] font-bold text-sm hover:bg-[var(--cream2)] cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                Close
              </motion.span>
            </TactileButton>

            <TactileButton
              onClick={() => {
                if (onProceedToLogin) onProceedToLogin();
                onClose();
              }}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-[#183D2A] hover:bg-[#23543B] text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <span>Done</span>
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <CheckCircle2 className="w-4 h-4 text-[#D99B36]" />
              </motion.span>
            </TactileButton>
          </div>
        </div>
      </div>
    </BottomSheetModal>
  );
};
