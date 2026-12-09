import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { SERVICES, getMediaObjectPosition } from '../data/agrithonData';

interface StickyServicesDeckProps {
  onBookInspection: (serviceId?: string) => void;
  onOpenProcess: (serviceId?: string) => void;
}

const CARD_GRADIENTS: Record<string, [string, string]> = {
  fumigation: ['#2f8f4e', '#0f3d26'],
  'soil-testing': ['#8a6a3f', '#3d2b14'],
  'cleaning-cesspool': ['#3a7ca5', '#173a52'],
  veterinary: ['#b86b3c', '#5a2e12'],
  'agro-inputs': ['#6aa84f', '#1f4a1a'],
};

const LUXURY_EASE: [number, number, number, number] = [0.2, 0.7, 0.1, 1];

export const StickyServicesDeck: React.FC<StickyServicesDeckProps> = ({
  onBookInspection,
  onOpenProcess,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [maxTravel, setMaxTravel] = useState(900);
  const [activeCounter, setActiveCounter] = useState(1);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      const trackWidth = trackRef.current.scrollWidth;
      const viewportW = stickyRef.current?.clientWidth || window.innerWidth;
      const sidePad = window.innerWidth < 900 ? 24 : 56;
      const travel = Math.max(0, trackWidth - viewportW + sidePad);
      setMaxTravel(travel);
    };

    measure();
    window.addEventListener('resize', measure);
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);

    return () => {
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, []);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const idx = Math.min(SERVICES.length, Math.max(1, Math.round(p * (SERVICES.length - 1)) + 1));
    setActiveCounter(idx);
  });

  const trackX = useTransform(smoothProgress, [0, 1], [0, -maxTravel]);

  const scrollToServiceIndex = (idx: number) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollableRange = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight);
    const targetProgress = idx / (SERVICES.length - 1);
    window.scrollTo({
      top: sectionTop + targetProgress * scrollableRange,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="services-showcase"
      ref={sectionRef}
      className="relative h-[200vh] sm:h-[320vh] bg-white border-t border-black/6"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center pt-12"
      >
        {/* Clean Header without AI-slop subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: LUXURY_EASE }}
          className="px-5 sm:px-12 mb-6 sm:mb-9 flex flex-wrap justify-between items-end gap-4"
        >
          <div>
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#2F8F4E] mb-2 font-semibold">
              Our services
            </p>
            <h2
              className="text-3xl sm:text-5xl lg:text-[60px] font-semibold tracking-[-0.035em] leading-[1.04] text-[#111111]"
              style={{ textWrap: 'balance' }}
            >
              Five services, one team.
            </h2>
          </div>
        </motion.div>

        {/* Horizontal Scroll-Driven Track (.htrack) with Clear Full Text Readability */}
        <motion.div
          ref={trackRef}
          style={{ x: trackX }}
          className="flex gap-5 sm:gap-7 px-5 sm:px-12 will-change-transform"
        >
          {SERVICES.map((svc) => {
            const [gradStart, gradEnd] = CARD_GRADIENTS[svc.id] || ['#2f8f4e', '#0f3d26'];
            return (
              <div
                key={svc.id}
                className="flex-none w-[290px] h-[410px] sm:w-[370px] sm:h-[470px]"
              >
                <div
                  onClick={() => onOpenProcess(svc.id)}
                  style={{
                    background: `linear-gradient(160deg, ${gradStart}, ${gradEnd})`,
                  }}
                  className="relative w-full h-full rounded-[24px] overflow-hidden text-white p-4 sm:p-5 flex flex-col justify-end shadow-[0_24px_60px_rgba(15,61,38,0.18)] cursor-pointer group border border-white/15"
                >
                  {svc.videoUrl ? (
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      poster={svc.image}
                      className={`absolute inset-0 w-full h-full object-cover ${getMediaObjectPosition(
                        svc.videoUrl
                      )} origin-top group-hover:scale-105 transition-transform duration-500`}
                    >
                      <source src={svc.videoUrl} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={svc.image}
                      alt={svc.title}
                      referrerPolicy="no-referrer"
                      className={`absolute inset-0 w-full h-full object-cover ${getMediaObjectPosition(
                        svc.image
                      )} origin-top group-hover:scale-105 transition-transform duration-500`}
                    />
                  )}

                  {/* Light compact bottom scrim so 70%+ of the photo/video shines cleanly */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(9,13,11,0.86) 0%, rgba(9,13,11,0.42) 28%, transparent 52%)',
                    }}
                  />

                  <div className="relative z-10 space-y-2.5">
                    <div>
                      <h4 className="text-sm sm:text-base font-semibold leading-snug text-white">
                        {svc.title}
                      </h4>
                      <p className="text-[11px] sm:text-xs text-white/80 mt-0.5 leading-snug line-clamp-1">
                        {svc.tagline}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookInspection(svc.id);
                        }}
                        className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#111111] hover:bg-[#EEFF41] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Book Service</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <span className="text-[11px] font-medium text-white/80 group-hover:text-[#EEFF41] transition-colors">
                        Details
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Live Counter + Clickable Step Dots (.hcount) */}
        <div className="mt-5 sm:mt-6 px-5 sm:px-12 flex items-center gap-4">
          <p className="text-xs sm:text-sm font-mono tabular-nums text-[#5F6B63]">
            {String(activeCounter).padStart(2, '0')} / 0{SERVICES.length}
          </p>
          <div className="flex items-center gap-1.5">
            {SERVICES.map((svc, idx) => (
              <button
                key={svc.id}
                type="button"
                aria-label={`Scroll to ${svc.shortTitle}`}
                onClick={() => scrollToServiceIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeCounter === idx + 1
                    ? 'w-7 bg-[#2F8F4E]'
                    : 'w-2 bg-black/15 hover:bg-black/35'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
