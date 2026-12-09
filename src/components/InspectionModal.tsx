import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  CheckCircle2,
  Calendar,
  MapPin,
  Phone,
  Shield,
  ArrowRight,
  ArrowLeft,
  Building2,
  Home,
  Sprout,
  Warehouse,
  GraduationCap,
  Check,
  MessageCircle,
  Ruler,
} from 'lucide-react';
import {
  SERVICES,
  INSPECTION_PLANS,
  UGANDA_DISTRICTS,
} from '../data/agrithonData';

interface InspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialPlanId?: string;
}

export interface SubmittedBooking {
  reference: string;
  name: string;
  phone: string;
  district: string;
  propertyCategory: string;
  services: string[];
  plan: string;
  preferredDate: string;
  propertySize: string;
  createdAt: string;
}

const WHATSAPP_NUMBER = '256787508162';

const PROPERTY_CATEGORIES = [
  { id: 'Residential Home', label: 'Residential Home', sub: 'House, villa, bungalow', icon: Home },
  { id: 'Estate / Apartments', label: 'Estate / Apartments', sub: 'Blocks & gated courts', icon: Building2 },
  { id: 'Commercial / Warehouse', label: 'Commercial / Warehouse', sub: 'Offices, stores, silos', icon: Warehouse },
  { id: 'Farm / Livestock / Land', label: 'Farm / Livestock / Land', sub: 'Crops, dairy, poultry', icon: Sprout },
  { id: 'School / Hotel / Institution', label: 'School / Hotel / Institution', sub: 'Campuses, lodges, clinics', icon: GraduationCap },
];

const QUICK_SIZE_OPTIONS = [
  'Small Home / 1–3 Rooms',
  'Full Residence / Compound',
  'Commercial Block / Warehouse',
  '1 – 10 Acres',
  '10+ Acres',
  'Not sure yet — assess on site',
];

const TOTAL_STEPS = 6;

