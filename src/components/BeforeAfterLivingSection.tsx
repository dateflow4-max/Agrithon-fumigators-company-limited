import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { ArrowRight, MoveHorizontal } from 'lucide-react';
import { IMAGES } from '../data/agrithonData';

interface BeforeAfterLivingSectionProps {
  onBookInspection: (serviceId?: string) => void;
}

const LUXURY_EASE: [number, number, number, number] = [0.2, 0.7, 0.1, 1];

export const BeforeAfterLivingSection: React.FC<BeforeAfterLivingSectionProps> = ({
  onBookInspection,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const [scrollPercent, setScrollPercent] = useState(8);
  const [manualPercent, setManualPercent] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, 'change', (p) => {
    const pct = Math.min(100, Math.max(4, p * 96 + 4));
    setScrollPercent(pct);
    // Release manual scrub cleanly once user scrolls actively
    if (manualPercent !== null) {
      setManualPercent(null);
    }
  });

  const activePercent = manualPercent !== null ? manualPercent : scrollPercent;

  const updatePointerPercent = (clientX: number) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const ratio = (clientX - rect.left) / Math.max(1, rect.width);
    setManualPercent(Math.min(100, Math.max(0, ratio * 100)));
  };

  return (
    <section
      id="soil-lab"
      ref={sectionRef}
      className="relative h-[235vh] sm:h-[270vh] bg-white border-t border-black/6"
    >
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center px-4 sm:px-6 max-w-6xl mx-auto pt-16 sm:pt-20 pb-5 sm:pb-7">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: LUXURY_EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-3.5 sm:mb-5 shrink-0"
        >
          <div>
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#FF5A1F] mb-1 font-semibold">
              Before &amp; After
            </p>
            <h2
              className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.06] text-[#111111]"
              style={{ textWrap: 'balance' }}
            >
              From pest stress to <span className="text-[#9CA3AF]">peace of mind.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onBookInspection('fumigation')}
            className="self-start sm:self-auto min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Book Home Fumigation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>

        {/* Scroll-Pinned + Touch-Scrubbable Before / After Frame Locked Strictly to 16:9 */}
        <div
          ref={frameRef}
          onPointerDown={(e) => {
            setDragging(true);
            updatePointerPercent(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) updatePointerPercent(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
          className="relative w-full max-w-[min(100%,calc(64vh*1.7778))] sm:max-w-[min(920px,calc(60vh*1.7778))] aspect-[16/9] mx-auto rounded-[22px] sm:rounded-[30px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.16)] border border-black/10 select-none touch-none cursor-ew-resize shrink-0"
        >
          {/* Base Layer (Right / Unrevealed): BEFORE — Infested Living Room with Rats, Cockroaches, Ants & Flies */}
          <img
            src={IMAGES.livingBeforePests}
            alt="Before treatment: distressed homeowner sitting on sofa with rats, cockroaches, ants and flies"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[50%_30%] pointer-events-none"
          />

          {/* Top Wiped Layer (Revealed Left-to-Right): AFTER — Exact Same Room Spotless & Pest-Free */}
          <div
            style={{
              clipPath: `inset(0 ${(100 - activePercent).toFixed(2)}% 0 0)`,
            }}
            className="absolute inset-0 will-change-[clip-path] pointer-events-none"
          >
            <img
              src={IMAGES.livingAfterClean}
              alt="After Agrithon fumigation: exact same living room spotless and pest-free"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_30%]"
            />
          </div>

          {/* Vertical Wipe Divider Line + Clean Drag Knob */}
          <div
            style={{ left: `${activePercent.toFixed(2)}%` }}
            className="absolute top-0 bottom-0 z-30 -translate-x-1/2 pointer-events-none flex flex-col items-center justify-center"
          >
            <div className="w-[2.5px] flex-1 bg-white shadow-[0_0_14px_rgba(0,0,0,0.45)]" />
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#111111] shadow-xl border border-black/15 flex items-center justify-center shrink-0">
              <MoveHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="w-[2.5px] flex-1 bg-white shadow-[0_0_14px_rgba(0,0,0,0.45)]" />
          </div>
        </div>
      </div>
    </section>
  );
};
