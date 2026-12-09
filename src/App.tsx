import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import { X, Phone, Mail, MapPin, ArrowRight, ExternalLink } from 'lucide-react';
import { KineticSections } from './components/KineticSections';
import { InspectionModal } from './components/InspectionModal';
import { ProcessModal } from './components/ShowcaseModals';
import { GoogleReviewPrompt, UserGoogleReview } from './components/GoogleReviewPrompt';
import { AgrithonLogo } from './components/AgrithonLogo';
import { AgrithonChatbot } from './components/AgrithonChatbot';
import { BusinessLocationMap } from './components/BusinessLocationMap';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [inspectionModalOpen, setInspectionModalOpen] = useState(false);
  const [processModalOpen, setProcessModalOpen] = useState(false);
  const [activeServiceId, setActiveServiceId] = useState<string | undefined>('fumigation');
  const [activePlanId, setActivePlanId] = useState<string | undefined>('quarterly');
  const [userReviews, setUserReviews] = useState<UserGoogleReview[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const [reviewPromptSignal, setReviewPromptSignal] = useState(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('agrithon_google_reviews') || '[]');
      if (Array.isArray(saved)) {
        setUserReviews(
          saved.filter(
            (r) =>
              r &&
              typeof r.comment === 'string' &&
              !r.comment.startsWith('Rated Agrithon')
          )
        );
      }
    } catch {
      // Ignore storage read errors
    }

    const onScroll = () => setScrolled(window.scrollY > 36);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleBookInspection = (serviceId?: string, planId?: string) => {
    if (serviceId) setActiveServiceId(serviceId);
    if (planId) setActivePlanId(planId);
    setInspectionModalOpen(true);
  };

  const handleOpenProcess = (serviceId?: string) => {
    if (serviceId) setActiveServiceId(serviceId);
    setProcessModalOpen(true);
  };

  const handleReviewSubmitted = (review: UserGoogleReview) => {
    setUserReviews((prev) => [review, ...prev]);
  };

  const [copiedContact, setCopiedContact] = useState<string | null>(null);

  const handleCopyContact = (value: string, label: string) => {
    try {
      navigator.clipboard?.writeText(value);
    } catch {
      // Ignore clipboard failures in restricted sandboxes
    }
    setCopiedContact(label);
    window.setTimeout(() => setCopiedContact(null), 2200);
  };

  const scrollToSection = (href: string) => {
    setMenuOpen(false);
    const id = href.replace('#', '');
    if (!id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#111111] selection:bg-[#EEFF41] selection:text-[#111111]">
        {/* Top Scroll Progress Line */}
        <motion.div
          style={{ scaleX }}
          className="fixed top-0 left-0 right-0 h-[3px] bg-[#FF5A1F] origin-left z-50 pointer-events-none"
        />

        {/* Minimal Header: Logo Left + Collapsible Small-Line Menu Top-Right */}
        <header
          className={`sticky top-0 z-40 transition-all duration-300 border-b ${
            scrolled
              ? 'bg-white/85 backdrop-blur-lg border-black/8 shadow-[0_1px_0_rgba(0,0,0,0.04)]'
              : 'bg-white/95 border-black/5'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <button
              type="button"
              onClick={() => scrollToSection('#')}
              className="flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0 font-display cursor-pointer"
            >
              <AgrithonLogo size={34} dark />
              <span>Agrithon</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="w-10 h-10 rounded-full border border-black/10 bg-white hover:border-[#111111] flex flex-col items-center justify-center gap-1.5 text-[#111111] transition-colors cursor-pointer shrink-0"
            >
              {menuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <>
                  <span className="w-4 h-[1.75px] bg-[#111111] rounded-full block" />
                  <span className="w-4 h-[1.75px] bg-[#111111] rounded-full block" />
                  <span className="w-2.5 h-[1.75px] bg-[#111111] rounded-full block self-end mr-[11px]" />
                </>
              )}
            </button>
          </div>

          {/* Compact Corner Menu Drawer (Desktop + Mobile) */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-4 sm:right-6 top-[68px] w-[calc(100vw-32px)] sm:w-72 rounded-3xl bg-white border border-black/10 shadow-2xl p-4 space-y-1.5 z-50"
              >
                {[
                  { label: 'Services', href: '#services-showcase' },
                  { label: 'Before & After', href: '#soil-lab' },
                  { label: 'Agriculture & Agro Inputs', href: '#agro-inputs' },
                  { label: 'Site Inspections', href: '#inspections' },
                  { label: 'Uganda Contact', href: '#contact' },
                ].map((link) => (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => scrollToSection(link.href)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium text-[#111111] hover:bg-[#F7F7F8] transition-colors cursor-pointer text-left"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  </button>
                ))}

                <div className="pt-2 border-t border-black/8">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleBookInspection();
                    }}
                    className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Book Service
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Scroll-Choreographed Kinetic Showcase */}
        <KineticSections
          onBookInspection={handleBookInspection}
          onOpenProcess={handleOpenProcess}
          onOpenReviewPrompt={() => setReviewPromptSignal((prev) => prev + 1)}
          userReviews={userReviews}
        />

        {/* Compact Live Business Location Map Module */}
        <BusinessLocationMap />

        {/* Compact Multi-Row Editorial Footer */}
        <footer id="contact" className="bg-[#F7F7F8] border-t border-black/8 py-8 sm:py-10 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto space-y-5">
            {/* Row 1: Brand + Direct Contact Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-black/8">
              <div className="flex items-center gap-2.5 font-display text-base font-bold text-[#111111]">
                <AgrithonLogo size={30} dark />
                <span>Agrithon Fumigators Company Limited</span>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-[#4B5563]">
                <a
                  href="https://wa.me/256787508162?text=Hello%20Agrithon%20Uganda%2C%20I%20would%20like%20to%20inquire%20about%20a%20site%20inspection."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleCopyContact('+256 787 508162', 'Phone copied')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span className="tabular-nums">+256 787 508162</span>
                </a>
                <a
                  href="mailto:odongrichardsejjoba@gmail.com"
                  onClick={() => handleCopyContact('odongrichardsejjoba@gmail.com', 'Email copied')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>odongrichardsejjoba@gmail.com</span>
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('#location')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors cursor-pointer text-left"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>Gulu (Andrea Olal Rd) · Kampala · Tororo</span>
                </button>
                <a
                  href="https://www.facebook.com/p/Agrithon-fumigators-company-Ltd-100075973287364/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <svg className="w-4 h-4 text-[#1877F2] fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span className="text-xs font-medium text-[#111111]">Facebook</span>
                </a>
                <a
                  href="https://www.tiktok.com/@user81961946087576/photo/7488274423728868663"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <svg className="w-4 h-4 text-[#111111] fill-current" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.23-2.6 1.02-5.18 3.17-6.52 1.51-.94 3.34-1.3 5.07-1.01.03 1.46.01 2.92.02 4.38-1.08-.24-2.22-.05-3.14.54-.84.54-1.38 1.47-1.45 2.47-.08 1.12.38 2.22 1.25 2.89.87.69 2.01.91 3.08.6 1.07-.31 1.89-1.15 2.14-2.23.13-.57.17-1.16.16-1.74.02-5.35-.01-10.7.02-16.05z"/>
                  </svg>
                  <span className="text-xs font-medium text-[#111111]">TikTok</span>
                </a>
                {copiedContact && (
                  <span className="text-[11px] font-semibold text-[#16A34A]">
                    {copiedContact}
                  </span>
                )}
              </div>
            </div>

            {/* Row 2: Compact Horizontal Service & Inspection Links */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/8 text-xs text-[#4B5563]">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={() => handleOpenProcess('fumigation')} className="hover:text-[#111111] cursor-pointer">
                  Fumigation
                </button>
                <button type="button" onClick={() => handleOpenProcess('soil-testing')} className="hover:text-[#111111] cursor-pointer">
                  Soil Testing
                </button>
                <button type="button" onClick={() => handleOpenProcess('cleaning-cesspool')} className="hover:text-[#111111] cursor-pointer">
                  Cesspool Emptying
                </button>
                <button type="button" onClick={() => handleOpenProcess('veterinary')} className="hover:text-[#111111] cursor-pointer">
                  Veterinary Care
                </button>
                <button type="button" onClick={() => handleOpenProcess('agro-inputs')} className="hover:text-[#111111] cursor-pointer">
                  Agro Inputs
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={() => handleBookInspection(undefined, 'one-time')} className="hover:text-[#111111] cursor-pointer">
                  One-Time Visit
                </button>
                <button type="button" onClick={() => handleBookInspection(undefined, 'quarterly')} className="hover:text-[#111111] cursor-pointer">
                  Quarterly Plan
                </button>
                <button type="button" onClick={() => handleBookInspection(undefined, 'annual-enterprise')} className="hover:text-[#111111] cursor-pointer">
                  Enterprise Farms
                </button>
              </div>
            </div>

            {/* Row 3: Copyright & Scope Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#6B7280]">
              <span>© {new Date().getFullYear()} Agrithon Fumigators Company Limited.</span>
              <span>Formal Quotation Issued After Physical Site Inspection</span>
            </div>
          </div>
        </footer>

        {/* Interactive Site Inspection Booking Modal */}
        <InspectionModal
          isOpen={inspectionModalOpen}
          onClose={() => setInspectionModalOpen(false)}
          initialServiceId={activeServiceId}
          initialPlanId={activePlanId}
        />

        {/* Detailed Service Process Modal */}
        <ProcessModal
          isOpen={processModalOpen}
          onClose={() => setProcessModalOpen(false)}
          activeServiceId={activeServiceId}
          onBookService={(svcId) => handleBookInspection(svcId)}
        />

        {/* Delayed Google Star Review Prompt (bottom-left) */}
        <GoogleReviewPrompt
          onReviewSubmitted={handleReviewSubmitted}
          forceOpenSignal={reviewPromptSignal}
        />

        {/* Googly-Eyed AI Chatbot + WhatsApp Checkout (bottom-right) */}
        <AgrithonChatbot onOpenFullBooking={handleBookInspection} />
      </div>
    </MotionConfig>
  );
}
