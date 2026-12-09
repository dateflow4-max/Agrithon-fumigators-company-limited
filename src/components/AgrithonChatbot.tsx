import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Send, MessageCircle, CalendarCheck, Sparkles } from 'lucide-react';
import { SERVICES, INSPECTION_PLANS, IMAGES } from '../data/agrithonData';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AgrithonChatbotProps {
  onOpenFullBooking: (serviceId?: string, planId?: string) => void;
}

const WHATSAPP_NUMBER = '256787508162';

const QUICK_PROMPTS = [
  'Book home fumigation',
  'Schedule farm soil testing',
  'Cesspool emptying quote process',
  'Book veterinary or agro visit',
];

export const AgrithonChatbot: React.FC<AgrithonChatbotProps> = ({ onOpenFullBooking }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello from Agrithon Uganda. Ask about fumigation, soil lab testing, cesspool emptying, veterinary care, or agro inputs—or build your site inspection order right here.',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  // Booking builder state synchronized with AI responses
  const [selectedServices, setSelectedServices] = useState<string[]>(['fumigation']);
  const [selectedPlan, setSelectedPlan] = useState<string>('quarterly');
  const [districtNote, setDistrictNote] = useState<string>('Kampala Central');
  const [clientName, setClientName] = useState<string>('');
  const [showOrderCard, setShowOrderCard] = useState(false);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, showOrderCard, open]);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const sendMessage = async (textOverride?: string) => {
    const cleanText = (textOverride ?? inputText).trim();
    if (!cleanText || sending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: cleanText,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInputText('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          locationLabel: districtNote || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error('Static fallback');
      }

      const data = (await res.json()) as {
        reply?: string;
        suggestedServices?: string[];
        suggestedPlan?: string;
        district?: string;
        readyForBooking?: boolean;
        error?: string;
      };

      const replyText =
        data.reply ||
        data.error ||
        'Our field team conducts physical site inspections across Uganda before issuing a formal quotation. Select your service below and send directly via WhatsApp.';

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: replyText,
        },
      ]);

      if (Array.isArray(data.suggestedServices) && data.suggestedServices.length > 0) {
        const validIds = data.suggestedServices.filter((id) =>
          SERVICES.some((svc) => svc.id === id)
        );
        if (validIds.length > 0) {
          setSelectedServices(validIds);
        }
      }

      if (
        data.suggestedPlan &&
        INSPECTION_PLANS.some((plan) => plan.id === data.suggestedPlan)
      ) {
        setSelectedPlan(data.suggestedPlan);
      }

      if (data.district && data.district.trim()) {
        setDistrictNote(data.district.trim());
      }

      if (data.readyForBooking) {
        setShowOrderCard(true);
      }
    } catch {
      const q = cleanText.toLowerCase();
      let autoSvc = 'fumigation';
      let localReply =
        'Our Uganda field specialists can visit your home, business, or farm for a physical inspection and formal quotation. Review or adjust your inspection details below and send directly on WhatsApp.';

      if (q.includes('soil') || q.includes('ph') || q.includes('npk')) {
        autoSvc = 'soil-testing';
        localReply =
          'We carry out GPS-mapped soil sampling and laboratory pH/NPK analysis across Uganda. Tap below to confirm your Soil Testing inspection on WhatsApp.';
      } else if (q.includes('cesspool') || q.includes('septic') || q.includes('clean')) {
        autoSvc = 'cleaning-cesspool';
        localReply =
          'Our high-capacity vacuum exhauster trucks and sanitation crews serve homes, estates, and commercial sites across Uganda. Send your Cesspool & Cleaning booking below via WhatsApp.';
      } else if (q.includes('vet') || q.includes('cow') || q.includes('dairy') || q.includes('poultry')) {
        autoSvc = 'veterinary';
        localReply =
          'Our veterinary team handles livestock vaccinations, tick control, and farm biosecurity audits across Uganda. Select Veterinary Care below to dispatch your request via WhatsApp.';
      } else if (q.includes('agro') || q.includes('seed') || q.includes('fertilizer') || q.includes('spray')) {
        autoSvc = 'agro-inputs';
        localReply =
          'Agrithon supplies certified seeds, crop protection, sprayers, and on-farm agronomy guidance across Uganda. Tap below to send your order on WhatsApp.';
      }

      setSelectedServices([autoSvc]);
      setMessages((prev) => [
        ...prev,
        {
          id: `fallback-${Date.now()}`,
          role: 'assistant',
          text: localReply,
        },
      ]);
      setShowOrderCard(true);
    } finally {
      setSending(false);
    }
  };

  const buildWhatsAppUrl = () => {
    const svcNames = selectedServices
      .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle || id)
      .join(', ');
    const planObj = INSPECTION_PLANS.find((p) => p.id === selectedPlan);
    const planLabel = planObj ? `${planObj.name} (${planObj.cadence})` : selectedPlan;

    const lines = [
      'Hello Agrithon Fumigators Uganda,',
      'I would like to book a site inspection:',
      `• Services: ${svcNames}`,
      `• Plan: ${planLabel}`,
      `• Area / District: ${districtNote || 'Uganda'}`,
    ];

    if (clientName.trim()) {
      lines.push(`• Name: ${clientName.trim()}`);
    }
    lines.push('Please share available inspection times for our site assessment.');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const saveWhatsAppRecord = () => {
    try {
      const existing = JSON.parse(localStorage.getItem('agrithon_inspections') || '[]');
      const record = {
        reference: `AGR-WA-${Math.floor(10000 + Math.random() * 90000)}`,
        name: clientName.trim() || 'WhatsApp Inquiry',
        phone: 'Via WhatsApp',
        district: districtNote,
        propertyType: 'commercial',
        services: selectedServices,
        plan: selectedPlan,
        preferredDate: 'Earliest available slot',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('agrithon_inspections', JSON.stringify([record, ...existing].slice(0, 10)));
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <>
      {/* Standalone Cockroach Bot Assistant Launcher */}
      <div className="fixed bottom-5 right-5 z-40">
        <motion.button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close Agrithon assistant' : 'Open Agrithon AI assistant'}
          whileHover={{ scale: 1.12, rotate: open ? 0 : [-3, 3, 0] }}
          whileTap={{ scale: 0.92 }}
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-transparent hover:bg-black/5 flex items-center justify-center cursor-pointer overflow-visible drop-shadow-[0_12px_24px_rgba(0,0,0,0.32)]"
        >
          {open ? (
            <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-md">
              <X className="w-5 h-5 text-[#EEFF41]" />
            </div>
          ) : (
            <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden border-2 border-[#EEFF41] bg-black shadow-xl">
              <img
                src={IMAGES.cockroachBot}
                alt="Agrithon Cockroach Assistant"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-110 object-[50%_25%]"
              />
            </div>
          )}
        </motion.button>
      </div>

      {/* Expandable Assistant Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-22 sm:bottom-24 right-3 sm:right-5 w-[calc(100vw-24px)] sm:w-[400px] max-h-[76vh] z-40 rounded-3xl bg-white text-[#111111] shadow-[0_24px_64px_rgba(0,0,0,0.22)] border border-black/10 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#111111] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full overflow-hidden border border-[#EEFF41]/70 shrink-0 bg-black">
                  <img
                    src={IMAGES.cockroachBot}
                    alt="Agrithon Pest Bot"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight">Agrithon Field Assistant</div>
                  <div className="text-[11px] text-white/70">Ask &amp; book via WhatsApp</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowOrderCard((prev) => !prev)}
                className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-[#EEFF41] hover:text-[#111111] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {showOrderCard ? 'Hide Order' : 'Order Panel'}
              </button>
            </div>

            {/* Scrollable Messages & Order Builder */}
            <div
              ref={chatScrollRef}
              className="no-scrollbar flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F7F8]"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#111111] text-white rounded-br-sm'
                        : 'bg-white text-[#111111] border border-black/8 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="bg-white border border-black/8 rounded-2xl px-3.5 py-2 text-xs text-[#6B7280] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF5A1F]" />
                    <span>Checking Uganda dispatch details...</span>
                  </div>
                </div>
              )}

              {messages.length <= 2 && !sending && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-black/10 hover:border-[#111111] text-[11px] font-medium text-[#111111] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Interactive In-Chat WhatsApp Booking + Permission Location Card */}
              {showOrderCard && (
                <div className="rounded-2xl bg-white border border-black/10 p-3.5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111111]">
                      Inspection Order Summary
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onOpenFullBooking(selectedServices[0], selectedPlan);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF5A1F] hover:underline cursor-pointer"
                    >
                      <CalendarCheck className="w-3 h-3" />
                      <span>Full Form</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {SERVICES.map((svc) => {
                      const active = selectedServices.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleService(svc.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-[#F7F7F8] text-[#4B5563] border-black/10'
                          }`}
                        >
                          {svc.shortTitle}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Your name"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="rounded-xl bg-[#F7F7F8] border border-black/10 px-2.5 py-1.5 text-xs text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
                    />
                    <input
                      type="text"
                      placeholder="District / Area"
                      value={districtNote}
                      onChange={(e) => setDistrictNote(e.target.value)}
                      className="rounded-xl bg-[#F7F7F8] border border-black/10 px-2.5 py-1.5 text-xs text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={saveWhatsAppRecord}
                    className="w-full py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-[#111111] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Order on WhatsApp</span>
                  </a>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-black/8 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask a question or request an inspection..."
                className="flex-1 min-w-0 rounded-xl bg-[#F7F7F8] border border-black/10 px-3 py-2 text-xs text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
              />
              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                aria-label="Send chat message"
                className="w-9 h-9 rounded-xl bg-[#111111] hover:bg-[#FF5A1F] text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-45 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
