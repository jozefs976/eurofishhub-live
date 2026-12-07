import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Camera,
  ExternalLink,
  Lock,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Video,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { CameraAppBrand, CameraStreamMode, PrivateCamera, WaterCamera } from '../types/fishing';
import {
  buildCameraAppLaunchHref,
  buildSnapshotUrl,
  CAMERA_APP_CATALOG,
  extractYouTubeEmbedUrl,
  getStreamModeLabel,
  sanitizeCameraUrl,
} from '../utils/cameraLinks';

export type ViewableCamera =
  | { kind: 'private'; camera: PrivateCamera }
  | { kind: 'public'; camera: WaterCamera };

interface LiveCameraViewerModalProps {
  item: ViewableCamera | null;
  onClose: () => void;
}

export const LiveCameraViewerModal: React.FC<LiveCameraViewerModalProps> = ({ item, onClose }) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hlsError, setHlsError] = useState<string | null>(null);
  const [snapshotTs, setSnapshotTs] = useState<number>(() => Date.now());
  const [snapshotAuto, setSnapshotAuto] = useState(true);
  const [snapshotFailed, setSnapshotFailed] = useState(false);

  const isPrivate = item?.kind === 'private';
  const title = item
    ? item.kind === 'private'
      ? item.camera.name
      : `${item.camera.waterName} — ${item.camera.cameraLabel}`
    : '';
  const subtitle = item
    ? item.kind === 'private'
      ? item.camera.locationLabel || CAMERA_APP_CATALOG[item.camera.appBrand]?.label || ''
      : [item.camera.city, item.camera.countryCode].filter(Boolean).join(' · ')
    : '';
  const streamMode: CameraStreamMode = item ? item.camera.streamMode : 'app_launch';
  const appBrand: CameraAppBrand =
    item && item.kind === 'private' ? item.camera.appBrand : 'custom_stream';
  const refreshSec = Math.max(10, Math.min(300, Number(item?.camera.refreshSec) || 30));
  const safeStreamUrl = useMemo(
    () => sanitizeCameraUrl(item?.camera.streamUrl, isPrivate),
    [item?.camera.streamUrl, isPrivate]
  );
  const youtubeEmbedUrl = useMemo(
    () => (streamMode === 'youtube_live' ? extractYouTubeEmbedUrl(safeStreamUrl) : null),
    [streamMode, safeStreamUrl]
  );
  const appLaunch = useMemo(() => buildCameraAppLaunchHref(appBrand), [appBrand]);

  const lat = item?.camera.lat;
  const lng = item?.camera.lng;
  const hasGps = typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng);

  // Reset modal transient states when camera changes
  useEffect(() => {
    setHlsError(null);
    setSnapshotFailed(false);
    setSnapshotAuto(true);
    setSnapshotTs(Date.now());
  }, [item]);

  // HLS playback lifecycle
  useEffect(() => {
    if (!item || streamMode !== 'hls_stream' || !safeStreamUrl) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    setHlsError(null);
    let hls: Hls | null = null;

    if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = safeStreamUrl;
      videoEl.play().catch(() => {
        // Autoplay may be blocked until user taps Play
      });
    } else if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hls.loadSource(safeStreamUrl);
      hls.attachMedia(videoEl);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        videoEl.play().catch(() => {
          // User can press Play manually
        });
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setHlsError(
            isSr
              ? 'Stream trenutno nije dostupan ili server blokira direktno učitavanje (CORS). Pokušaj direktan link ispod.'
              : 'Stream is currently unreachable or blocked by CORS. Try opening the direct link below.'
          );
        }
      });
    } else {
      setHlsError(
        isSr
          ? 'Pregledač ne podržava HLS plejer. Otvori stream direktno.'
          : 'Browser does not support HLS playback. Open the stream directly.'
      );
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
      if (videoEl) {
        videoEl.removeAttribute('src');
        videoEl.load();
      }
    };
  }, [item, streamMode, safeStreamUrl, isSr]);

  // Auto-refresh interval for snapshot cameras
  useEffect(() => {
    if (!item || streamMode !== 'snapshot_image' || !snapshotAuto) return;
    const timer = window.setInterval(() => {
      setSnapshotTs(Date.now());
      setSnapshotFailed(false);
    }, refreshSec * 1000);
    return () => window.clearInterval(timer);
  }, [item, streamMode, snapshotAuto, refreshSec]);

  if (!item) return null;

  const brandMeta = CAMERA_APP_CATALOG[appBrand] || CAMERA_APP_CATALOG.icsee;
  const snapshotSrc =
    streamMode === 'snapshot_image' && safeStreamUrl
      ? buildSnapshotUrl(safeStreamUrl, snapshotTs, isPrivate)
      : '';

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/70 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="efh-camera-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] bg-[#141E19] px-4 py-3.5 text-white sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {isPrivate ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  {isSr ? 'Moja privatna kamera' : 'My Private Camera'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0284C7] px-2 py-0.5 text-[11px] font-bold text-white">
                  <Radio className="h-3 w-3 animate-pulse" aria-hidden="true" />
                  {isSr ? 'Javna kamera revira' : 'Public Water Camera'}
                </span>
              )}
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/85">
                {getStreamModeLabel(streamMode, isSr)}
              </span>
            </div>
            <h2
              id="efh-camera-modal-title"
              className="mt-1 truncate font-display text-base font-bold sm:text-lg"
            >
              {title}
            </h2>
            {subtitle && <p className="truncate text-xs text-white/75">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isSr ? 'Zatvori' : 'Close'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Viewer Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {streamMode === 'app_launch' && (
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-5 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#134E3A]/10 text-[#134E3A]">
                <Smartphone className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[#141E19]">
                  {brandMeta.label}
                </h3>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-[#47554E]">
                  {isSr ? brandMeta.hintSr : brandMeta.hintEn}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={appLaunch.href}
                  target={appLaunch.isAndroidIntent ? undefined : '_blank'}
                  rel={appLaunch.isAndroidIntent ? undefined : 'noopener noreferrer'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#0F3F2F]"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  {isSr ? `Otvori u ${brandMeta.label}` : `Open in ${brandMeta.label}`}
                </a>
                {safeStreamUrl && (
                  <a
                    href={safeStreamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-4 py-2.5 text-xs font-bold text-[#141E19] hover:bg-[#EEF2EC]"
                  >
                    <ExternalLink className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                    {isSr ? 'Otvori web portal / link' : 'Open Web Portal / Link'}
                  </a>
                )}
              </div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C6B63]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                {isSr
                  ? 'Privatno: EuroFishHub nikada ne čuva lozinke niti P2P pristupne kodove tvoje kamere.'
                  : 'Private: EuroFishHub never stores camera passwords or P2P access credentials.'}
              </p>
            </div>
          )}

          {streamMode === 'youtube_live' && (
            <div className="space-y-2.5">
              {youtubeEmbedUrl ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <iframe
                    src={youtubeEmbedUrl}
                    title={title}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-xs font-medium text-[#991B1B]">
                  {isSr
                    ? 'YouTube Live link nije ispravno formatiran. Koristi direktan youtube.com/watch?v=... ili youtube.com/live/... link.'
                    : 'YouTube Live link format is invalid. Use a youtube.com/watch?v=... or youtube.com/live/... URL.'}
                </div>
              )}
            </div>
          )}

          {streamMode === 'hls_stream' && (
            <div className="space-y-2.5">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                <video
                  ref={videoRef}
                  controls
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full object-contain"
                />
              </div>
              {hlsError && (
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]">
                  {hlsError}
                </div>
              )}
            </div>
          )}

          {streamMode === 'snapshot_image' && (
            <div className="space-y-3">
              <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-[#0F172A]">
                {snapshotSrc && !snapshotFailed ? (
                  <img
                    src={snapshotSrc}
                    alt={title}
                    onError={() => setSnapshotFailed(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="p-6 text-center text-xs text-white/80 space-y-2">
                    <Camera className="mx-auto h-8 w-8 text-white/50" aria-hidden="true" />
                    <p>
                      {isSr
                        ? 'Slika sa kamere trenutno nije dostupna. Proveri da li je kamera na mreži ili otvori direktan link.'
                        : 'Camera snapshot is currently unavailable. Verify the camera is online or open the direct link.'}
                    </p>
                  </div>
                )}
                <span className="absolute right-2.5 top-2.5 rounded-lg bg-black/70 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                  {new Date(snapshotTs).toLocaleTimeString(isSr ? 'sr-RS' : 'en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSnapshotFailed(false);
                      setSnapshotTs(Date.now());
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSr ? 'Osveži sada' : 'Refresh Now'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnapshotAuto((v) => !v)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                  >
                    {snapshotAuto ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                        {isSr ? `Auto (${refreshSec}s)` : `Auto (${refreshSec}s)`}
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                        {isSr ? 'Pauzirano' : 'Paused'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {streamMode === 'web_embed' && (
            <div className="space-y-2.5">
              {safeStreamUrl ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#0F172A]">
                  <iframe
                    src={safeStreamUrl}
                    title={title}
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    referrerPolicy="no-referrer"
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-xs font-medium text-[#991B1B]">
                  {isSr ? 'Link kamere mora počinjati sa https://.' : 'Camera URL must start with https://.'}
                </div>
              )}
              <p className="text-[11px] text-[#5C6B63]">
                {isSr
                  ? 'Ako portal kamere ne dozvoljava ugrađeni prikaz u okviru, koristi dugme „Otvori u novoj kartici” ispod.'
                  : 'If the camera portal blocks embedded frames, use "Open in new tab" below.'}
              </p>
            </div>
          )}

          {/* Notes + Action Footer */}
          {item.camera.notes && (
            <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-[#47554E]">
              {item.camera.notes}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {hasGps && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Navigacija do lokacije' : 'Navigate to Location'}
                </a>
              )}
              {hasGps && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5C6B63]">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {lat!.toFixed(4)}, {lng!.toFixed(4)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {safeStreamUrl && streamMode !== 'app_launch' && (
                <a
                  href={safeStreamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#0284C7]/35 bg-[#E0F2FE] px-3 text-xs font-bold text-[#0369A1] hover:bg-[#BAE6FD]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Otvori u novoj kartici' : 'Open in New Tab'}
                </a>
              )}
              {isPrivate && streamMode !== 'app_launch' && appBrand !== 'custom_stream' && (
                <a
                  href={appLaunch.href}
                  target={appLaunch.isAndroidIntent ? undefined : '_blank'}
                  rel={appLaunch.isAndroidIntent ? undefined : 'noopener noreferrer'}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  {brandMeta.label}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
