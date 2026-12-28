import React, { useState, useEffect, useRef } from 'react';
import { FiStar, FiCheckCircle, FiMessageSquare } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/components/context/TranslationContext';
import api from '@/api/axiosMiddleware';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function PropertyReviewsSection({ propertyId, propertyTitle }) {
  const t = useTranslation();
  const modalRef = useRef(null);
  const [reviews, setReviews] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [headline, setHeadline] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setReviews([]);
    if (!propertyId) return;
    let isMounted = true;
    fetch(`${getApiBaseUrl()}/v1/properties/${propertyId}/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!isMounted || !json) return;
        const apiReviews = json?.data?.data || json?.data || [];
        if (Array.isArray(apiReviews)) {
          const mapped = apiReviews.map((r) => ({
            id: r.id || Date.now(),
            reviewer_name: r.reviewer_name || 'Resident',
            rating: r.rating || 5,
            rating_location: r.rating_location || 5,
            rating_value: r.rating_value || 5,
            rating_amenities: r.rating_amenities || 5,
            headline: r.headline || 'Resident Feedback',
            review_text: r.review_text || '',
            created_at: r.created_at ? new Date(r.created_at).toLocaleDateString() : 'Recently',
            is_verified_buyer: [true, 1, '1'].includes(r.is_verified_buyer),
          }));
          setReviews(mapped);
        }
      })
      .catch(() => {
        // Retain initial reviews on network/proxy failure
      });

    return () => {
      isMounted = false;
    };
  }, [propertyId]);

  useEffect(() => {
    if (!showModal) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setShowModal(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const frame = requestAnimationFrame(() => {
      modalRef.current?.querySelector('button, input, textarea')?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !reviewText.trim()) {
      toast.error('Please fill in your name and review details.');
      return;
    }

    setSubmitting(true);
    try {
      if (!propertyId) throw new Error('Property information is missing.');
      const { data } = await api.post('/v1/properties/' + propertyId + '/reviews', {
        reviewer_name: name.trim(),
        reviewer_email: email.trim() || null,
        rating,
        rating_location: rating,
        rating_value: rating,
        rating_amenities: rating,
        headline: headline.trim() || null,
        review_text: reviewText.trim(),
      });
      if (data?.error || !data?.data?.id) {
        throw new Error(data?.message || 'Unable to submit your review.');
      }

      if (data.data.status === 'approved') {
        const review = data.data;
        setReviews((prev) => [{
          ...review,
          created_at: new Date(review.created_at).toLocaleDateString(),
          is_verified_buyer: [true, 1, '1'].includes(review.is_verified_buyer),
        }, ...prev]);
      }
      setShowModal(false);
      setName('');
      setEmail('');
      setHeadline('');
      setReviewText('');
      toast.success(data.message || 'Review submitted.');
    } catch (err) {
      toast.error(err?.message || 'Unable to submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = (
    reviews.reduce((acc, curr) => acc + curr.rating, 0) / (reviews.length || 1)
  ).toFixed(1);

  return (
    <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card">
      {/* Header & Overall Score */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-primary">
            <FiMessageSquare className="h-4 w-4" />
            <span>{t("communityFeedbackAndRatings") || "Community Feedback & Ratings"}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-foreground">{t("buyerAndResidentReviews") || "Buyer & Resident Reviews"}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("reviewsFor") || "Reviews for"} {propertyTitle || t("thisListing") || "this listing"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 rounded-xl bg-amber-500/15 px-3.5 py-2 border border-amber-500/30">
            <FiStar className="h-5 w-5 fill-amber-400 text-amber-400" />
            <span className="text-lg font-bold text-foreground">{reviews.length ? averageRating : '—'}</span>
            <span className="text-xs text-muted-foreground">({reviews.length} {t("reviews") || "reviews"})</span>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-soft-sm hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("writeAReview") || "Write a Review"}
          </button>
        </div>
      </div>

      {/* Reviews List */}
      <div className="mt-6 space-y-4">
        {reviews.map((rev) => (
          <div key={rev.id} className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs shrink-0">
                  {rev.reviewer_name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-bold text-foreground">{rev.reviewer_name}</span>
                    {rev.is_verified_buyer && (
                      <span className="flex items-center space-x-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                        <FiCheckCircle className="h-2.5 w-2.5" />
                        <span>{t("verifiedBuyer") || "Verified Buyer"}</span>
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground">{rev.created_at}</span>
                </div>
              </div>

              {/* Star Score */}
              <div className="flex items-center space-x-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FiStar
                    key={star}
                    className={`h-3.5 w-3.5 ${
                      star <= rev.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/40'
                    }`}
                  />
                ))}
              </div>
            </div>

            {rev.headline && (
              <h5 className="mt-2 text-xs font-bold text-foreground">{rev.headline}</h5>
            )}
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{rev.review_text}</p>
          </div>
        ))}
      </div>

      {/* Review Submission Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="write-review-modal-title"
            className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-soft-lg"
          >
            <h4 id="write-review-modal-title" className="text-base font-bold text-foreground">{t("writeAResidentReview") || "Write a Resident Review"}</h4>
            <p className="text-xs text-muted-foreground mt-1">
              Share your insights regarding location, pricing, and infrastructure quality.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Overall Rating
                </label>
                <div className="flex items-center space-x-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1 hover:scale-110 transition rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <FiStar
                        className={`h-6 w-6 ${
                          s <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-muted-foreground/40'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 ms-2">
                    {rating} Star{rating > 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. S. Narayanan"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Headline / Title
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Excellent gated community & amenities"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Detailed Experience
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Tell others about the neighborhood vibe, parking, maintenance, and water supply..."
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t("cancel") || "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-soft-sm hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {submitting ? (t("posting") || "Posting...") : (t("postReview") || "Post Review")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
