import React, { useState } from 'react';
import { ProduceItem, ScreenId, VendorReview, SupportedLanguage } from '../types';
import { getProduceImage } from '../assets/agriAssets';
import { PriceTrendChart } from './PriceTrendChart';
import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  Star,
  Camera,
  MessageSquarePlus,
  ThumbsUp,
  CheckCircle2,
  ChevronRight,
  Minus,
  Plus,
  MapPin,
  ShoppingCart
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface ProductDetailScreenProps {
  product: ProduceItem;
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onAddToCart: (product: ProduceItem, quantity: number) => void;
  onOpenFarmerChat: (farmName: string) => void;
  onOpenOriginModal?: (produceId: string) => void;
  onOpenQRScanner?: () => void;
  onOpenVendorReviews?: (product: ProduceItem) => void;
  reviews: VendorReview[];
  onAddReview: (review: Omit<VendorReview, 'id' | 'date' | 'helpfulCount'>) => void;
  onHelpfulClick: (reviewId: string) => void;
  onShowToast: (msg: string) => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  product,
  currentLanguage = 'English',
  onNavigate,
  onAddToCart,
  onOpenFarmerChat,
  onOpenOriginModal,
  onOpenQRScanner,
  onOpenVendorReviews,
  reviews,
  onHelpfulClick
}) => {
  const [quantity, setQuantity] = useState<number>(2);
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const isHindi = currentLanguage === 'Hindi';

  const handleIncrement = () => {
    if (quantity < product.availableKg) setQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  const totalPrice = product.pricePerKg * quantity;
  const photo = getProduceImage(product.id, product.name, product.category);

  const productReviews = reviews.filter(
    (r) =>
      r.produceId === product.id ||
      r.farmerName.toLowerCase() === product.farmName.toLowerCase()
  );

  const reviewsCount = productReviews.length || product.reviewsCount;
  const avgRating =
    productReviews.length > 0
      ? (
          productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
        ).toFixed(1)
      : product.rating.toFixed(1);

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Top Bar */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => onNavigate('s-home')}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Back to Marketplace"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-4 h-4" />
              </motion.span>
            </TactileButton>
            <div className="min-w-0">
              <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
                {product.name}
              </h1>
              <p className="text-xs text-[#F8F6EF]/80 truncate">
                {product.farmName} · {product.location}
              </p>
            </div>
          </div>

          {onOpenQRScanner && (
            <TactileButton
              onClick={onOpenQRScanner}
              className="min-h-[48px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <Camera className="w-4 h-4 text-[#D99B36]" />
              </motion.span>
              <span>{isHindi ? 'स्कैन' : 'Scan'}</span>
            </TactileButton>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <div className="rounded-2xl bg-[var(--leaf-pale)] border border-[var(--border)] overflow-hidden relative h-56 sm:h-80 flex items-center justify-center">
              {photo && !imgFailed ? (
                <img
                  src={photo}
                  alt={product.name}
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-7xl select-none">{product.emoji}</span>
              )}
              <div className="absolute top-3 left-3 flex gap-2">
                {product.isOrganic && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#183D2A]/90 text-white text-xs font-bold">
                    {isHindi ? 'जैविक' : 'Organic'}
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-lg bg-[#D99B36] text-[#183D2A] text-xs font-bold">
                  {product.grade}
                </span>
              </div>
            </div>

            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-2">
              <h2 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'फसल विवरण' : 'Harvest Details'}
              </h2>
              <p className="text-sm text-[var(--text2)] leading-relaxed">{product.description}</p>
            </div>

            <PriceTrendChart product={product} />

            {/* Origin & Traceability */}
            <div className="bg-[var(--leaf-pale)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--leaf)] shrink-0" />
                  <span>{isHindi ? 'उत्पत्ति और गुणवत्ता' : 'Origin & Quality Record'}</span>
                </div>
                <span className="text-xs font-mono text-[var(--leaf)] font-bold shrink-0">
                  {product.harvestTime}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[var(--text2)]">
                <div>Farmer: <strong>{product.farmName}</strong></div>
                <div>Origin: <strong>{product.location}</strong></div>
                <div>Grade: <strong>{product.grade}</strong></div>
                <div>Trust Score: <strong>{product.vendorTrustScore || 96}%</strong></div>
              </div>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 pt-1">
                <TactileButton
                  onClick={() => onOpenOriginModal?.(product.id)}
                  className="min-h-[48px] px-4 rounded-xl bg-[var(--white)] border border-[var(--border)] text-sm font-bold text-[var(--text)] hover:bg-[var(--cream2)] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <ShieldCheck className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                  <span>{isHindi ? 'उत्पत्ति प्रमाणपत्र देखें' : 'Origin Certificate'}</span>
                </TactileButton>
                {onOpenQRScanner && (
                  <TactileButton
                    onClick={onOpenQRScanner}
                    className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Camera className="w-4 h-4 text-[#D99B36]" />
                    </motion.span>
                    <span>{isHindi ? 'बैच टैग स्कैन' : 'Scan Batch Tag'}</span>
                  </TactileButton>
                )}
              </div>
            </div>

            {/* Farmer Reviews */}
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-soil text-base font-bold text-[var(--text)] flex items-center gap-2">
                    <Star className="w-4 h-4 fill-[#D99B36] text-[#D99B36]" />
                    <span>{isHindi ? `समीक्षाएं (${reviewsCount})` : `Reviews (${reviewsCount})`}</span>
                  </h3>
                  <p className="text-xs text-[var(--text3)]">
                    {isHindi ? 'सत्यापित खरीदार प्रतिक्रिया' : 'Verified buyer feedback'}
                  </p>
                </div>
                <TactileButton
                  onClick={() => onOpenVendorReviews?.(product)}
                  className="min-h-[48px] px-3 rounded-xl text-xs font-bold text-[var(--leaf)] hover:bg-[var(--leaf-pale)] cursor-pointer shrink-0 flex items-center gap-1"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Star className="w-3.5 h-3.5 fill-[#D99B36] text-[#D99B36]" />
                  </motion.span>
                  <span>{isHindi ? 'सभी देखें' : 'See All'}</span>
                </TactileButton>
              </div>

              <div className="space-y-3">
                {productReviews.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--text)]">{rev.reviewerName}</span>
                        {rev.verifiedBuyer && (
                          <span className="text-xs text-[var(--leaf)] font-bold inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-[#D99B36] text-[#D99B36]' : 'text-[var(--border)]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[var(--text2)]">"{rev.comment}"</p>
                    <div className="flex items-center justify-between text-xs text-[var(--text3)]">
                      <span>{rev.reviewerLocation} · {rev.date}</span>
                      <TactileButton
                        onClick={() => onHelpfulClick(rev.id)}
                        className="min-h-[48px] px-3 rounded-xl inline-flex items-center gap-1.5 font-bold hover:text-[var(--leaf)] cursor-pointer"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </motion.span>
                        <span>{rev.helpfulCount}</span>
                      </TactileButton>
                    </div>
                  </div>
                ))}
              </div>

              <TactileButton
                onClick={() => onOpenVendorReviews?.(product)}
                className="w-full min-h-[48px] rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] border border-[#347A45]/25 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <MessageSquarePlus className="w-4 h-4" />
                </motion.span>
                <span>{isHindi ? 'किसान को रेटिंग दें' : 'Rate Farmer & Review'}</span>
              </TactileButton>
            </div>
          </div>

          {/* Right Column: Purchase Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-6 border border-[var(--border)] shadow-sm space-y-4 sm:space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--leaf)]">
                    {product.isFreshToday ? 'Fresh Harvest Lot' : 'Farmgate Stock'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text)]">
                    <Star className="w-4 h-4 fill-[#D99B36] text-[#D99B36]" />
                    <span className="tabular-nums">{avgRating}</span>
                  </span>
                </div>
                <h2 className="font-serif-soil text-2xl font-bold text-[var(--text)] mt-1">
                  {product.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-serif-soil text-3xl font-bold text-[var(--text)] tabular-nums">
                    ₹{product.pricePerKg}
                  </span>
                  <span className="text-sm text-[var(--text3)]">/ {product.unit}</span>
                </div>
              </div>

              {/* Farmer Card */}
              <TactileCard
                onClick={() => onOpenVendorReviews?.(product)}
                className="p-3.5 rounded-xl bg-[var(--cream2)] border border-[var(--border)] flex items-center justify-between gap-3 cursor-pointer hover:border-[#347A45]"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
                    <span className="truncate">{product.farmName}</span>
                    {product.farmerAadhaarVerified && (
                      <ShieldCheck className="w-4 h-4 text-[var(--leaf)] shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-[var(--text3)] flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{product.location}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text3)] shrink-0" />
              </TactileCard>

              {/* Stock & ETA */}
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)]">{isHindi ? 'उपलब्ध स्टॉक' : 'Stock'}</div>
                  <div className="font-serif-soil text-base font-bold text-[var(--text)] tabular-nums">
                    {product.availableKg} {product.unit}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)]">{isHindi ? 'अनुमानित समय' : 'Dispatch ETA'}</div>
                  <div className="font-serif-soil text-base font-bold text-[var(--amber-dark)] flex items-center justify-center gap-1 tabular-nums">
                    <Truck className="w-4 h-4" />
                    <span>{product.deliveryHours} hrs</span>
                  </div>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <TactileButton
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="min-h-[48px] min-w-[48px] rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Minus className="w-4 h-4" />
                    </motion.span>
                  </TactileButton>
                  <span className="font-serif-soil text-lg font-bold min-w-[44px] text-center tabular-nums">
                    {quantity}
                  </span>
                  <TactileButton
                    onClick={handleIncrement}
                    disabled={quantity >= product.availableKg}
                    aria-label="Increase quantity"
                    className="min-h-[48px] min-w-[48px] rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Plus className="w-4 h-4" />
                    </motion.span>
                  </TactileButton>
                </div>

                <div className="text-right">
                  <div className="text-xs text-[var(--text3)]">{isHindi ? 'कुल मूल्य' : 'Subtotal'}</div>
                  <div className="font-serif-soil text-xl font-bold text-[var(--leaf)] tabular-nums">
                    ₹{totalPrice}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <TactileButton
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onNavigate('s-cart');
                  }}
                  className="w-full min-h-[52px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-sm font-bold transition-colors cursor-pointer tabular-nums flex items-center justify-center gap-2"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <ShoppingCart className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>
                    {isHindi
                      ? `कार्ट में जोड़ें (${quantity} ${product.unit}) · ₹${totalPrice}`
                      : `Add ${quantity} ${product.unit} to Cart · ₹${totalPrice}`}
                  </span>
                </TactileButton>

                <TactileButton
                  onClick={() => onOpenFarmerChat(product.farmName)}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-[var(--border)] bg-[var(--cream2)] hover:bg-[var(--leaf-pale)] text-sm font-bold text-[var(--text)] cursor-pointer flex items-center justify-center gap-2"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <MessageSquarePlus className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                  <span>
                    {isHindi ? `${product.farmName.split(' ')[0]} से सीधी बात` : `Chat with ${product.farmName.split(' ')[0]}`}
                  </span>
                </TactileButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

