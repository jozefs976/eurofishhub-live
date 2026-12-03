import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, FileBadge, Gauge, Waves, X } from 'lucide-react';
import { getRegulationsForCountry } from '../data/fishingRegulations';
import { useI18n } from '../i18n/I18nContext';
import { translateSpecies } from '../i18n/translations';
import {
  FishingLicense,
  LanguageCode,
  RiverStation,
  WeatherSnapshot,
} from '../types/fishing';

interface SmartAlertsStripProps {
  station: RiverStation;
  weather: WeatherSnapshot | null;
  licenses: FishingLicense[];
  favoriteSpecies: string[];
  activeCountryCode?: string;
}

interface AlertItem {
  id: string;
  severity: 'danger' | 'warn' | 'info';
  icon: 'water' | 'pressure' | 'license' | 'season';
  title: string;
  body: string;
}

interface AlertsCopy {
  rapidWaterRise: string;
  rapidWaterDrop: string;
  pressureShiftTitle: string;
  pressureShiftBody: (delta: number) => string;
  licenseExpired: string;
  licenseExpiring: (days: number) => string;
  closedSeasonActive: string;
  closedSeasonSoon: (days: number) => string;
  dismissAria: string;
}

const COPY: Record<LanguageCode, AlertsCopy> = {
  sr: {
    rapidWaterRise: 'Nagao porast vodostaja',
    rapidWaterDrop: 'Nagao pad vodostaja',
    pressureShiftTitle: 'Nagla promena vazdušnog pritiska',
    pressureShiftBody: (d) =>
      `Očekuje se promena od ${d > 0 ? `+${d}` : d} hPa u narednih 6 sati — riba menja dubinu i aktivnost.`,
    licenseExpired: 'Ribolovačka dozvola je istekla',
    licenseExpiring: (d) => `Ribolovačka dozvola ističe za ${d} dana`,
    closedSeasonActive: 'Aktivan lovostaj za omiljenu vrstu',
    closedSeasonSoon: (d) => `Lovostaj uskoro počinje (za ${d} dana)`,
    dismissAria: 'Ukloni obaveštenje',
  },
  en: {
    rapidWaterRise: 'Rapid water level rise',
    rapidWaterDrop: 'Rapid water level drop',
    pressureShiftTitle: 'Sharp barometric pressure shift',
    pressureShiftBody: (d) =>
      `Expected ${d > 0 ? `+${d}` : d} hPa shift over the next 6 hours — fish feeding depth may change.`,
    licenseExpired: 'Fishing license has expired',
    licenseExpiring: (d) => `Fishing license expires in ${d} days`,
    closedSeasonActive: 'Closed season active for your target species',
    closedSeasonSoon: (d) => `Closed season starts in ${d} days`,
    dismissAria: 'Dismiss alert',
  },
  de: {
    rapidWaterRise: 'Schneller Pegelanstieg',
    rapidWaterDrop: 'Schneller Pegelabfall',
    pressureShiftTitle: 'Starker Luftdruckwechsel',
    pressureShiftBody: (d) =>
      `Erwartete Änderung von ${d > 0 ? `+${d}` : d} hPa in 6 Stunden — Beißverhalten ändert sich.`,
    licenseExpired: 'Angelschein ist abgelaufen',
    licenseExpiring: (d) => `Angelschein läuft in ${d} Tagen ab`,
    closedSeasonActive: 'Schonzeit für Zielfisch aktiv',
    closedSeasonSoon: (d) => `Schonzeit beginnt in ${d} Tagen`,
    dismissAria: 'Hinweis schließen',
  },
  sk: {
    rapidWaterRise: 'Prudký nárast vodnej hladiny',
    rapidWaterDrop: 'Prudký pokles vodnej hladiny',
    pressureShiftTitle: 'Prudká zmena tlaku vzduchu',
    pressureShiftBody: (d) =>
      `Očakáva sa zmena ${d > 0 ? `+${d}` : d} hPa za 6 hodín — aktivita rýb sa mení.`,
    licenseExpired: 'Rybársky lístok vypršal',
    licenseExpiring: (d) => `Rybársky lístok vyprší o ${d} dní`,
    closedSeasonActive: 'Prebieha doba hájenia pre cieľový druh',
    closedSeasonSoon: (d) => `Doba hájenia začína o ${d} dní`,
    dismissAria: 'Zavrieť upozornenie',
  },
  hu: {
    rapidWaterRise: 'Hirtelen vízszint-emelkedés',
    rapidWaterDrop: 'Hirtelen vízszint-csökkenés',
    pressureShiftTitle: 'Gyors légnyomás-változás',
    pressureShiftBody: (d) =>
      `${d > 0 ? `+${d}` : d} hPa változás várható 6 órán belül — változhat a kapókedv.`,
    licenseExpired: 'A horgászengedély lejárt',
    licenseExpiring: (d) => `A horgászengedély ${d} nap múlva lejár`,
    closedSeasonActive: 'Tilalmi idő aktív a célhaladra',
    closedSeasonSoon: (d) => `Tilalmi idő kezdődik ${d} nap múlva`,
    dismissAria: 'Bezárás',
  },
  fr: {
    rapidWaterRise: 'Montée rapide du niveau d’eau',
    rapidWaterDrop: 'Baisse rapide du niveau d’eau',
    pressureShiftTitle: 'Variation rapide de pression',
    pressureShiftBody: (d) =>
      `Écart prévu de ${d > 0 ? `+${d}` : d} hPa sur 6h — l’activité des poissons évolue.`,
    licenseExpired: 'Carte de pêche expirée',
    licenseExpiring: (d) => `Carte de pêche valable encore ${d} jours`,
    closedSeasonActive: 'Fermeture active pour votre espèce cible',
    closedSeasonSoon: (d) => `Fermeture dans ${d} jours`,
    dismissAria: 'Masquer',
  },
  es: {
    rapidWaterRise: 'Subida rápida del caudal',
    rapidWaterDrop: 'Bajada rápida del caudal',
    pressureShiftTitle: 'Cambio brusco de presión atmosférica',
    pressureShiftBody: (d) =>
      `Cambio previsto de ${d > 0 ? `+${d}` : d} hPa en 6h — los peces cambiarán de actividad.`,
    licenseExpired: 'Licencia de pesca caducada',
    licenseExpiring: (d) => `Tu licencia caduca en ${d} días`,
    closedSeasonActive: 'Veda activa para tu especie favorita',
    closedSeasonSoon: (d) => `La veda empieza en ${d} días`,
    dismissAria: 'Cerrar aviso',
  },
  it: {
    rapidWaterRise: 'Rapido aumento del livello idrico',
    rapidWaterDrop: 'Rapido calo del livello idrico',
    pressureShiftTitle: 'Variazione brusca della pressione',
    pressureShiftBody: (d) =>
      `Variazione prevista di ${d > 0 ? `+${d}` : d} hPa in 6 ore — attività dei pesci in cambio.`,
    licenseExpired: 'Licenza di pesca scaduta',
    licenseExpiring: (d) => `La licenza scade tra ${d} giorni`,
    closedSeasonActive: 'Divieto attivo per la tua specie target',
    closedSeasonSoon: (d) => `Il divieto inizia tra ${d} giorni`,
    dismissAria: 'Chiudi avviso',
  },
  other: {
    rapidWaterRise: 'Rapid water level rise',
    rapidWaterDrop: 'Rapid water level drop',
    pressureShiftTitle: 'Sharp barometric pressure shift',
    pressureShiftBody: (d) =>
      `Expected ${d > 0 ? `+${d}` : d} hPa shift over the next 6 hours — fish feeding depth may change.`,
    licenseExpired: 'Fishing license has expired',
    licenseExpiring: (d) => `Fishing license expires in ${d} days`,
    closedSeasonActive: 'Closed season active for your target species',
    closedSeasonSoon: (d) => `Closed season starts in ${d} days`,
    dismissAria: 'Dismiss alert',
  },
};

