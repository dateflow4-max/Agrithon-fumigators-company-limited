import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  Bug,
  FlaskConical,
  Sparkles,
  Stethoscope,
  Package,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Check,
  Compass,
  Layers,
  Star,
  ExternalLink,
} from 'lucide-react';
import {
  IMAGES,
  SERVICES,
  INSPECTION_PLANS,
  TRUSTED_SECTORS,
  MOSAIC_TILES,
  getGoogleReviewDirectUrl,
  getMediaObjectPosition,
} from '../data/agrithonData';
import type { UserGoogleReview } from './GoogleReviewPrompt';
import { StickyServicesDeck } from './StickyServicesDeck';
import { OrbitalPhysicsStage } from './OrbitalPhysicsStage';
import { BeforeAfterLivingSection } from './BeforeAfterLivingSection';

interface KineticSectionsProps {
  onBookInspection: (serviceId?: string, planId?: string) => void;
  onOpenProcess: (serviceId?: string) => void;
  onOpenReviewPrompt: () => void;
  userReviews: UserGoogleReview[];
}

const SERVICE_ICONS = [
  { id: 'fumigation', label: 'Fumigation', icon: Bug },
  { id: 'soil-testing', label: 'Soil Lab', icon: FlaskConical },
  { id: 'cleaning-cesspool', label: 'Sanitation', icon: Sparkles },
  { id: 'veterinary', label: 'Veterinary', icon: Stethoscope },
  { id: 'agro-inputs', label: 'Agro Inputs', icon: Package },
];

const LUXURY_EASE: [number, number, number, number] = [0.2, 0.7, 0.1, 1];

const SplitFadeWords: React.FC<{
  words: Array<{ text: string; muted?: boolean }>;
  className?: string;
  delayBase?: number;
  stagger?: number;
  immediate?: boolean;
}> = ({ words, className = '', delayBase = 0, stagger = 0.065, immediate = false }) => {
  return (
    <span className={className}>
      {words.map((w, idx) =>
        immediate ? (
          <motion.span
            key={`${w.text}-${idx}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: delayBase + idx * stagger,
              duration: 1.0,
              ease: LUXURY_EASE,
            }}
            className={`inline-block mr-[0.26em] ${w.muted ? 'text-[#9CA3AF] font-semibold' : ''}`}
          >
            {w.text}
          </motion.span>
        ) : (
          <motion.span
            key={`${w.text}-${idx}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              delay: delayBase + idx * stagger,
              duration: 0.85,
              ease: LUXURY_EASE,
            }}
            className={`inline-block mr-[0.26em] ${w.muted ? 'text-[#9CA3AF] font-semibold' : ''}`}
          >
            {w.text}
          </motion.span>
        )
      )}
    </span>
  );
};

const SlowFade: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}> = ({ children, delay = 0, className = '', immediate = false }) =>
  immediate ? (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 1.1, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  ) : (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay, duration: 0.9, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );

