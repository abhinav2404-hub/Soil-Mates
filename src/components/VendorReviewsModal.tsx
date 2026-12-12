import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Star,
  ShieldCheck,
  ThumbsUp,
  MessageSquarePlus,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { ProduceItem, VendorReview } from '../types';
import {
  BottomSheetModal,
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface VendorReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  produce: ProduceItem | null;
  reviews: VendorReview[];
  onAddReview: (review: Omit<VendorReview, 'id' | 'date' | 'helpfulCount'>) => void;
  onHelpfulClick: (reviewId: string) => void;
  onShowToast: (msg: string) => void;
}

const PRESET_REVIEW_TAGS = [
  'Super Fresh',
  'Zero Chemical Smell',
  'Authentic Taste',
  'Clean & Crisp',
  'Great Packing',
  'Prompt Delivery',
  'Direct from Farmer'
];

export const VendorReviewsModal: React.FC<VendorReviewsModalProps> = ({
  isOpen,
  onClose,
  produce,
  reviews,
  onAddReview,
  onHelpfulClick,
  onShowToast
}) => {
  const [filterStars, setFilterStars] = useState<number | 'all'>('all');
  const [isWritingReview, setIsWritingReview] = useState<boolean>(false);

  const [formRating, setFormRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [formName, setFormName] = useState<string>('Priya Sharma');
  const [formLocation, setFormLocation] = useState<string>('Arera Colony, Bhopal');
  const [formComment, setFormComment] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Super Fresh']);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const vendorReviews = produce
    ? reviews.filter(
        (r) =>
          r.produceId === produce.id ||
          r.farmerName.toLowerCase() === produce.farmName.toLowerCase()
      )
    : [];

  const displayReviews = vendorReviews.filter((r) => {
    if (filterStars === 'all') return true;
    return r.rating === filterStars;
  });

  const totalCount = vendorReviews.length || produce?.reviewsCount || 0;
  const avgRating = produce
    ? vendorReviews.length > 0
      ? (
          vendorReviews.reduce((sum, r) => sum + r.rating, 0) / vendorReviews.length
        ).toFixed(1)
      : produce.rating.toFixed(1)
    : '5.0';

  const ratingCounts = {
    5: vendorReviews.filter((r) => r.rating === 5).length,
    4: vendorReviews.filter((r) => r.rating === 4).length,
    3: vendorReviews.filter((r) => r.rating === 3).length,
    2: vendorReviews.filter((r) => r.rating === 2).length,
    1: vendorReviews.filter((r) => r.rating === 1).length
  };

  const getPercent = (count: number) => {
    if (vendorReviews.length === 0) return 0;
    return Math.round((count / vendorReviews.length) * 100);
  };

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!produce || isSubmitting) return;
    if (!formComment.trim()) {
      onShowToast('Please write a brief comment sharing your experience.');
      return;
    }

    setIsSubmitting(true);
    try {
      await Promise.resolve(
        onAddReview({
          produceId: produce.id,
          farmerName: produce.farmName,
          reviewerName: formName.trim() || 'Verified Consumer',
          reviewerLocation: formLocation.trim() || 'Madhya Pradesh',
          rating: formRating,
          comment: formComment.trim(),
          verifiedBuyer: true,
          tags: selectedTags
        })
      );

      onShowToast(`Thank you! Your ${formRating}-star review has been published.`);
      setFormComment('');
      setIsWritingReview(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheetModal
      isOpen={Boolean(isOpen && produce)}
      onClose={onClose}
      maxWidthClass="sm:max-w-lg"
      ariaLabel="Farmer reviews and trust score"
    >
      {produce && (
        <div className="bg-[var(--cream)] flex flex-col overflow-x-hidden">
          {/* Header */}
          <div className="p-4 bg-[#183D2A] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#347A45] flex items-center justify-center text-2xl shrink-0">
                {produce.emoji}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif-soil text-base font-bold text-white truncate">
                    {produce.farmName}
                  </h3>
                  <span className="bg-[#D99B36] text-[#183D2A] text-[10px] px-2 py-0.5 rounded font-bold flex items-center gap-1 shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>
                <p className="text-xs text-white/75 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3 h-3 text-[#D99B36] shrink-0" />
                  <span className="truncate">{produce.location}</span>
                </p>
              </div>
            </div>

            <TactileButton
              onClick={onClose}
              aria-label="Close farmer reviews"
              className="min-w-[48px] min-h-[48px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <X className="w-5 h-5" />
              </motion.span>
            </TactileButton>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4">
            {/* Trust Score & Overall Rating */}
            <TactileCard
              interactive={false}
              className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] shadow-xs space-y-3"
            >
              <div className="flex items-center gap-4">
                <div className="text-center shrink-0">
                  <div className="font-serif-soil text-3xl font-black text-[var(--text)] leading-none tabular-nums">
                    {avgRating}
                  </div>
                  <div className="flex items-center justify-center gap-0.5 my-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= Math.round(Number(avgRating))
                            ? 'fill-[#D99B36] text-[#D99B36]'
                            : 'text-[var(--border)]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-xs text-[var(--text3)] font-semibold tabular-nums">
                    {totalCount} Reviews
                  </div>
                </div>

                <div className="flex-1 pl-3 border-l border-[var(--border)] space-y-1.5 text-xs font-bold text-[var(--text3)] min-w-0">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = (ratingCounts as Record<number, number>)[stars];
                    const pct = getPercent(count);
                    return (
                      <div key={stars} className="flex items-center gap-2 tabular-nums">
                        <span className="w-5 text-right shrink-0">{stars}★</span>
                        <div className="flex-1 h-2 bg-[var(--cream2)] rounded-full overflow-hidden min-w-0">
                          <div
                            className="h-full bg-[#D99B36] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-9 text-right shrink-0">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border)] text-center tabular-nums">
                <div className="bg-[var(--leaf-pale)] rounded-xl p-2.5 border border-[#347A45]/20">
                  <div className="text-[var(--leaf2)] font-bold text-sm">
                    {produce.vendorTrustScore || 98}%
                  </div>
                  <div className="text-[11px] text-[var(--text3)] uppercase font-semibold truncate">
                    Trust
                  </div>
                </div>

                <div className="bg-[var(--cream2)] rounded-xl p-2.5 border border-[var(--border)]">
                  <div className="text-[var(--text)] font-bold text-sm">
                    {produce.repeatBuyerRate || 88}%
                  </div>
                  <div className="text-[11px] text-[var(--text3)] uppercase font-semibold truncate">
                    Repeat
                  </div>
                </div>

                <div className="bg-[var(--amber-pale)] rounded-xl p-2.5 border border-[#D99B36]/30">
                  <div className="text-[var(--amber-dark)] dark:text-[#F3C46D] font-bold text-sm">
                    {produce.totalBatchesSold || 290}+
                  </div>
                  <div className="text-[11px] text-[var(--text3)] uppercase font-semibold truncate">
                    Batches
                  </div>
                </div>
              </div>
            </TactileCard>

            {/* Write Review */}
            {!isWritingReview ? (
              <TactileButton
                onClick={() => setIsWritingReview(true)}
                className="w-full min-h-[48px] py-2.5 rounded-2xl bg-[#347A45] hover:bg-[#2a6539] text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <MessageSquarePlus className="w-4 h-4" />
                </motion.span>
                <span>Rate Farmer & Write a Review</span>
              </TactileButton>
            ) : (
              <form
                onSubmit={handleSubmitReview}
                className="bg-[var(--white)] rounded-2xl p-4 border border-[#347A45]/40 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-serif-soil text-base font-bold text-[var(--text)] flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-[#D99B36] text-[#D99B36]" />
                    <span>Your Farmer Review</span>
                  </h4>
                  <TactileButton
                    onClick={() => setIsWritingReview(false)}
                    className="min-h-[48px] px-3 text-sm text-[var(--text3)] hover:underline cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                      Cancel
                    </motion.span>
                  </TactileButton>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] mb-1">
                    Tap to Rate (1 to 5 Stars):
                  </label>
                  <div className="flex items-center gap-1 flex-wrap">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <TactileButton
                        key={star}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setFormRating(star)}
                        className="min-w-[48px] min-h-[48px] flex items-center justify-center cursor-pointer"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              star <= (hoverRating || formRating)
                                ? 'fill-[#D99B36] text-[#D99B36]'
                                : 'text-[var(--border)]'
                            }`}
                          />
                        </motion.span>
                      </TactileButton>
                    ))}
                    <span className="text-sm font-bold text-[var(--amber-dark)] dark:text-[#F3C46D] ml-1">
                      {formRating}.0 / 5.0
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] mb-1.5">
                    Highlights:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_REVIEW_TAGS.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <TactileButton
                          key={tag}
                          onClick={() => handleToggleTag(tag)}
                          className={`min-h-[48px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                            isSelected
                              ? 'bg-[#183D2A] text-white'
                              : 'bg-[var(--cream2)] text-[var(--text2)] border border-[var(--border)] hover:bg-[var(--leaf-pale)]'
                          }`}
                        >
                          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                            {tag}
                          </motion.span>
                        </TactileButton>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text3)] mb-1">
                    Your Review:
                  </label>
                  <textarea
                    rows={2}
                    value={formComment}
                    onChange={(e) => setFormComment(e.target.value)}
                    placeholder="Describe freshness, taste, packaging, or delivery..."
                    className="w-full text-sm p-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-[var(--text)] outline-none focus:border-[#347A45]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text3)] mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full min-h-[48px] text-sm px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-[var(--text)] outline-none focus:border-[#347A45]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--text3)] mb-1">
                      City / Area
                    </label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="w-full min-h-[48px] text-sm px-3 rounded-xl bg-[var(--cream)] border border-[var(--border)] text-[var(--text)] outline-none focus:border-[#347A45]"
                    />
                  </div>
                </div>

                <TactileButton
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] py-2.5 rounded-xl bg-[#347A45] hover:bg-[#2a6539] text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Star className="w-4 h-4 fill-[#D99B36] text-[#D99B36]" />
                  </motion.span>
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Review'}</span>
                </TactileButton>
              </form>
            )}

            {/* Review Filter Tabs */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="text-sm font-bold text-[var(--text)] tabular-nums truncate">
                Reviews ({displayReviews.length})
              </div>

              <div className="flex gap-1.5 shrink-0">
                {(['all', 5, 4] as const).map((starVal) => (
                  <TactileButton
                    key={starVal}
                    onClick={() => setFilterStars(starVal)}
                    className={`min-h-[48px] px-3.5 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                      filterStars === starVal
                        ? 'bg-[#183D2A] text-white'
                        : 'bg-[var(--cream2)] text-[var(--text2)] hover:bg-[var(--leaf-pale)]'
                    }`}
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                      {starVal === 'all' ? 'All' : `${starVal}★`}
                    </motion.span>
                  </TactileButton>
                ))}
              </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-2.5">
              {displayReviews.length === 0 ? (
                <div className="p-6 text-center text-sm text-[var(--text3)] bg-[var(--white)] rounded-2xl border border-[var(--border)]">
                  No reviews found for this filter. Be the first to share your experience!
                </div>
              ) : (
                displayReviews.map((rev) => (
                  <TactileCard
                    key={rev.id}
                    interactive={false}
                    className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] shadow-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-serif-soil text-sm font-bold text-[var(--text)]">
                            {rev.reviewerName}
                          </span>
                          {rev.verifiedBuyer && (
                            <span className="bg-[var(--leaf-pale)] text-[var(--leaf2)] text-[11px] px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Verified
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text3)]">
                          {rev.reviewerLocation} · {rev.date}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 bg-[var(--amber-pale)] border border-[#D99B36]/30 px-2 py-0.5 rounded-lg tabular-nums shrink-0">
                        <Star className="w-3 h-3 fill-[#D99B36] text-[#D99B36]" />
                        <span className="font-serif-soil font-extrabold text-xs text-[var(--amber-dark)] dark:text-[#F3C46D]">
                          {rev.rating}.0
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-[var(--text2)] leading-relaxed">
                      "{rev.comment}"
                    </p>

                    {rev.tags && rev.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {rev.tags.map((t, i) => (
                          <span
                            key={i}
                            className="bg-[var(--leaf-pale)] text-[var(--leaf2)] text-xs font-bold px-2 py-0.5 rounded-md"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-end pt-1.5 border-t border-[var(--border)]">
                      <TactileButton
                        onClick={() => onHelpfulClick(rev.id)}
                        className="min-h-[48px] text-xs font-bold text-[var(--text3)] hover:text-[var(--leaf2)] flex items-center gap-1.5 px-3 py-1 rounded-xl hover:bg-[var(--cream2)] cursor-pointer tabular-nums"
                      >
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </motion.span>
                        <span>Helpful ({rev.helpfulCount})</span>
                      </TactileButton>
                    </div>
                  </TactileCard>
                ))
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-3.5 bg-[var(--white)] border-t border-[var(--border)] flex justify-between items-center gap-2">
            <div className="text-xs text-[var(--text3)] truncate">
              Farmer direct ratings · SoilChain verified
            </div>
            <TactileButton
              onClick={onClose}
              className="min-h-[48px] px-5 py-2 rounded-xl bg-[#183D2A] hover:bg-[#23543B] text-white font-bold text-sm cursor-pointer shrink-0"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                Done
              </motion.span>
            </TactileButton>
          </div>
        </div>
      )}
    </BottomSheetModal>
  );
};
