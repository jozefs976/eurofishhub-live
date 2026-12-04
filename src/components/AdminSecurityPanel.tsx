import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Ban,
  CheckCircle2,
  ClipboardList,
  Power,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  WifiOff,
} from 'lucide-react';
import {
  AppSiteSettings,
  SecurityAuditLogEntry,
  SecurityBanDuration,
  SecurityBanRecord,
  SecurityBanTargetType,
  ServerSecurityStatus,
} from '../types/fishing';
import { isBanCurrentlyActive } from '../utils/securityUtils';

interface AdminSecurityPanelProps {
  appSettings: AppSiteSettings;
  onUpdateAppSettings?: (patch: Partial<AppSiteSettings>) => Promise<void>;
  securityBans: SecurityBanRecord[];
  securityAuditLogs: SecurityAuditLogEntry[];
  onCreateSecurityBan?: (input: {
    targetType: SecurityBanTargetType;
    targetValue: string;
    durationMode: SecurityBanDuration;
    reason: string;
  }) => Promise<void>;
  onRevokeSecurityBan?: (ban: SecurityBanRecord) => Promise<void>;
  onGetAuthToken?: () => Promise<string | null>;
}

export const AdminSecurityPanel: React.FC<AdminSecurityPanelProps> = ({
  appSettings,
  onUpdateAppSettings,
  securityBans,
  securityAuditLogs,
  onCreateSecurityBan,
  onRevokeSecurityBan,
  onGetAuthToken,
}) => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Maintenance banner draft
  const [bannerDraft, setBannerDraft] = useState(appSettings.maintenanceBanner || '');

  // User/Email/Phone/Device ban form
  const [banTargetType, setBanTargetType] = useState<SecurityBanTargetType>('email');
  const [banTargetValue, setBanTargetValue] = useState('');
  const [banDuration, setBanDuration] = useState<SecurityBanDuration>('7d');
  const [banReason, setBanReason] = useState('');

  // Server security status + CGNAT-safe 24-48h IP ban
  const [serverStatus, setServerStatus] = useState<ServerSecurityStatus | null>(null);
  const [loadingServer, setLoadingServer] = useState(false);
  const [ipInput, setIpInput] = useState('');
  const [ipHours, setIpHours] = useState<'24' | '48'>('24');
  const [ipReason, setIpReason] = useState('');

  useEffect(() => {
    setBannerDraft(appSettings.maintenanceBanner || '');
  }, [appSettings.maintenanceBanner]);

  const fetchServerSecurityStatus = useCallback(async () => {
    if (!onGetAuthToken) return;
    setLoadingServer(true);
    try {
      const token = await onGetAuthToken();
      if (!token) return;
      const resp = await fetch('/api/security/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resp.ok) {
        const data = (await resp.json()) as ServerSecurityStatus;
        setServerStatus(data);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingServer(false);
    }
  }, [onGetAuthToken]);

  useEffect(() => {
    void fetchServerSecurityStatus();
  }, [fetchServerSecurityStatus]);

  const toggleKillSwitch = async (
    key: 'killSwitchAi' | 'killSwitchClassifieds' | 'killSwitchRegistrations'
  ) => {
    if (!onUpdateAppSettings) return;
    setBusyKey(key);
    setNotice(null);
    try {
      const nextVal = !Boolean(appSettings[key]);
      await onUpdateAppSettings({ [key]: nextVal });
      setNotice(
        nextVal
          ? 'Kill Switch je AKTIVIRAN — funkcija je trenutno pauzirana.'
          : 'Kill Switch je isključen — funkcija ponovo radi normalno.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveMaintenanceBanner = async () => {
    if (!onUpdateAppSettings) return;
    setBusyKey('banner');
    setNotice(null);
    try {
      await onUpdateAppSettings({ maintenanceBanner: bannerDraft.trim().slice(0, 240) });
      setNotice(
        bannerDraft.trim()
          ? 'Servisno obaveštenje je objavljeno na vrhu sajta.'
          : 'Servisno obaveštenje je uklonjeno.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateSecurityBan || !banTargetValue.trim() || !banReason.trim()) return;
    setBusyKey('create_ban');
    setNotice(null);
    try {
      await onCreateSecurityBan({
        targetType: banTargetType,
        targetValue: banTargetValue.trim(),
        durationMode: banDuration,
        reason: banReason.trim(),
      });
      setBanTargetValue('');
      setBanReason('');
      setNotice('Blokada je aktivirana i zabeležena u bezbednosnom Audit Log-u.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddTempIpBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onGetAuthToken || !ipInput.trim()) return;
    setBusyKey('ip_ban');
    setNotice(null);
    try {
      const token = await onGetAuthToken();
      if (!token) return;
      const resp = await fetch('/api/security/ip-ban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ip: ipInput.trim(),
          hours: Number(ipHours),
          reason: ipReason.trim() || 'Privremena bezbednosna blokada (CGNAT-safe)',
        }),
      });
      if (resp.ok) {
        setIpInput('');
        setIpReason('');
        setNotice(`IP adresa je privremeno blokirana na ${ipHours}h.`);
        await fetchServerSecurityStatus();
      } else {
        const err = (await resp.json().catch(() => ({}))) as { error?: string };
        setNotice(err.error || 'Greška pri blokiranju IP adrese.');
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleLiftIpBan = async (ip: string) => {
    if (!onGetAuthToken) return;
    setBusyKey(`ip:${ip}`);
    try {
      const token = await onGetAuthToken();
      if (!token) return;
      await fetch(`/api/security/ip-ban?ip=${encodeURIComponent(ip)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchServerSecurityStatus();
    } finally {
      setBusyKey(null);
    }
  };

  const activeBansCount = securityBans.filter((b) => isBanCurrentlyActive(b)).length;

  return (
    <div className="space-y-5">
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3.5 py-2.5 text-xs font-semibold text-[#134E3A]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* 1. KILL SWITCH PREKIDAČI */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
              <Power className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
              Kill Switch prekidači (hitna zaštita)
            </h3>
            <p className="text-xs text-[#5C6B63]">
              Trenutno gasi pojedine funkcije na celom sajtu u slučaju napada, spama ili prekoračenja budžeta.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              {
                key: 'killSwitchAi',
                title: 'Savet AI (Gemini)',
                desc: 'Gasi AI upite i čuva mesečni budžet',
              },
              {
                key: 'killSwitchClassifieds',
                title: 'Mali oglasi (objave)',
                desc: 'Pauzira postavljanje novih oglasa',
              },
              {
                key: 'killSwitchRegistrations',
                title: 'Nove registracije',
                desc: 'Pauzira prijave udruženja i ribočuvara',
              },
            ] as const
          ).map((item) => {
            const isKilled = Boolean(appSettings[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                disabled={busyKey === item.key}
                onClick={() => toggleKillSwitch(item.key)}
                className={`flex flex-col items-start justify-between rounded-xl border p-3 text-left transition-colors ${
                  isKilled
                    ? 'border-red-400 bg-red-50 text-red-900'
                    : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]/50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-bold">{item.title}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      isKilled
                        ? 'bg-red-700 text-white'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {isKilled ? 'UGAŠENO' : 'AKTIVNO'}
                  </span>
                </div>
                <span className="mt-1 text-[11px] opacity-80">{item.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="admin-maint-banner"
              className="block text-[11px] font-semibold text-[#47554E]"
            >
              Globalno servisno obaveštenje na vrhu sajta (ostavi prazno da sakriješ)
            </label>
            <input
              id="admin-maint-banner"
              type="text"
              maxLength={240}
              value={bannerDraft}
              onChange={(e) => setBannerDraft(e.target.value)}
              placeholder="npr. Kratko održavanje servera od 02:00 do 02:15..."
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
            />
          </div>
          <button
            type="button"
            disabled={busyKey === 'banner'}
            onClick={handleSaveMaintenanceBanner}
            className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap"
          >
            Sačuvaj poruku
          </button>
        </div>
      </section>

      {/* 2. SERVER HARD CAP + CGNAT-SAFE TEMP IP BAN (24-48h) */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
              <Activity className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              Server Hard Cap & Privremeni IP Ban (24–48h CGNAT bezbedan)
            </h3>
            <p className="text-xs text-[#5C6B63]">
              IP blokada je strogo ograničena na 24–48 sati zbog deljenih mobilnih IP adresa (CGNAT).
            </p>
          </div>
          <button
            type="button"
            disabled={loadingServer}
            onClick={() => void fetchServerSecurityStatus()}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingServer ? 'animate-spin' : ''}`} />
            Osveži status
          </button>
        </div>

        {serverStatus && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
              <p className="text-[11px] text-[#5C6B63]">Mesečni Gemini Hard Cap ({serverStatus.monthKey})</p>
              <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#134E3A]">
                {serverStatus.aiMonthlyCalls} / {serverStatus.aiMonthlyHardCap}
              </p>
            </div>
            <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
              <p className="text-[11px] text-[#5C6B63]">Cloudflare Turnstile anti-bot</p>
              <p className="mt-0.5 text-xs font-bold text-[#141E19]">
                {serverStatus.turnstileConfigured
                  ? 'Aktivan (TURNSTILE_SECRET_KEY)'
                  : 'Spreman (dodaj ključ u .env)'}
              </p>
            </div>
            <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
              <p className="text-[11px] text-[#5C6B63]">Uptime servera (/api/health)</p>
              <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#141E19]">
                {Math.floor(serverStatus.uptimeSeconds / 60)} min
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleAddTempIpBan} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            placeholder="IP adresa (npr. 192.0.2.44)"
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs sm:col-span-4"
          />
          <select
            value={ipHours}
            onChange={(e) => setIpHours(e.target.value as '24' | '48')}
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold sm:col-span-2"
          >
            <option value="24">24 sata</option>
            <option value="48">48 sati</option>
          </select>
          <input
            type="text"
            value={ipReason}
            onChange={(e) => setIpReason(e.target.value)}
            placeholder="Razlog (npr. spam zahtevi)"
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs sm:col-span-4"
          />
          <button
            type="submit"
            disabled={busyKey === 'ip_ban' || !ipInput.trim()}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-red-700 px-3 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50 sm:col-span-2"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Blokiraj IP
          </button>
        </form>

        {serverStatus && serverStatus.tempIpBans.length > 0 && (
          <div className="divide-y divide-[#EEF2EC] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3">
            {serverStatus.tempIpBans.map((b) => (
              <div
                key={b.ip}
                className="flex items-center justify-between gap-2 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-red-800">{b.ip}</span>
                  <span className="text-[#5C6B63]">
                    {' '}
                    · {b.reason} · ističe{' '}
                    {new Date(b.expiresAtIso).toLocaleString('sr-Latn-RS')}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busyKey === `ip:${b.ip}`}
                  onClick={() => handleLiftIpBan(b.ip)}
                  className="rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                >
                  Ukloni
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. SISTEM BANOVANJA (7 DANA / TRAJNI BAN / DEVICE ID / EMAIL / TELEFON) */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
        <div>
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
            <Ban className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
            Sistem banovanja naloga, crna lista i Device ID ({activeBansCount} aktivno)
          </h3>
          <p className="text-xs text-[#5C6B63]">
            Suspenzija (7 dana) ili trajni ban po mejlu, telefonu, UID-u ili Device ID-ju za Goste. Provera radi preko SHA-256 heša bez izlaganja ličnih podataka.
          </p>
        </div>

        <form onSubmit={handleAddBan} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <select
            value={banTargetType}
            onChange={(e) => setBanTargetType(e.target.value as SecurityBanTargetType)}
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold sm:col-span-3"
          >
            <option value="email">Email (crna lista)</option>
            <option value="phone">Telefon (crna lista)</option>
            <option value="device">Device ID (Gost)</option>
            <option value="uid">Korisnički UID</option>
          </select>
          <input
            type="text"
            required
            value={banTargetValue}
            onChange={(e) => setBanTargetValue(e.target.value)}
            placeholder={
              banTargetType === 'email'
                ? 'korisnik@primer.rs'
                : banTargetType === 'phone'
                  ? '+381601234567'
                  : banTargetType === 'device'
                    ? 'dev_...'
                    : 'Firebase UID'
            }
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs sm:col-span-4"
          />
          <select
            value={banDuration}
            onChange={(e) => setBanDuration(e.target.value as SecurityBanDuration)}
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold sm:col-span-2"
          >
            <option value="7d">7 dana</option>
            <option value="permanent">Trajni ban</option>
          </select>
          <button
            type="submit"
            disabled={busyKey === 'create_ban' || !banTargetValue.trim() || !banReason.trim()}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-red-700 px-3 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50 sm:col-span-3"
          >
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Aktiviraj ban
          </button>
          <input
            type="text"
            required
            maxLength={240}
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            placeholder="Razlog bana (obavezno — čuva se u Audit Log-u)"
            className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs sm:col-span-12"
          />
        </form>

        {securityBans.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
            Trenutno nema aktivnih banova niti crnih lista.
          </p>
        ) : (
          <div className="divide-y divide-[#EEF2EC] rounded-xl border border-[#DDE3DA]">
            {securityBans.map((ban) => {
              const active = isBanCurrentlyActive(ban);
              return (
                <div
                  key={ban.id}
                  className="flex flex-col gap-2 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#141E19]">
                        {ban.targetType}
                      </span>
                      <span className="font-mono font-bold text-[#141E19] break-all">
                        {ban.targetValue}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          active
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {active
                          ? ban.durationMode === 'permanent'
                            ? 'TRAJNI BAN'
                            : `SUSPENZIJA 7D (do ${ban.expiresAtIso?.slice(0, 10) || ''})`
                          : 'UKLONJEN / ISTEKAO'}
                      </span>
                    </div>
                    <p className="text-[#47554E]">{ban.reason}</p>
                    <p className="text-[11px] text-[#5C6B63]">
                      Admin: {ban.createdBy}
                      {ban.createdAtIso ? ` · ${ban.createdAtIso.slice(0, 16).replace('T', ' ')}` : ''}
                    </p>
                  </div>
                  {active && onRevokeSecurityBan && (
                    <button
                      type="button"
                      disabled={busyKey === `rev:${ban.id}`}
                      onClick={async () => {
                        setBusyKey(`rev:${ban.id}`);
                        try {
                          await onRevokeSecurityBan(ban);
                          setNotice('Ban je uspešno uklonjen.');
                        } finally {
                          setBusyKey(null);
                        }
                      }}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      Ukloni ban
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. NEIZMENJIV ADMIN AUDIT LOG */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
        <div>
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
            <ClipboardList className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            Admin Audit Log ({securityAuditLogs.length})
          </h3>
          <p className="text-xs text-[#5C6B63]">
            Neizmenjiva istorija svih bezbednosnih akcija (Kill Switch, banovi, ukidanja blokada).
          </p>
        </div>

        {securityAuditLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
            Još nema zabeleženih bezbednosnih akcija.
          </p>
        ) : (
          <div className="max-h-64 divide-y divide-[#EEF2EC] overflow-y-auto rounded-xl border border-[#DDE3DA]">
            {securityAuditLogs.slice(0, 50).map((entry) => (
              <div key={entry.id} className="p-3 text-xs space-y-0.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#134E3A]">
                    {entry.action}
                  </span>
                  <span className="font-mono text-[11px] text-[#5C6B63]">
                    {entry.createdAtIso ? entry.createdAtIso.slice(0, 19).replace('T', ' ') : ''}
                  </span>
                </div>
                <p className="font-semibold text-[#141E19]">{entry.target}</p>
                {entry.details && <p className="text-[#47554E]">{entry.details}</p>}
                <p className="text-[11px] text-[#5C6B63]">Izvršio: {entry.actorEmail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. INFRASTRUKTURNI PODSETNIK */}
      <section className="rounded-2xl border border-[#134E3A]/20 bg-[#EEF2EC]/60 p-4 text-xs text-[#36443D] space-y-1">
        <p className="flex items-center gap-1.5 font-bold text-[#134E3A]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          Aktivne automatske zaštite u aplikaciji
        </p>
        <p>
          EXIF GPS podaci se automatski brišu sa svake otpremljene slike · HTTP bezbednosna zaglavlja +
          per-IP rate limiting + Honeypot bot zaštita aktivni su na serveru · Error Boundary štiti od belog
          ekrana · ZZPL/GDPR brisanje naloga i čišćenje keša dostupni su svakom korisniku u zaglavlju.
        </p>
      </section>
    </div>
  );
};