function dayOfYear(month: number, day: number): number {
  const ref = new Date(2025, month - 1, day);
  const start = new Date(2025, 0, 1);
  return Math.floor((ref.getTime() - start.getTime()) / 86_400_000) + 1;
}

export const SmartAlertsStrip: React.FC<SmartAlertsStripProps> = ({
  station,
  weather,
  licenses,
  favoriteSpecies,
  activeCountryCode = 'RS',
}) => {
  const { lang } = useI18n();
  const cp = COPY[lang] || COPY.en;
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const alerts = useMemo<AlertItem[]>(() => {
    const list: AlertItem[] = [];

    // 1. Rapid water level surge/drop
    if (Math.abs(station.delta24hCm) >= (station.rapidAlertThresholdCm || 25)) {
      const rising = station.delta24hCm > 0;
      list.push({
        id: `water-${station.id}`,
        severity: rising ? 'danger' : 'warn',
        icon: 'water',
        title: `${rising ? cp.rapidWaterRise : cp.rapidWaterDrop}: ${station.river} (${station.station})`,
        body: `${station.waterLevelCm} cm (${station.delta24hCm > 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm / 24h)`,
      });
    }

    // 2. Sharp barometric pressure shift over next 6h
    if (weather && weather.hourly && weather.hourly.length >= 6) {
      const deltaHpa = Math.round(weather.hourly[5].pressureHpa - weather.hourly[0].pressureHpa);
      if (Math.abs(deltaHpa) >= 4) {
        list.push({
          id: `pressure-${deltaHpa}`,
          severity: 'info',
          icon: 'pressure',
          title: cp.pressureShiftTitle,
          body: cp.pressureShiftBody(deltaHpa),
        });
      }
    }

    // 3. License expiry reminder
    const todayMs = new Date().setHours(0, 0, 0, 0);
    for (const lic of licenses) {
      if (!lic.validUntil) continue;
      const expMs = new Date(lic.validUntil).getTime();
      if (Number.isNaN(expMs)) continue;
      const diffDays = Math.ceil((expMs - todayMs) / 86_400_000);
      if (diffDays < 0) {
        list.push({
          id: `lic-exp-${lic.id}`,
          severity: 'danger',
          icon: 'license',
          title: cp.licenseExpired,
          body: `${lic.licenseNumber} · ${lic.holderName} (${lic.validUntil})`,
        });
      } else if (diffDays <= 30) {
        list.push({
          id: `lic-soon-${lic.id}`,
          severity: 'warn',
          icon: 'license',
          title: cp.licenseExpiring(diffDays),
          body: `${lic.licenseNumber} · ${lic.holderName} (${lic.validUntil})`,
        });
      }
    }

    // 4. Closed season check for favorite species (or top 2 station species)
    const targetList =
      favoriteSpecies.length > 0 ? favoriteSpecies : station.typicalSpecies.slice(0, 2);
    const regs = getRegulationsForCountry(activeCountryCode);
    const now = new Date();
    const todayDoy = dayOfYear(now.getMonth() + 1, now.getDate());

    for (const sp of targetList) {
      const reg = regs.find((r) => r.species.toLowerCase() === sp.toLowerCase());
      if (!reg) continue;
      if (reg.permanentBan) {
        list.push({
          id: `season-ban-${sp}`,
          severity: 'danger',
          icon: 'season',
          title: `${cp.closedSeasonActive}: ${translateSpecies(sp, lang)}`,
          body: `${reg.closedSeasonText} (${activeCountryCode})`,
        });
        continue;
      }
      if (reg.closedStartMonthDay && reg.closedEndMonthDay) {
        const startDoy = dayOfYear(reg.closedStartMonthDay[0], reg.closedStartMonthDay[1]);
        const endDoy = dayOfYear(reg.closedEndMonthDay[0], reg.closedEndMonthDay[1]);
        const inSeason =
          startDoy <= endDoy
            ? todayDoy >= startDoy && todayDoy <= endDoy
            : todayDoy >= startDoy || todayDoy <= endDoy;

        if (inSeason) {
          list.push({
            id: `season-now-${sp}`,
            severity: 'warn',
            icon: 'season',
            title: `${cp.closedSeasonActive}: ${translateSpecies(sp, lang)}`,
            body: `${reg.closedSeasonText} (${activeCountryCode})`,
          });
        } else {
          const daysUntil = startDoy >= todayDoy ? startDoy - todayDoy : 365 - todayDoy + startDoy;
          if (daysUntil > 0 && daysUntil <= 10) {
            list.push({
              id: `season-soon-${sp}`,
              severity: 'info',
              icon: 'season',
              title: `${cp.closedSeasonSoon(daysUntil)}: ${translateSpecies(sp, lang)}`,
              body: `${reg.closedSeasonText} (${activeCountryCode})`,
            });
          }
        }
      }
    }

    return list.slice(0, 3);
  }, [station, weather, licenses, favoriteSpecies, activeCountryCode, cp, lang]);

  const visible = alerts.filter((a) => !dismissedIds.includes(a.id));
  if (visible.length === 0) return null;

  return (
    <section aria-label="Smart alerts" className="space-y-2">
      {visible.map((alert) => {
        const tone =
          alert.severity === 'danger'
            ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
            : alert.severity === 'warn'
              ? 'border-[#F59E0B]/45 bg-[#FFFBEB] text-[#92400E]'
              : 'border-[#134E3A]/25 bg-[#EEF2EC]/80 text-[#134E3A]';
        const Icon =
          alert.icon === 'water'
            ? Waves
            : alert.icon === 'pressure'
              ? Gauge
              : alert.icon === 'license'
                ? FileBadge
                : alert.icon === 'season'
                  ? Calendar
                  : AlertTriangle;

        return (
          <div
            key={alert.id}
            className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${tone}`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-bold leading-snug">{alert.title}</p>
                <p className="mt-0.5 text-[11px] opacity-90">{alert.body}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDismissedIds((prev) => [...prev, alert.id])}
              aria-label={cp.dismissAria}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </section>
  );
};
