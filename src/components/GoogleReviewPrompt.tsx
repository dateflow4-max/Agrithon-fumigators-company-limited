import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star, X, CheckCircle2, Send, ExternalLink } from 'lucide-react';
import { getGoogleReviewDirectUrl } from '../data/agrithonData';

export interface UserGoogleReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface GoogleReviewPromptProps {
  onReviewSubmitted?: (review: UserGoogleReview) => void;
  forceOpenSignal?: number;
}

const GoogleGIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const GoogleReviewPrompt: React.FC<GoogleReviewPromptProps> = ({
  onReviewSubmitted,
  forceOpenSignal = 0,
}) => {
  const [visible, setVisible] = useState(false);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (forceOpenSignal > 0) {
      setSubmitted(false);
      setVisible(true);
    }
  }, [forceOpenSignal]);

  useEffect(() => {
    try {
      const dismissedThisSession = sessionStorage.getItem('agrithon_review_dismissed_session');
      if (dismissedThisSession === 'true') return;
    } catch {
      // Ignore storage failures
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 16000);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem('agrithon_review_dismissed_session', 'true');
    } catch {
      // Ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRating === 0) return;

    const newReview: UserGoogleReview = {
      id: `rev-${Date.now()}`,
      author: authorName.trim() || 'Verified Uganda Client',
      rating: selectedRating,
      comment: comment.trim() || 'Rated Agrithon Fumigators Company Limited.',
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('agrithon_google_reviews') || '[]');
      localStorage.setItem('agrithon_google_reviews', JSON.stringify([newReview, ...existing].slice(0, 20)));
      sessionStorage.setItem('agrithon_review_dismissed_session', 'true');
    } catch {
      // Ignore
    }

    onReviewSubmitted?.(newReview);
    setSubmitted(true);
  };

  const googleDirectUrl = getGoogleReviewDirectUrl();

  return (
    <>
      {/* Persistent Bottom-Left Stack: WhatsApp Outline Icon + Rate Us Button */}
      {!visible && (
        <div className="fixed bottom-5 left-4 sm:left-5 z-40 flex flex-col items-start gap-2">
          {/* Transparent Outline WhatsApp Icon without Green Circle Background */}
          <a
            href="https://wa.me/256787508162?text=Hello%20Agrithon%20Uganda%2C%20I%20would%20like%20to%20inquire%20about%20a%20site%20inspection."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#25D366] shadow-[0_8px_24px_rgba(0,0,0,0.16)] border border-black/10 hover:border-[#25D366] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
          >
            <svg className="w-5 h-5 fill-current text-[#25D366]" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
            </svg>
          </a>

          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setVisible(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white text-[#111111] shadow-[0_12px_32px_rgba(0,0,0,0.14)] border border-black/10 hover:border-[#111111] text-xs font-semibold transition-all cursor-pointer"
          >
            <GoogleGIcon />
            <span className="hidden sm:inline">Rate Us</span>
            <Star className="w-3.5 h-3.5 text-[#FBBC04] fill-[#FBBC04]" />
          </button>
        </div>
      )}

      {/* Centered Pop-Out Rate Us Modal With Blurred Backdrop (Auto-appears after 16 seconds) */}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleDismiss}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[380px] rounded-3xl bg-white text-[#111111] shadow-[0_28px_72px_rgba(0,0,0,0.28)] border border-black/10 p-6"
            >
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close rating prompt"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:text-[#111111] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {submitted ? (
                <div className="py-2 text-center space-y-3.5">
                  <div className="w-12 h-12 rounded-full bg-[#EEFF41] text-[#111111] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="text-base font-bold text-[#111111]">
                    Thank you for your {selectedRating}-star rating!
                  </div>
                  <a
                    href={googleDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <GoogleGIcon />
                    <span>Rate Us Directly on Google</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center gap-3 pr-8">
                    <div className="w-10 h-10 rounded-full bg-[#F7F7F8] border border-black/8 flex items-center justify-center shrink-0">
                      <GoogleGIcon />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#111111]">Rate Us</h3>
                      <p className="text-xs text-[#6B7280]">
                        How is your experience with Agrithon?
                      </p>
                    </div>
                  </div>

                  {/* Interactive 5-Star Rating Row */}
                  <div className="flex items-center justify-center gap-1.5 py-2 rounded-2xl bg-[#F7F7F8]">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoveredStar || selectedRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoveredStar(star)}
                          onMouseLeave={() => setHoveredStar(0)}
                          onClick={() => setSelectedRating(star)}
                          aria-label={`Rate ${star} out of 5 stars`}
                          className="p-1.5 rounded-xl hover:bg-white transition-transform active:scale-90 cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center"
                        >
                          <Star
                            className={`w-7 h-7 transition-colors ${
                              active ? 'text-[#FBBC04] fill-[#FBBC04]' : 'text-[#D1D5DB]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {selectedRating > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-2.5 overflow-hidden"
                    >
                      <input
                        type="text"
                        placeholder="Your name (optional)"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full rounded-xl bg-[#F7F7F8] border border-black/10 px-3 py-2.5 text-xs text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
                      />
                      <textarea
                        rows={2}
                        placeholder="Share a quick comment (optional)..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="w-full rounded-xl bg-[#F7F7F8] border border-black/10 px-3 py-2.5 text-xs text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111] resize-none"
                      />
                    </motion.div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    {selectedRating > 0 ? (
                      <button
                        type="submit"
                        className="flex-1 py-3 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Rate Us ({selectedRating}★)</span>
                      </button>
                    ) : (
                      <a
                        href={googleDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-3 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <GoogleGIcon />
                        <span>Rate Us</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="py-3 px-4 rounded-2xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111111] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Later
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
