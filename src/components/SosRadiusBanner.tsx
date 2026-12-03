import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, MapPin, Navigation, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { SosAlert } from '../types/fishing';
import { haversineDistanceKm } from '../utils/geo';

interface SosRadiusBannerProps {
  alerts: SosAlert[];
  userCoords: { lat: number; lng: number };
  currentUserId?: string;
  isAdmin?: boolean;
  onResolveSos: (alertId: string) => Promise<void>;
}

export const SosRadiusBanner: React.FC<SosRadiusBannerProps> = ({
  alerts,
  userCoords,
  currentUserId,
  isAdmin = false,
  onResolveSos,
}) => {
  const { m } = useI18n();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const nearbyAlerts = useMemo(() => {
    const nowMs = Date.now();
    return alerts
      .filter((alert) => {
        if (!alert.isActive) return false;
        if (dismissedIds.includes(alert.id)) return false;
        if (alert.expiresAtIso) {
          const expMs = new Date(alert.expiresAtIso).getTime();
          if (!Number.isNaN(expMs) && expMs <= nowMs) return false;
        }
        return true;
      })
      .map((alert) => ({
        alert,
        distanceKm: haversineDistanceKm(userCoords.lat, userCoords.lng, alert.lat, alert.lng),
      }))
      .filter(({ alert, distanceKm }) => distanceKm <= 10 || (currentUserId && alert.ownerId === currentUserId))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [alerts, userCoords.lat, userCoords.lng, dismissedIds, currentUserId]);

  if (nearbyAlerts.length === 0) return null;

  return (
    <section
      aria-live="assertive"
      className="mx-auto max-w-6xl px-4 pt-3 sm:px-6 space-y-2.5"
    >
      {nearbyAlerts.map(({ alert, distanceKm }) => {
        const canResolve = isAdmin || (currentUserId && alert.ownerId === currentUserId);
        const mapsUrl = `https://maps.google.com/?q=${alert.lat.toFixed(6)},${alert.lng.toFixed(6)}`;
        const reasonLabel = m.sos.reasons[alert.reason] || m.sos.reasons.other;

        return (
          <div
            key={alert.id}
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 shadow-md sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DC2626] text-white">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {m.sos.bannerTitle}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#991B1B] border border-[#FCA5A5]">
                    <Navigation className="h-3 w-3" aria-hidden="true" />
                    {distanceKm.toFixed(1)} {m.sos.distanceAway}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#7F1D1D]">
                  {reasonLabel} · {alert.senderName}
                </p>
                {alert.details && (
                  <p className="text-xs text-[#991B1B]">{alert.details}</p>
                )}
                <p className="flex items-center gap-1 font-mono text-[11px] text-[#7F1D1D]">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {alert.lat.toFixed(5)}, {alert.lng.toFixed(5)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#DC2626] px-3.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                <span>{m.sos.openMapBtn}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              {canResolve && (
                <button
                  type="button"
                  disabled={resolvingId === alert.id}
                  onClick={async () => {
                    setResolvingId(alert.id);
                    try {
                      await onResolveSos(alert.id);
                    } finally {
                      setResolvingId(null);
                    }
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/40 bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {m.sos.resolveBtn}
                </button>
              )}

              <button
                type="button"
                onClick={() => setDismissedIds((prev) => [...prev, alert.id])}
                aria-label={m.sos.dismissBtn}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {m.sos.dismissBtn}
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
};
