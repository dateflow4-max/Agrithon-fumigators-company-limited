import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { SERVICES, ServiceItem, getMediaObjectPosition } from '../data/agrithonData';

interface ProcessModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeServiceId?: string;
  onBookService: (serviceId: string) => void;
}

export const ProcessModal: React.FC<ProcessModalProps> = ({
  isOpen,
  onClose,
  activeServiceId,
  onBookService,
}) => {
  const [selectedId, setSelectedId] = useState<string>(activeServiceId || SERVICES[0].id);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(
        activeServiceId && SERVICES.some((s) => s.id === activeServiceId)
          ? activeServiceId
          : SERVICES[0].id
      );
    }
  }, [isOpen, activeServiceId]);

  const service: ServiceItem =
    SERVICES.find((s) => s.id === selectedId) || SERVICES[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white text-[#111111] shadow-2xl border border-black/10 overflow-x-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close service preview"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#111111] flex items-center justify-center shadow-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative h-60 sm:h-68 overflow-hidden bg-[#111111]">
              <img
                src={service.image}
                alt={service.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${getMediaObjectPosition(service.image)}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {service.title}
                </h3>
              </div>
            </div>

            {/* Interactive Service Switcher Bar */}
            <div className="px-6 pt-4 pb-1 flex flex-wrap gap-1.5 border-b border-black/6 bg-[#F7F7F8]">
              {SERVICES.map((item) => {
                const active = item.id === service.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`px-3 py-1.5 rounded-t-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#111111] border-t border-x border-black/8 shadow-2xs'
                        : 'text-[#6B7280] hover:text-[#111111]'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                {service.description}
              </p>

              <div className="space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#6B7280]">
                  What Our Uganda Field Team Delivers
                </div>
                <div className="grid gap-2">
                  {service.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-xl bg-[#F7F7F8] px-4 py-2.5 text-sm text-[#111111] font-medium"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#EEFF41] flex items-center justify-center shrink-0 text-[#111111]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-black/8">
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                  <span>Formal quotation prepared after physical site inspection</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookService(service.id);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Book Inspection</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
