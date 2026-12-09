import React, { useState } from 'react';
import { MapPin, Navigation, CheckCircle2, X, ExternalLink } from 'lucide-react';

export interface SharedSiteLocation {
  lat: number;
  lng: number;
  formattedAddress: string;
  mapsUrl: string;
}

interface LocationPickerProps {
  value: SharedSiteLocation | null;
  onChange: (loc: SharedSiteLocation | null) => void;
  compact?: boolean;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [manualArea, setManualArea] = useState('');

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatusMessage('GPS is unavailable on this browser. Type your area below.');
      return;
    }

    setLoading(true);
    setStatusMessage('Requesting location permission...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const mapsUrl = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
        let formattedAddress = `GPS Site Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { Accept: 'application/json' } }
          );
          if (res.ok) {
            const data = (await res.json()) as { display_name?: string };
            if (data.display_name) {
              formattedAddress = data.display_name.split(',').slice(0, 3).join(', ');
            }
          }
        } catch {
          // Keep clean coordinate label fallback
        }

        onChange({ lat, lng, formattedAddress, mapsUrl });
        setLoading(false);
        setStatusMessage('');
      },
      (error) => {
        setLoading(false);
        let errorMsg = 'Location permission declined. Type your village, road, or district below.';
        
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = 'Location access denied. Please enable location in your browser settings or type your area below.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = 'Location unavailable. Please check your GPS is enabled or type your area below.';
        } else if (error.code === error.TIMEOUT) {
          errorMsg = 'Location request timed out. Type your village, road, or district below.';
        }
        
        setStatusMessage(errorMsg);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={loading}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60 ${
            value
              ? 'bg-[#EEFF41]/35 border-[#111111]/20 text-[#111111]'
              : 'bg-[#111111] hover:bg-[#FF5A1F] text-white border-transparent'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>
            {loading
              ? 'Finding location...'
              : value
                ? 'Update My GPS Location'
                : 'Allow & Share My Location'}
          </span>
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {value ? (
        <div className="rounded-xl bg-[#F7F7F8] border border-black/8 px-3 py-2 flex items-start justify-between gap-2 text-xs">
          <div className="flex items-start gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[#2F8F4E] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-[#111111] truncate">{value.formattedAddress}</div>
              <div className="text-[11px] font-mono text-[#6B7280]">
                {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
              </div>
            </div>
          </div>
          <a
            href={value.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF5A1F] hover:underline shrink-0"
          >
            <span>Map</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      ) : (
        !compact && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <MapPin className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Or enter landmark / street (e.g. Kololo, Bukoto)"
                value={manualArea}
                onChange={(e) => {
                  const val = e.target.value;
                  setManualArea(val);
                  if (val.trim().length >= 3) {
                    onChange({
                      lat: 0.3476,
                      lng: 32.5825,
                      formattedAddress: val.trim(),
                      mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(
                        `${val.trim()}, Uganda`
                      )}`,
                    });
                  }
                }}
                className="w-full rounded-xl bg-[#F7F7F8] border border-black/10 pl-8 pr-3 py-2 text-xs text-[#111111] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>
        )
      )}

      {statusMessage && (
        <p className="text-[11px] text-[#6B7280] leading-snug">{statusMessage}</p>
      )}
    </div>
  );
};