export const KineticSections: React.FC<KineticSectionsProps> = ({
  onBookInspection,
  onOpenProcess,
  onOpenReviewPrompt,
  userReviews,
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Hero repulsion hover index & rotating hero headlines
  const [hoveredHeroIdx, setHoveredHeroIdx] = useState<number | null>(null);
  const [heroHeadlineIdx, setHeroHeadlineIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroHeadlineIdx((prev) => (prev + 1) % 3);
    }, 5600);
    return () => window.clearInterval(timer);
  }, []);

  // Gateway active slide + mouse parallax + mode
  const [bannerIndex, setBannerIndex] = useState(0);
  const [bannerMode, setBannerMode] = useState<'field' | 'lab'>('field');
  const [gwParallax, setGwParallax] = useState({ x: 0, y: 0 });

  // Section 4 orbital selected service
  const [orbitalService, setOrbitalService] = useState<string>('fumigation');

  // Section 7 4-card carousel offset
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Section 8 dock spotlight active index
  const [dockActiveIndex, setDockActiveIndex] = useState(2);

  // Scroll-linked refs with spring smoothing
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroRaw } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroProgress = useSpring(heroRaw, { stiffness: 90, damping: 24, mass: 0.5 });
  const heroFanFactor = useTransform(heroProgress, [0, 0.7], [1, 1.24]);
  // Move cards slightly downward on scroll so they never cross up into the curved upper hero barrier
  const heroLift = useTransform(heroProgress, [0, 0.8], [0, 14]);

  const arcSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: arcRaw } = useScroll({
    target: arcSectionRef,
    offset: ['start end', 'center center'],
  });
  const arcSpread = useSpring(arcRaw, { stiffness: 95, damping: 24, mass: 0.5 });

  const mosaicRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: mosaicRaw } = useScroll({
    target: mosaicRef,
    offset: ['start end', 'end start'],
  });
  const mosaicSmooth = useSpring(mosaicRaw, { stiffness: 90, damping: 24 });
  const mosaicUp = useTransform(mosaicSmooth, [0, 1], [34, -34]);
  const mosaicDown = useTransform(mosaicSmooth, [0, 1], [-34, 34]);
  const mosaicUpMobile = useTransform(mosaicSmooth, [0, 1], [14, -14]);
  const mosaicDownMobile = useTransform(mosaicSmooth, [0, 1], [-14, 14]);

  const dockRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: dockRaw } = useScroll({
    target: dockRef,
    offset: ['start end', 'center center'],
  });
  const dockSmooth = useSpring(dockRaw, { stiffness: 95, damping: 24 });
  const spotlightScale = useTransform(dockSmooth, [0.1, 0.85], [0.78, 1]);
  const spotlightFlankOpacity = useTransform(dockSmooth, [0.2, 0.85], [0.18, 0.85]);

  const bannerSlides = [
    {
      serviceId: 'fumigation',
      title: 'Structural & Crop Fumigation',
      image: IMAGES.termitesMagnifier,
      videoUrl: IMAGES.fieldSprayVideo,
      tag: '@fumigation.ug',
      metricLabel: 'Zero Pest Tolerance Protocol',
      metricPercent: '92%',
    },
    {
      serviceId: 'soil-testing',
      title: 'Precision Soil Core Lab',
      image: IMAGES.soilScience,
      tag: '@soil-lab.ug',
      metricLabel: 'NPK & pH Laboratory Analysis',
      metricPercent: '94%',
    },
    {
      serviceId: 'cleaning-cesspool',
      title: 'Cesspool Vacuum & Sanitation',
      image: IMAGES.sanitationClean,
      videoUrl: IMAGES.cockroachVideo,
      tag: '@sanitation.ug',
      metricLabel: 'Rapid Dispatch Exhauster Fleet',
      metricPercent: '88%',
    },
    {
      serviceId: 'veterinary',
      title: 'Livestock Veterinary Care',
      image: IMAGES.vetPortrait,
      tag: '@vetcare.ug',
      metricLabel: 'Herd Health & Biosecurity',
      metricPercent: '90%',
    },
    {
      serviceId: 'agro-inputs',
      title: 'Certified Agro Inputs',
      image: IMAGES.agroFlatlay,
      tag: '@agroinputs.ug',
      metricLabel: 'Genuine Seeds & Fertilizers',
      metricPercent: '95%',
    },
  ];

  const activeBannerSlide = bannerSlides[bannerIndex];

  const defaultReviews: UserGoogleReview[] = [
    {
      id: 'default-1',
      author: 'Dr. Kamau Ssemogerere',
      rating: 5,
      comment:
        'Agrithon eliminated persistent termites across our Kampala warehouse in one coordinated inspection and treatment.',
      createdAt: '2026-10-12',
    },
    {
      id: 'default-2',
      author: 'Sarah Namukasa',
      rating: 5,
      comment:
        'Their soil lab pinpointed exact pH and nutrient deficits on our Wakiso farm—our maize yield rose noticeably.',
      createdAt: '2026-11-04',
    },
    {
      id: 'default-3',
      author: 'Eng. Ronald Mugisha',
      rating: 5,
      comment:
        'Prompt cesspool desludging and spotless estate sanitization. Reliable, polite team every time.',
      createdAt: '2026-11-28',
    },
  ];

  const visibleReviews = [...userReviews, ...defaultReviews].slice(0, 3);

  const handleGatewayMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setGwParallax({ x: x * -16, y: y * -16 });
  };

  return (
    <main className="bg-white text-[#111111] overflow-x-clip">
      {/* =====================================================================
          1. HERO: CLOUDY CURVED MASK + ROTATING HEADLINES + INDIVIDUAL FLOWING CARDS
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative overflow-x-clip pb-12 sm:pb-16"
      >
        {/* Upper Cloudy Backdrop Matching Each Hero Slide Cleanly Without Any Cutout Pillarboxes */}
        <div className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 min-h-[360px] sm:min-h-[450px] flex flex-col justify-center px-4 sm:px-6 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-[#F8FAFC]">
            <AnimatePresence mode="wait">
              {heroHeadlineIdx === 0 && (
                <motion.div
                  key="hero-bg-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.9 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: LUXURY_EASE }}
                  className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#F4F6F8] to-[#FFFFFF]"
                >
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                    style={
                      isMobile
                        ? undefined
                        : {
                            WebkitMaskImage:
                              'linear-gradient(to right, transparent 0%, black 22%, black 78%, transparent 100%)',
                            maskImage:
                              'linear-gradient(to right, transparent 0%, black 22%, black 78%, transparent 100%)',
                          }
                    }
                    className="w-full sm:w-[560px] h-full object-cover object-[50%_26%]"
                  >
                    <source src={IMAGES.heroProtectVideo} type="video/mp4" />
                  </video>
                </motion.div>
              )}

              {heroHeadlineIdx === 1 && (
                <motion.div
                  key="hero-bg-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.95 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: LUXURY_EASE }}
                  className="absolute inset-0"
                >
                  <img
                    src={IMAGES.noSharedSpacePests}
                    alt="Living room pests on sofa"
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[48%_62%]"
                  />
                </motion.div>
              )}

              {heroHeadlineIdx === 2 && (
                <motion.div
                  key="hero-bg-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.95 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: LUXURY_EASE }}
                  className="absolute inset-0 bg-[#630b16]"
                >
                  <img
                    src={IMAGES.mosquitoBehindBars}
                    alt="Malaria mosquito behind bars"
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[50%_42%]"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Soft translucent cloud veil centered behind headline & CTA for effortless legibility */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 75% 75% at 50% 45%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.78) 55%, rgba(255,255,255,0.2) 100%)',
              }}
            />
          </div>

          {/* Convex Curved White Mask Edge Matching Sketch */}
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 w-full h-12 sm:h-16 pointer-events-none z-10"
          >
            <path
              d="M0,118 C380,10 1060,10 1440,118 L1440,120 L0,120 Z"
              fill="#FFFFFF"
            />
          </svg>

          <div className="relative z-20 max-w-3xl mx-auto text-center space-y-6">
            <div className="min-h-[120px] sm:min-h-[156px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {heroHeadlineIdx === 0 && (
                  <motion.h1
                    key="hero-h1-0"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.75, ease: LUXURY_EASE }}
                    className="text-[34px] sm:text-6xl lg:text-[64px] font-bold tracking-[-0.035em] leading-[1.08] text-[#111111]"
                    style={{ textWrap: 'balance' }}
                  >
                    A partner <span className="text-[#9CA3AF] font-semibold">to protect</span> every{' '}
                    <span className="text-[#9CA3AF] font-semibold">home &amp;</span> facility.
                  </motion.h1>
                )}

                {heroHeadlineIdx === 1 && (
                  <motion.h1
                    key="hero-h1-1"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.75, ease: LUXURY_EASE }}
                    className="text-[34px] sm:text-6xl lg:text-[64px] font-bold tracking-[-0.035em] leading-[1.08] text-[#111111] flex flex-col items-center gap-3"
                    style={{ textWrap: 'balance' }}
                  >
                    <span>
                      No shared <span className="text-[#9CA3AF] font-semibold">space with</span> pests.
                    </span>
                  </motion.h1>
                )}

                {heroHeadlineIdx === 2 && (
                  <motion.h1
                    key="hero-h1-2"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.75, ease: LUXURY_EASE }}
                    className="text-[36px] sm:text-6xl lg:text-[66px] font-bold tracking-[-0.035em] leading-[1.08] text-[#111111]"
                    style={{ textWrap: 'balance' }}
                  >
                    Behind <span className="text-[#FF5A1F]">bars.</span>
                  </motion.h1>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Individual Separated Flowing 4:5 Service Cards Strictly Below Curved Barrier */}
        <div className="relative z-30 max-w-xl mx-auto text-center px-4 -mt-2 sm:-mt-3 mb-6 sm:mb-8">
          <SlowFade immediate delay={0.4} className="flex justify-center">
            <button
              type="button"
              onClick={() => onBookInspection('fumigation')}
              className="min-h-[46px] inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              <span>Book Service</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </SlowFade>
        </div>

        <motion.div
          style={{ y: heroLift }}
          onMouseLeave={() => setHoveredHeroIdx(null)}
          className="relative mt-2 sm:mt-4 px-3 sm:px-6 max-w-6xl mx-auto h-[185px] sm:h-[265px] flex items-center justify-center select-none z-20"
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {SERVICES.map((svc, idx) => (
              <HeroFanCard
                key={svc.id}
                service={svc}
                idx={idx}
                hoveredIdx={hoveredHeroIdx}
                isMobile={isMobile}
                fanFactor={heroFanFactor}
                onHoverStart={() => setHoveredHeroIdx(idx)}
                onSelect={() => onOpenProcess(svc.id)}
              />
            ))}
          </div>
        </motion.div>
      </section>

      {/* =====================================================================
          2. STEP-THROUGH SERVICES DECK
         ===================================================================== */}
      <StickyServicesDeck
        onBookInspection={(id) => onBookInspection(id)}
        onOpenProcess={onOpenProcess}
      />

      {/* =====================================================================
          3. GATEWAY TO PEST-FREE LIVING — EXPANDING CLIP-PATH SHOWCASE
         ===================================================================== */}
      <section className="pt-14 pb-6 sm:pt-20 sm:pb-10 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <h2
            className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] text-[#111111]"
            style={{ textWrap: 'balance' }}
          >
            <SplitFadeWords
              words={[
                { text: 'Gateway' },
                { text: 'to' },
                { text: 'pest-free', muted: true },
                { text: 'living.' },
              ]}
            />
          </h2>
        </div>

        <motion.div
          initial={{ clipPath: 'inset(12% 8% 12% 8% round 36px)', opacity: 0.8 }}
          whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.2, ease: LUXURY_EASE }}
          onMouseMove={handleGatewayMouseMove}
          onMouseLeave={() => setGwParallax({ x: 0, y: 0 })}
          className="relative rounded-[28px] overflow-hidden bg-[#121212] grid sm:grid-cols-12 h-[440px] sm:h-[510px] shadow-2xl border border-black/8"
        >
          {/* Desktop Left Architectural Info & Control Panel (Prevents Over-Video Pillarboxes & Clutter) */}
          <div className="hidden sm:flex sm:col-span-5 flex-col justify-between p-8 bg-[#121212] text-white relative z-20">
            <div className="inline-flex items-center self-start gap-1.5 bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setBannerMode('field');
                  setBannerIndex(0);
                }}
                className={`px-3.5 h-9 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  bannerMode === 'field'
                    ? 'bg-[#FF5A1F] text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Bug className="w-3.5 h-3.5" />
                <span>Field</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerMode('lab');
                  setBannerIndex(1);
                }}
                className={`px-3.5 h-9 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  bannerMode === 'lab'
                    ? 'bg-[#FF5A1F] text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Soil Lab</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
                  {activeBannerSlide.title}
                </h3>
                <p className="text-sm text-white/70 mt-1.5">{activeBannerSlide.metricLabel}</p>
              </div>

              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden max-w-xs">
                <motion.div
                  key={`bar-${activeBannerSlide.serviceId}`}
                  initial={{ width: '0%' }}
                  whileInView={{ width: activeBannerSlide.metricPercent }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 1.0, ease: LUXURY_EASE }}
                  className="h-full bg-[#EEFF41] rounded-full"
                />
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenProcess(activeBannerSlide.serviceId)}
                  className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white hover:bg-[#EEFF41] text-[#111111] text-xs font-semibold shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Inspect Process</span>
                </button>
                <button
                  type="button"
                  aria-label="Previous gateway highlight"
                  onClick={() =>
                    setBannerIndex((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length)
                  }
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next gateway highlight"
                  onClick={() => setBannerIndex((prev) => (prev + 1) % bannerSlides.length)}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Stage on Desktop / Full-Bleed Edge-to-Edge Stage on Mobile */}
          <div className="relative sm:col-span-7 h-full overflow-hidden bg-[#121212]">
            <motion.div
              key={activeBannerSlide.serviceId}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: LUXURY_EASE }}
              style={{
                transform: isMobile
                  ? undefined
                  : `translate3d(${gwParallax.x * 0.5}px, ${gwParallax.y * 0.5}px, 0) scale(1.01)`,
              }}
              className="absolute inset-0 transition-transform duration-300 ease-out"
            >
              {activeBannerSlide.videoUrl ? (
                <video
                  key={activeBannerSlide.videoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={activeBannerSlide.image}
                  className={`w-full h-full object-cover ${getMediaObjectPosition(
                    activeBannerSlide.videoUrl
                  )}`}
                >
                  <source src={activeBannerSlide.videoUrl} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={activeBannerSlide.image}
                  alt={activeBannerSlide.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${getMediaObjectPosition(
                    activeBannerSlide.image
                  )}`}
                />
              )}
            </motion.div>

            {/* Subtle Seamless Seam Blend on Desktop Left + Mobile Controls Gradient */}
            <div className="hidden sm:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#121212] to-transparent pointer-events-none" />
            <div className="sm:hidden absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

            {/* Mobile-only Controls */}
            <div className="sm:hidden absolute top-4 left-4 z-20 flex gap-1.5 bg-white/95 backdrop-blur-md p-1 rounded-xl shadow-md">
              <button
                type="button"
                onClick={() => {
                  setBannerMode('field');
                  setBannerIndex(0);
                }}
                aria-label="Field Services"
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  bannerMode === 'field' ? 'bg-[#111111] text-white' : 'text-[#6B7280]'
                }`}
              >
                <Bug className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerMode('lab');
                  setBannerIndex(1);
                }}
                aria-label="Soil Lab"
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  bannerMode === 'lab' ? 'bg-[#111111] text-white' : 'text-[#6B7280]'
                }`}
              >
                <FlaskConical className="w-4 h-4" />
              </button>
            </div>

            <div className="sm:hidden absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenProcess(activeBannerSlide.serviceId)}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#111111] text-xs font-semibold shadow-md cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{activeBannerSlide.title}</span>
              </button>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous gateway highlight"
                  onClick={() =>
                    setBannerIndex((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length)
                  }
                  className="w-9 h-9 rounded-full bg-white/95 text-[#111111] flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next gateway highlight"
                  onClick={() => setBannerIndex((prev) => (prev + 1) % bannerSlides.length)}
                  className="w-9 h-9 rounded-full bg-white/95 text-[#111111] flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trusted Across Uganda Strip */}
        <div className="pt-12 space-y-5">
          <SlowFade className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Trusted <span className="text-[#9CA3AF]">across Uganda.</span>
            </h3>
            <button
              type="button"
              onClick={() => onBookInspection()}
              className="text-xs font-semibold text-[#111111] hover:text-[#FF5A1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>Request Commercial Audit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </SlowFade>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-black/6">
            {TRUSTED_SECTORS.map((sector, idx) => (
              <motion.button
                key={sector}
                type="button"
                onClick={() => onBookInspection()}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06, duration: 0.65, ease: LUXURY_EASE }}
                className="py-3 text-center text-[11px] sm:text-xs font-mono tracking-wider text-[#6B7280] hover:text-[#111111] font-semibold transition-colors cursor-pointer"
              >
                {sector}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. MOVING NON-INTERACTIVE INLINE THUMBNAILS + RAINBOW ARC + ORBITAL PHYSICS
         ===================================================================== */}
      <section ref={arcSectionRef} className="pt-8 pb-14 sm:pt-12 sm:pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.85, ease: LUXURY_EASE }}
          className="relative max-w-4xl mx-auto text-center py-4"
        >
          <div className="text-xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.025em] leading-[1.45] text-[#111111]">
            Whether you&apos;re protecting a{' '}
            <span className="text-[#9CA3AF]">home</span>{' '}
            <motion.img
              src={IMAGES.fumigationMacro}
              alt="Home fumigation"
              referrerPolicy="no-referrer"
              animate={{ y: [-4, 4, -4], rotate: [-4, 4, -4] }}
              transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
              className="inline-block w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover align-middle mx-1 border border-black/10 shadow-sm pointer-events-none select-none"
            />{' '}
            or managing{' '}
            <span className="text-[#9CA3AF]">farmland</span>{' '}
            <motion.img
              src={IMAGES.soilScience}
              alt="Soil sampling"
              referrerPolicy="no-referrer"
              animate={{ y: [4, -4, 4], rotate: [3, -4, 3] }}
              transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut' }}
              className="inline-block w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover align-middle mx-1 border border-black/10 shadow-sm pointer-events-none select-none"
            />{' '}
            Agrithon connects you to{' '}
            <span className="text-[#9CA3AF]">certified science</span>{' '}
            <motion.img
              src={IMAGES.vetPortrait}
              alt="Veterinary care"
              referrerPolicy="no-referrer"
              animate={{ y: [-3, 5, -3], rotate: [-3, 5, -3] }}
              transition={{ repeat: Infinity, duration: 5.8, ease: 'easeInOut' }}
              className="inline-block w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover align-middle mx-1 border border-black/10 shadow-sm pointer-events-none select-none"
            />{' '}
            &amp; sanitation.
          </div>
        </motion.div>

        {/* Scroll-Driven 180-Degree Rainbow Arc Fan */}
        <div className="relative h-[220px] sm:h-[290px] my-6 sm:my-10 flex items-center justify-center overflow-hidden">
          {SERVICES.map((svc, idx) => (
            <ArcCard
              key={svc.id}
              service={svc}
              offset={idx - 2}
              isMobile={isMobile}
              progress={arcSpread}
              onSelect={() => onOpenProcess(svc.id)}
            />
          ))}
        </div>

        {/* Centered Orbital Physics Showcase (Removed Commercial / Farms & Homes Browser Panel) */}
        <div className="max-w-3xl mx-auto pt-10 space-y-6 text-center">
          <div className="space-y-3">
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-tight text-[#111111]"
              style={{ textWrap: 'balance' }}
            >
              <SplitFadeWords
                words={[
                  { text: 'Our' },
                  { text: 'vision' },
                  { text: 'for', muted: true },
                  { text: 'every' },
                  { text: 'Uganda', muted: true },
                  { text: 'property.' },
                ]}
              />
            </h2>
            <button
              type="button"
              onClick={() => onBookInspection(orbitalService)}
              className="min-h-[40px] text-xs font-semibold text-[#111111] hover:text-[#FF5A1F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>
                Book Inspection for {SERVICES.find((s) => s.id === orbitalService)?.shortTitle}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <OrbitalPhysicsStage
            selectedService={orbitalService}
            onSelectService={setOrbitalService}
            isMobile={isMobile}
          />
        </div>

        {/* Continuous Horizontal Strip of Square Field Thumbnails */}
        <div className="mt-12 overflow-hidden py-2">
          <div className="animate-marquee-left gap-3 sm:gap-4">
            {[...MOSAIC_TILES, ...MOSAIC_TILES].map((tile, idx) => (
              <button
                key={`strip-${idx}`}
                type="button"
                onClick={() => onOpenProcess(tile.serviceId)}
                aria-label={tile.label}
                className="w-16 h-16 sm:w-22 sm:h-22 rounded-2xl overflow-hidden border border-black/8 shrink-0 shadow-sm cursor-pointer hover:border-[#FF5A1F] transition-colors"
              >
                <img
                  src={tile.src}
                  alt={tile.label}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${getMediaObjectPosition(tile.src)}`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. SCATTERED PARALLAX MOSAIC (EXACT DESKTOP PARITY ON MOBILE TOO)
         ===================================================================== */}
      <section ref={mosaicRef} className="py-12 sm:py-24 px-2 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-6 gap-1.5 sm:gap-4 items-center">
          <motion.div
            style={{ y: isMobile ? mosaicUpMobile : mosaicUp }}
            className="space-y-1.5 sm:space-y-4"
          >
            <MosaicTile tile={MOSAIC_TILES[0]} onSelect={onOpenProcess} />
            <MosaicTile tile={MOSAIC_TILES[1]} onSelect={onOpenProcess} />
          </motion.div>
          <motion.div
            style={{ y: isMobile ? mosaicDownMobile : mosaicDown }}
            className="space-y-1.5 sm:space-y-4 pt-4 sm:pt-12"
          >
            <MosaicTile tile={MOSAIC_TILES[2]} onSelect={onOpenProcess} />
          </motion.div>

          <div className="col-span-2 text-center py-2 sm:py-8 px-1 sm:px-4 space-y-2.5 sm:space-y-5">
            <h2
              className="text-[13px] min-[390px]:text-[15px] sm:text-3xl md:text-4xl lg:text-[44px] font-bold tracking-[-0.03em] leading-[1.08] text-[#111111]"
              style={{ textWrap: 'balance' }}
            >
              <SplitFadeWords
                words={[
                  { text: 'You' },
                  { text: 'will' },
                  { text: 'find' },
                  { text: 'protection', muted: true },
                  { text: 'across' },
                  { text: 'Uganda' },
                ]}
              />
            </h2>
            <button
              type="button"
              onClick={() => onBookInspection()}
              className="px-2.5 py-1.5 text-[9px] min-[390px]:text-[10px] sm:min-h-[44px] sm:px-6 sm:py-2.5 sm:text-xs rounded-full bg-[#111111] hover:bg-[#FF5A1F] text-white font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Book Inspection
            </button>
          </div>

          <motion.div
            style={{ y: isMobile ? mosaicDownMobile : mosaicDown }}
            className="space-y-1.5 sm:space-y-4 pb-3 sm:pb-10"
          >
            <MosaicTile tile={MOSAIC_TILES[3]} onSelect={onOpenProcess} />
          </motion.div>
          <motion.div
            style={{ y: isMobile ? mosaicUpMobile : mosaicUp }}
            className="space-y-1.5 sm:space-y-4"
          >
            <MosaicTile tile={MOSAIC_TILES[4]} onSelect={onOpenProcess} />
            <MosaicTile tile={MOSAIC_TILES[5]} onSelect={onOpenProcess} />
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          6. STICKY SCROLL-PINNED BEFORE & AFTER LIVING ROOM WIPE (#soil-lab)
         ===================================================================== */}
      <BeforeAfterLivingSection onBookInspection={onBookInspection} />

      {/* =====================================================================
          7. 4-CARD HORIZONTAL CAROUSEL (#agro-inputs)
         ===================================================================== */}
      <section
        id="agro-inputs"
        className="py-16 sm:py-22 px-4 sm:px-6 max-w-7xl mx-auto border-t border-black/6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 sm:mb-10">
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111111]"
            style={{ textWrap: 'balance' }}
          >
            <SplitFadeWords
              words={[
                { text: 'Solutions' },
                { text: 'for', muted: true },
                { text: 'Every', muted: true },
                { text: 'Acre', muted: true },
              ]}
            />
          </h2>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous carousel item"
              onClick={() =>
                setCarouselIndex((prev) => (prev - 1 + SERVICES.length) % SERVICES.length)
              }
              className="w-10 h-10 rounded-full border border-black/12 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next carousel item"
              onClick={() => setCarouselIndex((prev) => (prev + 1) % SERVICES.length)}
              className="w-10 h-10 rounded-full border border-black/12 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onBookInspection('agro-inputs')}
              className="min-h-[42px] px-5 py-2.5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Book Visit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {[0, 1, 2, 3].map((slot) => {
            const svc = SERVICES[(carouselIndex + slot) % SERVICES.length];
            return (
              <motion.div
                key={`${svc.id}-carousel-${slot}`}
                whileHover={{ y: -6 }}
                onClick={() => onOpenProcess(svc.id)}
                className="rounded-2xl overflow-hidden bg-white border border-black/8 shadow-sm cursor-pointer group flex flex-col"
              >
                <div className="h-52 sm:h-56 overflow-hidden relative bg-[#F3F4F6]">
                  {svc.videoUrl ? (
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      poster={svc.image}
                      className={`w-full h-full object-cover ${getMediaObjectPosition(
                        svc.videoUrl
                      )} origin-top group-hover:scale-105 transition-transform duration-300`}
                    >
                      <source src={svc.videoUrl} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={svc.image}
                      alt={svc.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${getMediaObjectPosition(
                        svc.image
                      )} origin-top group-hover:scale-105 transition-transform duration-300`}
                    />
                  )}
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#111111]">{svc.shortTitle}</div>
                    <div className="text-xs text-[#6B7280] mt-0.5">{svc.highlights[0]}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111111] shrink-0 transition-colors" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          8. SCROLL DOCK-TO-SPOTLIGHT MORPH GRID
         ===================================================================== */}
      <section ref={dockRef} className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col items-center space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 p-2 rounded-2xl bg-[#F3F4F6] border border-black/8">
            {SERVICE_ICONS.map((item, idx) => {
              const Icon = item.icon;
              const active = dockActiveIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDockActiveIndex(idx)}
                  aria-label={item.label}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FF5A1F] text-white scale-110 shadow-lg shadow-[#FF5A1F]/30'
                      : 'bg-white text-[#111111] hover:bg-[#111111] hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-center">
          <motion.div
            style={{ opacity: spotlightFlankOpacity }}
            className="hidden md:grid grid-cols-2 gap-4"
          >
            <button
              type="button"
              onClick={() => onOpenProcess('fumigation')}
              aria-label="Inspect Fumigation Service"
              className="h-44 rounded-2xl overflow-hidden cursor-pointer group"
            >
              <img
                src={IMAGES.fumigationField}
                alt="Fumigation field team"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${getMediaObjectPosition(
                  IMAGES.fumigationField
                )} group-hover:scale-105 transition-transform duration-300`}
              />
            </button>
            <button
              type="button"
              onClick={() => onOpenProcess('soil-testing')}
              aria-label="Inspect Soil Testing Service"
              className="h-44 rounded-2xl overflow-hidden mt-8 cursor-pointer group"
            >
              <img
                src={IMAGES.soilField}
                alt="Soil sampling"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
            </button>
          </motion.div>

          <motion.div
            key={SERVICES[dockActiveIndex].id}
            style={{ scale: isMobile ? 1 : spotlightScale }}
            className="relative rounded-3xl overflow-hidden h-[360px] sm:h-[400px] shadow-2xl border border-black/10 group cursor-pointer"
            onClick={() => onBookInspection(SERVICES[dockActiveIndex].id)}
          >
            {SERVICES[dockActiveIndex].videoUrl ? (
              <video
                key={SERVICES[dockActiveIndex].videoUrl}
                autoPlay
                muted
                loop
                playsInline
                poster={SERVICES[dockActiveIndex].image}
                className={`w-full h-full object-cover ${getMediaObjectPosition(
                  SERVICES[dockActiveIndex].videoUrl!
                )} origin-top group-hover:scale-105 transition-transform duration-500`}
              >
                <source src={SERVICES[dockActiveIndex].videoUrl} type="video/mp4" />
              </video>
            ) : (
              <img
                src={SERVICES[dockActiveIndex].image}
                alt={SERVICES[dockActiveIndex].title}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${getMediaObjectPosition(
                  SERVICES[dockActiveIndex].image
                )} origin-top group-hover:scale-105 transition-transform duration-500`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white space-y-1.5">
              <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                {SERVICES[dockActiveIndex].title}
              </h3>
              <p className="text-xs text-white/85 line-clamp-1">
                {SERVICES[dockActiveIndex].tagline}
              </p>
              <div className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#EEFF41]">
                <span>Book Site Inspection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </motion.div>

          <motion.div
            style={{ opacity: spotlightFlankOpacity }}
            className="hidden md:grid grid-cols-2 gap-4"
          >
            <button
              type="button"
              onClick={() => onOpenProcess('cleaning-cesspool')}
              aria-label="Inspect Sanitation Service"
              className="h-44 rounded-2xl overflow-hidden mb-8 cursor-pointer group"
            >
              <img
                src={IMAGES.cesspoolTruck}
                alt="Sanitation truck"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </button>
            <button
              type="button"
              onClick={() => onOpenProcess('agro-inputs')}
              aria-label="Inspect Agro Inputs Service"
              className="h-44 rounded-2xl overflow-hidden cursor-pointer group"
            >
              <img
                src={IMAGES.agroShowroom}
                alt="Agro inputs"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </button>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          9. FANNED 3-CARD INSPECTION PLANS (NO PRICES!) + ACID-LIME MARQUEE
         ===================================================================== */}
      <section
        id="inspections"
        className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-black/6"
      >
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-16 sm:mb-20">
          <SlowFade className="lg:col-span-5 space-y-4">
            <div className="w-9 h-9 rounded-xl bg-[#F3F4F6] flex items-center justify-center text-[#111111]">
              <Layers className="w-4 h-4" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111111]">
              <SplitFadeWords
                words={[{ text: 'Site' }, { text: 'Inspection' }, { text: 'Plans' }]}
              />
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              On-site inspection first, followed by a clear site assessment tailored to your property.
            </p>
            <button
              type="button"
              onClick={() => onBookInspection()}
              className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Book Site Inspection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </SlowFade>

          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4 sm:gap-0 sm:-space-x-4 items-center">
            {INSPECTION_PLANS.map((plan, idx) => {
              const desktopTilt =
                idx === 0
                  ? 'sm:-rotate-6 sm:translate-y-2 z-10'
                  : idx === 2
                    ? 'sm:rotate-6 sm:translate-y-2 z-10'
                    : 'z-20 sm:scale-105';
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.12, duration: 0.85, ease: LUXURY_EASE }}
                  whileHover={{ y: -8, rotate: 0, zIndex: 30 }}
                  onClick={() => onBookInspection(undefined, plan.id)}
                  className={`rounded-3xl p-6 cursor-pointer transition-shadow flex flex-col justify-between min-h-[260px] ${desktopTilt} ${
                    plan.highlighted
                      ? 'bg-[#FF5A1F] text-white shadow-2xl shadow-[#FF5A1F]/25'
                      : 'bg-white text-[#111111] border border-black/10 shadow-md'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-mono uppercase tracking-wider ${
                          plan.highlighted ? 'text-white/85' : 'text-[#6B7280]'
                        }`}
                      >
                        {plan.name}
                      </span>
                      {plan.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[#FF5A1F] text-[10px] font-bold">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-xl font-bold tracking-tight leading-snug">
                      {plan.cadence}
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        plan.highlighted ? 'text-white/90' : 'text-[#4B5563]'
                      }`}
                    >
                      {plan.summary}
                    </p>
                  </div>

                  <div className="space-y-2 pt-4 mt-4 border-t border-current/15">
                    {plan.deliverables.map((item) => (
                      <div key={item} className="flex items-start gap-2 text-xs">
                        <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                    <div className="pt-2 text-xs font-semibold flex items-center gap-1">
                      <span>Book Inspection</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="relative rounded-[24px] sm:rounded-[28px] bg-[#EEFF41] text-[#111111] py-8 sm:py-12 overflow-hidden border border-black/10 shadow-sm">
          <div className="animate-marquee-left items-center gap-8">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8">
                <span className="text-xl sm:text-4xl font-bold tracking-tight whitespace-nowrap">
                  Uganda&apos;s Trusted Field Specialists
                </span>
                <img
                  src={IMAGES.fumigationMacro}
                  alt="Fumigation"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover border border-black/15"
                />
                <span className="text-xl sm:text-4xl font-bold tracking-tight whitespace-nowrap">
                  Soil Lab · Sanitation · Vet Care · Agro Inputs
                </span>
                <img
                  src={IMAGES.soilScience}
                  alt="Soil Testing"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover border border-black/15"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-6 mt-7 px-4 flex-wrap">
            {[
              { Icon: Bug, label: 'Fumigation', serviceId: 'fumigation' },
              { Icon: FlaskConical, label: 'Soil Lab', serviceId: 'soil-testing' },
              { Icon: Sparkles, label: 'Sanitation', serviceId: 'cleaning-cesspool' },
              { Icon: Stethoscope, label: 'Veterinary', serviceId: 'veterinary' },
              { Icon: Package, label: 'Agro Inputs', serviceId: 'agro-inputs' },
              { Icon: Compass, label: 'Book Inspection', serviceId: 'book' },
            ].map(({ Icon, label, serviceId }, i) => (
              <motion.button
                key={label}
                type="button"
                aria-label={label}
                onClick={() =>
                  serviceId === 'book' ? onBookInspection() : onOpenProcess(serviceId)
                }
                animate={{ y: [0, -6, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.6,
                  delay: i * 0.25,
                  ease: 'easeInOut',
                }}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-[#111111] hover:text-white border border-black/12 shadow-sm flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. COMPACT GOOGLE REVIEWS SHOWCASE + FINAL DUAL FEATURE CARDS
         ===================================================================== */}
      <section className="py-6 pb-16 sm:py-8 sm:pb-20 px-4 sm:px-6 max-w-7xl mx-auto space-y-10 sm:space-y-12">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <h2 className="text-xl sm:text-3xl font-bold tracking-[-0.03em] text-[#111111]">
              <SplitFadeWords words={[{ text: 'Rated' }, { text: 'across', muted: true }, { text: 'Uganda.', muted: true }]} />
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#111111]">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#FBBC04] fill-[#FBBC04]" />
                <span className="font-mono tabular-nums">4.9 / 5.0</span>
                <span className="text-[#6B7280] font-normal">Google</span>
              </div>
              <button
                type="button"
                onClick={onOpenReviewPrompt}
                className="px-3 py-1 rounded-full bg-[#111111] hover:bg-[#FF5A1F] text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Add Star Review
              </button>
              <a
                href={getGoogleReviewDirectUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F7F7F8] hover:bg-[#E5E7EB] border border-black/10 text-[#111111] text-[11px] font-semibold transition-colors"
              >
                <span>Write on Google</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-3.5">
            {visibleReviews.map((rev, idx) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08, duration: 0.7, ease: LUXURY_EASE }}
                className="rounded-2xl bg-[#F7F7F8] border border-black/8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="w-3 h-3 text-[#FBBC04] fill-[#FBBC04]"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#111111] leading-snug line-clamp-2">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="pt-2 border-t border-black/6 text-[11px] font-semibold text-[#6B7280] truncate">
                  {rev.author}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: LUXURY_EASE }}
            whileHover={{ y: -4 }}
            className="rounded-3xl bg-[#E11D74] text-white p-7 sm:p-10 relative overflow-hidden min-h-[300px] sm:min-h-[340px] flex flex-col justify-between shadow-xl"
          >
            <img
              src={IMAGES.vetField}
              alt="Agrithon field team"
              referrerPolicy="no-referrer"
              className="absolute right-0 top-0 bottom-0 w-1/2 object-cover object-top opacity-85 mix-blend-luminosity hidden sm:block"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#E11D74] via-[#E11D74]/90 to-transparent pointer-events-none" />

            <div className="relative z-10 max-w-xs space-y-3">
              <h3 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Meet our inspection team
              </h3>
              <p className="text-sm text-white/90 leading-relaxed">
                Schedule an on-site visit anywhere in Kampala, Wakiso, Mukono, Jinja, Mbarara, or upcountry districts.
              </p>
            </div>

            <div className="relative z-10 pt-6">
              <button
                type="button"
                onClick={() => onBookInspection('fumigation')}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-white text-[#111111] hover:bg-[#EEFF41] text-xs font-semibold transition-colors cursor-pointer"
              >
                Book Site Inspection
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.12, duration: 0.9, ease: LUXURY_EASE }}
            whileHover={{ y: -4 }}
            className="rounded-3xl bg-white text-[#111111] border border-black/10 p-7 sm:p-10 relative overflow-hidden min-h-[300px] sm:min-h-[340px] flex flex-col justify-between shadow-sm"
          >
            <img
              src={IMAGES.agroFlatlay}
              alt="Agro inputs catalog"
              referrerPolicy="no-referrer"
              className="absolute right-0 top-0 bottom-0 w-1/2 object-cover hidden sm:block"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-transparent pointer-events-none" />

            <div className="relative z-10 max-w-xs space-y-3">
              <h3 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Archive of agro inputs
              </h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Source authentic seeds, fertilizers, sprayers, veterinary supplies, and crop protection products directly.
              </p>
            </div>

            <div className="relative z-10 pt-6">
              <button
                type="button"
                onClick={() => onBookInspection('agro-inputs')}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#111111] text-white hover:bg-[#FF5A1F] text-xs font-semibold transition-colors cursor-pointer"
              >
                Request Supply Visit
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
};

interface HeroFanCardProps {
  service: (typeof SERVICES)[number];
  idx: number;
  hoveredIdx: number | null;
  isMobile: boolean;
  fanFactor: ReturnType<typeof useTransform<number, number>>;
  onHoverStart: () => void;
  onSelect: () => void;
}

const HeroFanCard: React.FC<HeroFanCardProps> = ({
  service,
  idx,
  hoveredIdx,
  isMobile,
  fanFactor,
  onHoverStart,
  onSelect,
}) => {
  const offsetIndex = idx - 2; // -2, -1, 0, 1, 2
  // Wide non-clumped spacing so all 5 cards breathe & flow individually
  const baseStep = isMobile ? 68 : 186;
  const archY = Math.abs(offsetIndex) * (isMobile ? 9 : 16);

  const isHovered = hoveredIdx === idx;
  const isSibling = hoveredIdx !== null && hoveredIdx !== idx;

  let repulseTarget = 0;
  let targetY = archY;
  let targetScale = 1;
  let extraRotateTarget = 0;
  let zIndex = 30 - Math.abs(offsetIndex) * 3;

  if (isHovered) {
    targetY = archY - (isMobile ? 10 : 18);
    targetScale = 1.07;
    zIndex = 50;
  } else if (isSibling && hoveredIdx !== null) {
    const dir = idx < hoveredIdx ? -1 : 1;
    const dist = Math.abs(idx - hoveredIdx);
    repulseTarget = dir * ((isMobile ? 10 : 28) / Math.max(1, dist * 0.8));
    extraRotateTarget = dir * 2.2;
    targetScale = 0.96;
    zIndex = 20 - dist;
  }

  const smoothRepulse = useSpring(0, { stiffness: 250, damping: 24, mass: 0.75 });
  const smoothExtraRotate = useSpring(0, { stiffness: 250, damping: 24, mass: 0.75 });
  const smoothHoverFactor = useSpring(0, { stiffness: 250, damping: 24, mass: 0.75 });

  useEffect(() => {
    smoothRepulse.set(repulseTarget);
    smoothExtraRotate.set(extraRotateTarget);
    smoothHoverFactor.set(isHovered ? 1 : 0);
  }, [
    repulseTarget,
    extraRotateTarget,
    isHovered,
    smoothRepulse,
    smoothExtraRotate,
    smoothHoverFactor,
  ]);

  const x = useTransform(
    [fanFactor, smoothRepulse],
    ([f, r]: number[]) => offsetIndex * baseStep * f + r
  );
  const rotate = useTransform(
    [fanFactor, smoothExtraRotate, smoothHoverFactor],
    ([f, er, hf]: number[]) => (offsetIndex * 4.5 * f + er) * (1 - hf)
  );

  // Unique gentle vertical bobbing per card so each floats independently
  const floatAmp = isMobile ? 4 : 7;
  const floatDur = 4.2 + idx * 0.55;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.88 }}
      animate={{ opacity: 1, y: targetY, scale: targetScale }}
      transition={
        hoveredIdx !== null
          ? { type: 'spring', stiffness: 250, damping: 24, mass: 0.75 }
          : {
              delay: 0.35 + idx * 0.1,
              duration: 1.0,
              ease: LUXURY_EASE,
            }
      }
      style={{ x, rotate, zIndex }}
      onHoverStart={onHoverStart}
      onClick={onSelect}
      className="absolute cursor-pointer"
    >
      <motion.div
        animate={
          isHovered
            ? { y: 0 }
            : { y: [idx % 2 === 0 ? -floatAmp : floatAmp, idx % 2 === 0 ? floatAmp : -floatAmp, idx % 2 === 0 ? -floatAmp : floatAmp] }
        }
        transition={
          isHovered
            ? { duration: 0.25 }
            : { repeat: Infinity, duration: floatDur, ease: 'easeInOut' }
        }
        className={`relative w-[62px] h-[94px] sm:w-40 sm:h-[205px] rounded-xl sm:rounded-3xl overflow-hidden shadow-[0_18px_38px_rgba(0,0,0,0.14)] border-2 sm:border-[3px] bg-[#F3F4F6] group transition-colors duration-200 ${
          isHovered ? 'border-[#FF5A1F]' : 'border-white'
        }`}
      >
        {service.videoUrl ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={service.image}
            className={`w-full h-full object-cover ${getMediaObjectPosition(
              service.videoUrl
            )} origin-top group-hover:scale-105 transition-transform duration-300`}
          >
            <source src={service.videoUrl} type="video/mp4" />
          </video>
        ) : (
          <img
            src={service.image}
            alt={service.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${getMediaObjectPosition(
              service.image
            )} origin-top group-hover:scale-105 transition-transform duration-300`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        <div className="absolute bottom-1.5 sm:bottom-3 left-1.5 sm:left-3 right-1.5 sm:right-3 text-left text-white">
          <span className="text-[8px] sm:text-xs font-bold leading-tight block truncate">
            {service.shortTitle}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};

interface ArcCardProps {
  service: (typeof SERVICES)[number];
  offset: number;
  isMobile: boolean;
  progress: ReturnType<typeof useTransform<number, number>>;
  onSelect: () => void;
}

const ArcCard: React.FC<ArcCardProps> = ({
  service,
  offset,
  isMobile,
  progress,
  onSelect,
}) => {
  const spreadX = isMobile ? 46 : 112;
  const x = useTransform(progress, [0, 1], [0, offset * spreadX]);
  const rotate = useTransform(progress, [0, 1], [offset * 1.5, offset * 11]);
  const y = useTransform(progress, [0, 1], [0, Math.abs(offset) * (isMobile ? 12 : 24)]);

  return (
    <motion.div
      style={{ x, rotate, y, zIndex: 20 - Math.abs(offset) }}
      whileHover={{ scale: 1.07, zIndex: 40 }}
      onClick={onSelect}
      className="absolute w-28 h-36 sm:w-44 sm:h-52 rounded-2xl overflow-hidden shadow-xl border-[3px] border-white bg-[#F3F4F6] cursor-pointer"
    >
      {service.videoUrl ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={service.image}
          className={`w-full h-full object-cover ${getMediaObjectPosition(service.videoUrl)}`}
        >
          <source src={service.videoUrl} type="video/mp4" />
        </video>
      ) : (
        <img
          src={service.image}
          alt={service.title}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${getMediaObjectPosition(service.image)}`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
        <span className="text-xs font-bold leading-tight block">{service.shortTitle}</span>
      </div>
    </motion.div>
  );
};

const MosaicTile: React.FC<{
  tile: { src: string; label: string; serviceId?: string };
  onSelect: (serviceId?: string) => void;
}> = ({ tile, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(tile.serviceId)}
    aria-label={tile.label}
    className="w-full aspect-square rounded-lg sm:rounded-2xl overflow-hidden border border-black/8 shadow-sm bg-[#F3F4F6] cursor-pointer block"
  >
    <img
      src={tile.src}
      alt={tile.label}
      referrerPolicy="no-referrer"
      className={`w-full h-full object-cover ${getMediaObjectPosition(
        tile.src
      )} origin-top hover:scale-105 transition-transform duration-300`}
    />
  </button>
);
