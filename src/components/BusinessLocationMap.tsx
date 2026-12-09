import React, { useState } from 'react';
import { MapPin, ExternalLink, Phone, Mail, Navigation, Compass, CheckCircle2 } from 'lucide-react';

export const AGRITHON_GOOGLE_MAPS_URL =
  'https://www.google.com/maps?sca_esv=ed6f87a60a861d56&output=search&q=AGRITHON+FUMIGATORS+COMPANY+LIMITED&source=lnms&fbs=ACAhTvwdifjn2dKXmjtOfBxVFl_koHVe5RLSnJlTH2QYaq_YVSZ0SclCv1C3Nkltzojnu-P9-PQhgeqLP6LLMW9B5vZu-t6FQbbRKtvZK-E0eAke3TYOLWHeiznbpyfp3v3o5N3jmTpTZZ0Im0hKrMLQGmj7jf2OxS4kHmIB7j3AAird7WWJ25AbpUML5US2nD-fzjjNB3oAG2ZzUIvVe1bFvw4R0Hr2Yw&entry=mc&ved=1t:200715&ictx=111';

export const BusinessLocationMap: React.FC = () => {
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('');

  const handleRequestDeviceLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationStatus('Geolocation is not supported by your device.');
      return;
    }

    setLocating(true);
    setLocationStatus('Requesting device location permission...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
        setLocationStatus('Location shared successfully! Agrithon dispatch team can route to you.');
      },
      () => {
        setLocating(false);
        setLocationStatus('Permission denied or unavailable. You can also view our Gulu office on Google Maps.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <section
      id="location"
      aria-label="Agrithon Business Location and Device Geolocation"
      className="bg-white border-t border-black/6 py-8 sm:py-10 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="rounded-3xl bg-[#F7F7F8] border border-black/8 overflow-hidden grid md:grid-cols-12 items-stretch">
          {/* Compact Left Business Details Column */}
          <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Our Head Office in Uganda</span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#111111]">
                Agrithon Fumigators Company Limited
              </h3>

              <p className="text-xs sm:text-[13px] text-[#4B5563] leading-relaxed">
                Andrea Olal Road, Layibi Railway Crossing (opposite Tugende), Gulu City · Branches in Kampala &amp; Tororo
              </p>

              <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#111111]">
                <a
                  href="https://wa.me/256787508162"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#FF5A1F] transition-colors font-medium tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>+256 787 508162</span>
                </a>
                <a
                  href="mailto:odongrichardsejjoba@gmail.com"
                  className="inline-flex items-center gap-1.5 hover:text-[#FF5A1F] transition-colors font-medium break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>odongrichardsejjoba@gmail.com</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={AGRITHON_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111111] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
          </div>

          {/* Compact Right Device Location Permission & Map Embed Module */}
          <div className="md:col-span-7 relative h-[250px] sm:h-[280px] bg-[#121212] text-white flex flex-col justify-between p-6 border-t md:border-t-0 md:border-l border-black/8 overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <iframe
                title="Agrithon Gulu Location"
                src="https://maps.google.com/maps?q=AGRITHON+FUMIGATORS+COMPANY+LIMITED+Gulu+Uganda&z=15&output=embed"
                className="w-full h-full border-0 grayscale"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>

            <div className="relative z-10 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#EEFF41] uppercase tracking-wider">
                <Compass className="w-3.5 h-3.5 animate-spin-slow" />
                <span>Device Geolocation Permission</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Share your location for field visit
              </h4>
              <p className="text-xs text-white/80">
                Allow device location permission so our inspection team can pinpoint your exact site across Uganda.
              </p>
            </div>

            <div className="relative z-10 space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleRequestDeviceLocation}
                disabled={locating}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#EEFF41] hover:bg-[#d4e634] text-[#111111] text-xs font-bold transition-transform active:scale-95 cursor-pointer disabled:opacity-60 shadow-lg"
              >
                <MapPin className="w-4 h-4 text-[#FF5A1F]" />
                <span>{locating ? 'Requesting Device Permission...' : 'Allow & Share My Device Location'}</span>
              </button>

              {locationStatus && (
                <div className="inline-flex items-center gap-2 text-[11px] text-white/90 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                  {userCoords ? <CheckCircle2 className="w-3.5 h-3.5 text-[#25D366]" /> : null}
                  <span>{locationStatus}</span>
                  {userCoords && (
                    <span className="font-mono text-[10px] text-[#EEFF41]">
                      ({userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)})
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