export const InspectionModal: React.FC<InspectionModalProps> = ({
  isOpen,
  onClose,
  initialServiceId,
  initialPlanId,
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedPlan, setSelectedPlan] = useState<string>(initialPlanId || 'one-time');
  const [selectedServices, setSelectedServices] = useState<string[]>(
    initialServiceId ? [initialServiceId] : ['fumigation']
  );
  const [propertyCategory, setPropertyCategory] = useState<string>('Residential Home');
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [district, setDistrict] = useState<string>('Kampala Central');
  const [phone, setPhone] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [propertySize, setPropertySize] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedBooking | null>(null);

  // Reset onboarding cleanly every time modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSubmittedRecord(null);
      setErrorMsg('');
      if (initialServiceId && SERVICES.some((s) => s.id === initialServiceId)) {
        setSelectedServices([initialServiceId]);
      }
      if (initialPlanId && INSPECTION_PLANS.some((p) => p.id === initialPlanId)) {
        setSelectedPlan(initialPlanId);
      }
    }
  }, [isOpen, initialServiceId, initialPlanId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const todayIso = new Date().toISOString().split('T')[0];

  const getOffsetDateIso = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };

  const handleNextStep = () => {
    setErrorMsg('');
    if (step === 4 && !preferredDate.trim()) {
      setPreferredDate('As Soon As Possible');
    }
    if (step === 5) {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 9) {
        setErrorMsg('Please enter a valid Uganda phone or WhatsApp number (at least 9 digits).');
        return;
      }
    }
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const handlePrevStep = () => {
    setErrorMsg('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const buildRecord = (): SubmittedBooking => {
    return {
      reference: `AGR-${Math.floor(100000 + Math.random() * 900000)}`,
      name: fullName.trim() || 'Agrithon Client',
      phone: phone.trim(),
      district,
      propertyCategory,
      services: selectedServices,
      plan: selectedPlan,
      preferredDate: preferredDate || 'As Soon As Possible',
      propertySize: propertySize.trim() || 'Assess during site visit',
      createdAt: new Date().toISOString(),
    };
  };

  const getWhatsAppUrl = (rec?: SubmittedBooking) => {
    const svcList = (rec ? rec.services : selectedServices)
      .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle || id)
      .join(', ');
    const planLabel =
      INSPECTION_PLANS.find((p) => p.id === (rec ? rec.plan : selectedPlan))?.name ||
      (rec ? rec.plan : selectedPlan);

    const lines = [
      'Hello Agrithon Fumigators Uganda,',
      rec ? `Site Inspection Booking (${rec.reference}):` : 'New Site Inspection Order:',
      `• Service(s): ${svcList}`,
      `• Property Category: ${rec ? rec.propertyCategory : propertyCategory}`,
      `• Inspection Plan: ${planLabel}`,
      `• Preferred Date: ${rec ? rec.preferredDate : preferredDate || 'As Soon As Possible'}`,
      `• District / Area: ${rec ? rec.district : district}`,
      `• Phone / WhatsApp: ${rec ? rec.phone : phone.trim()}`,
    ];

    const nameVal = rec ? rec.name : fullName.trim();
    if (nameVal && nameVal !== 'Agrithon Client') {
      lines.push(`• Name / Business: ${nameVal}`);
    }

    const sizeVal = rec ? rec.propertySize : propertySize.trim();
    lines.push(`• Estimated Size: ${sizeVal || 'Assess during site visit'}`);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleConfirmInspection = () => {
    const record = buildRecord();
    try {
      const existing = JSON.parse(localStorage.getItem('agrithon_inspections') || '[]');
      localStorage.setItem('agrithon_inspections', JSON.stringify([record, ...existing].slice(0, 10)));
    } catch {
      // Ignore localStorage failures
    }
    setSubmittedRecord(record);
  };

  const resetFlow = () => {
    setSubmittedRecord(null);
    setStep(1);
    setErrorMsg('');
    setPhone('');
    setFullName('');
    setPropertySize('');
  };

  const serviceSummaryText = selectedServices
    .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle || id)
    .join(', ');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white text-[#111111] shadow-2xl border border-black/10 p-5 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="absolute top-5 right-5 z-20 w-9 h-9 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {submittedRecord ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-5 text-center space-y-5"
              >
                <div className="w-16 h-16 rounded-full bg-[#25D366]/15 text-[#16A34A] flex items-center justify-center mx-auto border border-[#16A34A]/20">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#6B7280]">
                    Reference · {submittedRecord.reference}
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                    Inspection Order Ready
                  </h3>
                  <p className="text-sm text-[#4B5563]">
                    Your request has been prepared for our Uganda dispatch desk on WhatsApp.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F7F7F8] border border-black/8 p-4 text-left text-xs space-y-2">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#6B7280]">Service</span>
                    <span className="font-semibold text-[#111111] text-right">
                      {submittedRecord.services
                        .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle || id)
                        .join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#6B7280]">Category</span>
                    <span className="font-semibold text-[#111111] text-right">
                      {submittedRecord.propertyCategory}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#6B7280]">Date</span>
                    <span className="font-semibold text-[#111111] text-right">
                      {submittedRecord.preferredDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#6B7280]">Phone</span>
                    <span className="font-semibold text-[#111111] text-right tabular-nums">
                      {submittedRecord.phone}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#6B7280]">Size</span>
                    <span className="font-semibold text-[#111111] text-right">
                      {submittedRecord.propertySize}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <a
                    href={getWhatsAppUrl(submittedRecord)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-xs font-bold text-[#111111] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp Order</span>
                  </a>
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="min-h-[46px] px-4 py-3 rounded-2xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
                  >
                    New Booking
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6">
                {/* Step Progress Header */}
                <div className="pr-10 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#6B7280]">
                    <span className="inline-flex items-center gap-1.5 text-[#FF5A1F] font-semibold">
                      <Shield className="w-3.5 h-3.5" />
                      Step {step} of {TOTAL_STEPS}
                    </span>
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="inline-flex items-center gap-1 text-[#111111] hover:text-[#FF5A1F] font-sans font-semibold normal-case cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                    )}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#F3F4F6] overflow-hidden">
                    <motion.div
                      animate={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full bg-[#111111] rounded-full"
                    />
                  </div>
                </div>

                {/* Animated Step Body */}
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-5"
                    >
                      <div className="space-y-2">
                        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                          Book a site inspection.
                        </h3>

                      </div>

                      <div className="space-y-2">
                        <span className="block text-xs font-semibold text-[#111111]">
                          Choose Inspection Cadence
                        </span>
                        <div className="grid sm:grid-cols-3 gap-2.5">
                          {INSPECTION_PLANS.map((plan) => {
                            const active = selectedPlan === plan.id;
                            return (
                              <motion.button
                                key={plan.id}
                                type="button"
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => setSelectedPlan(plan.id)}
                                className={`relative overflow-hidden p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[110px] ${
                                  active
                                    ? 'bg-[#111111] text-white border-[#111111] shadow-lg'
                                    : 'bg-[#F7F7F8] text-[#111111] border-black/8 hover:border-black/25'
                                }`}
                              >
                                {active && (
                                  <motion.div
                                    layoutId="activeLiquidFill"
                                    className="absolute inset-0 bg-gradient-to-r from-[#FF5A1F] to-[#111111] opacity-90 pointer-events-none"
                                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                  />
                                )}
                                <div className="relative z-10 flex items-center justify-between">
                                  <span className="text-sm font-bold">{plan.name}</span>
                                  {plan.badge && (
                                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EEFF41] text-[#111111] font-semibold">
                                      {plan.badge}
                                    </span>
                                  )}
                                </div>
                                <div
                                  className={`relative z-10 text-xs mt-2 leading-snug ${
                                    active ? 'text-white/90' : 'text-[#6B7280]'
                                  }`}
                                >
                                  {plan.cadence}
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <span>Start Inspection Booking</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                          Select the service required
                        </h3>
                      </div>

                      <div className="grid gap-2">
                        {SERVICES.map((svc) => {
                          const active = selectedServices.includes(svc.id);
                          return (
                            <button
                              key={svc.id}
                              type="button"
                              onClick={() => toggleService(svc.id)}
                              className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#111111] text-white border-[#111111]'
                                  : 'bg-[#F7F7F8] text-[#111111] border-black/8 hover:border-black/25'
                              }`}
                            >
                              <div>
                                <div className="text-sm font-semibold">{svc.title}</div>
                                <div
                                  className={`text-xs mt-0.5 ${
                                    active ? 'text-white/75' : 'text-[#6B7280]'
                                  }`}
                                >
                                  {svc.tagline}
                                </div>
                              </div>
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-[#EEFF41] text-[#111111]'
                                    : 'bg-white border border-black/15 text-transparent'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                          Select property category
                        </h3>
                      </div>

                      <div className="grid gap-2">
                        {PROPERTY_CATEGORIES.map((cat) => {
                          const Icon = cat.icon;
                          const active = propertyCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setPropertyCategory(cat.id);
                                setStep(4);
                              }}
                              className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                                  : 'bg-[#F7F7F8] text-[#111111] border-black/8 hover:border-black/25'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                    active ? 'bg-white/20 text-white' : 'bg-white text-[#111111]'
                                  }`}
                                >
                                  <Icon className="w-4 h-4" />
                                </span>
                                <div>
                                  <div className="text-sm font-semibold">{cat.label}</div>
                                  <div
                                    className={`text-xs ${
                                      active ? 'text-white/85' : 'text-[#6B7280]'
                                    }`}
                                  >
                                    {cat.sub}
                                  </div>
                                </div>
                              </div>
                              <ArrowRight
                                className={`w-4 h-4 shrink-0 ${
                                  active ? 'text-white' : 'text-[#9CA3AF]'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="step-4"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                          Choose your inspection date
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'As Soon As Possible', value: 'As Soon As Possible' },
                          { label: 'Tomorrow', value: getOffsetDateIso(1) },
                          { label: 'In 3 Days', value: getOffsetDateIso(3) },
                        ].map((quick) => {
                          const active = preferredDate === quick.value;
                          return (
                            <button
                              key={quick.label}
                              type="button"
                              onClick={() => setPreferredDate(quick.value)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#111111] text-white border-[#111111]'
                                  : 'bg-[#F7F7F8] text-[#111111] border-black/10 hover:border-black/25'
                              }`}
                            >
                              {quick.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="onboarding-date"
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]"
                        >
                          <Calendar className="w-3.5 h-3.5 text-[#6B7280]" />
                          <span>Or select exact calendar date</span>
                        </label>
                        <input
                          id="onboarding-date"
                          type="date"
                          min={todayIso}
                          value={
                            preferredDate.startsWith('20') ? preferredDate : ''
                          }
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full rounded-2xl bg-[#F7F7F8] border border-black/10 px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="onboarding-district"
                            className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#6B7280]" />
                            <span>District / Area</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              if (!navigator.geolocation) {
                                alert('Geolocation is not supported by your browser.');
                                return;
                              }
                              navigator.geolocation.getCurrentPosition(
                                (pos) => {
                                  const { latitude, longitude } = pos.coords;
                                  if (latitude > 2.0) {
                                    setDistrict('Gulu');
                                  } else if (latitude < 0.3 && longitude > 32.5) {
                                    setDistrict('Mukono');
                                  } else if (latitude < 0.1 && longitude < 32.5) {
                                    setDistrict('Wakiso / Entebbe');
                                  } else if (longitude > 33.1) {
                                    setDistrict('Jinja');
                                  } else if (latitude < -0.5) {
                                    setDistrict('Mbarara');
                                  } else {
                                    setDistrict('Kampala Central');
                                  }
                                },
                                (err) => {
                                  console.warn('Geolocation warning:', err.message);
                                  // Fallback to IP-based or browser default location without blocking user
                                  setDistrict('Kampala Central');
                                  alert('Location permission denied or unavailable. Defaulted to Kampala Central—you can change it anytime.');
                                },
                                { timeout: 10000, enableHighAccuracy: false, maximumAge: 60000 }
                              );
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF5A1F] hover:underline cursor-pointer"
                          >
                            <span>Detect My Location</span>
                          </button>
                        </div>
                        <select
                          id="onboarding-district"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full rounded-2xl bg-[#F7F7F8] border border-black/10 px-4 py-3 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                        >
                          {UGANDA_DISTRICTS.map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {step === 5 && (
                    <motion.div
                      key="step-5"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                          Enter your phone number
                        </h3>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="onboarding-phone"
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#6B7280]" />
                          <span>Phone / WhatsApp Number *</span>
                        </label>
                        <input
                          id="onboarding-phone"
                          type="tel"
                          autoFocus
                          placeholder="+256 787 508162"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            setErrorMsg('');
                          }}
                          className="w-full rounded-2xl bg-[#F7F7F8] border border-black/10 px-4 py-3.5 text-base font-medium text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111] tabular-nums"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="onboarding-name"
                          className="block text-xs font-semibold text-[#111111]"
                        >
                          Your Name or Business (Optional)
                        </label>
                        <input
                          id="onboarding-name"
                          type="text"
                          placeholder="e.g. Grace Namukasa"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-2xl bg-[#F7F7F8] border border-black/10 px-4 py-3 text-sm text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
                        />
                      </div>

                      {errorMsg && (
                        <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                          {errorMsg}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#FF5A1F] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {step === 6 && (
                    <motion.div
                      key="step-6"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold tracking-tight text-[#111111]">
                          Property or land size
                        </h3>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="onboarding-size"
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]"
                        >
                          <Ruler className="w-3.5 h-3.5 text-[#6B7280]" />
                          <span>Estimated Size (Optional)</span>
                        </label>
                        <input
                          id="onboarding-size"
                          type="text"
                          autoFocus
                          placeholder="e.g. 4 bedrooms, 2,000 sqm, or 5 acres"
                          value={propertySize}
                          onChange={(e) => setPropertySize(e.target.value)}
                          className="w-full rounded-2xl bg-[#F7F7F8] border border-black/10 px-4 py-3 text-sm text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_SIZE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPropertySize(opt)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                              propertySize === opt
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-[#F7F7F8] text-[#374151] border-black/8 hover:border-black/25'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {/* Clean Order Summary */}
                      <div className="rounded-2xl bg-[#F7F7F8] border border-black/8 p-3.5 text-xs space-y-1.5">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7280]">Service</span>
                          <span className="font-semibold text-[#111111] text-right">{serviceSummaryText}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7280]">Category</span>
                          <span className="font-semibold text-[#111111] text-right">{propertyCategory}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7280]">Date · District</span>
                          <span className="font-semibold text-[#111111] text-right">
                            {preferredDate || 'ASAP'} · {district}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7280]">Phone</span>
                          <span className="font-semibold text-[#111111] text-right tabular-nums">{phone}</span>
                        </div>
                      </div>

                      <a
                        href={getWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleConfirmInspection}
                        className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-[#111111] text-sm font-bold transition-colors cursor-pointer shadow-md"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Confirm Site Inspection on WhatsApp</span>
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
