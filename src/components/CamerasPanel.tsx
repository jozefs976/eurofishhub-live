import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  MapPin,
  Plus,
  Radio,
  ShieldCheck,
  Smartphone,
  Trash2,
  Video,
  Waves,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import {
  ApprovedUserOrgOption,
  CameraAppBrand,
  CameraStreamMode,
  CommercialWater,
  PrivateCamera,
  PublicCameraStreamMode,
  WaterCamera,
} from '../types/fishing';
import {
  buildCameraAppLaunchHref,
  CAMERA_APP_CATALOG,
  CAMERA_APP_LIST,
  detectPublicStreamMode,
  getStreamModeLabel,
  sanitizeCameraUrl,
} from '../utils/cameraLinks';
import { ViewableCamera } from './LiveCameraViewerModal';
import { PremiumGateCard } from './PremiumGateCard';

interface CamerasPanelProps {
  privateCameras: PrivateCamera[];
  waterCameras: WaterCamera[];
  commercialWaters: CommercialWater[];
  selectedLat: number;
  selectedLng: number;
  isSignedIn: boolean;
  isAdmin?: boolean;
  currentUserId?: string;
  approvedUserOrgs?: ApprovedUserOrgOption[];
  isPrivateCamerasLocked?: boolean;
  onOpenCodeModal?: () => void;
  onSignIn?: () => void;
  onSavePrivateCamera: (cam: Omit<PrivateCamera, 'id' | 'ownerId' | 'createdAtIso'>) => Promise<void>;
  onDeletePrivateCamera: (id: string) => Promise<void>;
  onSubmitWaterCamera?: (
    cam: Omit<
      WaterCamera,
      'id' | 'ownerId' | 'authorName' | 'approvalStatus' | 'isPublic' | 'createdAtIso'
    >
  ) => Promise<void>;
  onDeleteWaterCamera?: (id: string) => Promise<void>;
  onFocusMapPoint: (lat: number, lng: number) => void;
  onOpenViewer: (item: ViewableCamera) => void;
}

export const CamerasPanel: React.FC<CamerasPanelProps> = ({
  privateCameras,
  waterCameras,
  commercialWaters,
  selectedLat,
  selectedLng,
  isSignedIn,
  isAdmin = false,
  currentUserId,
  approvedUserOrgs = [],
  isPrivateCamerasLocked = false,
  onOpenCodeModal,
  onSignIn,
  onSavePrivateCamera,
  onDeletePrivateCamera,
  onSubmitWaterCamera,
  onDeleteWaterCamera,
  onFocusMapPoint,
  onOpenViewer,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const canPublishPublicCamera = isAdmin || approvedUserOrgs.length > 0;

  // Private camera form state
  const [showPrivateForm, setShowPrivateForm] = useState(false);
  const [privName, setPrivName] = useState('');
  const [privLocation, setPrivLocation] = useState('');
  const [privBrand, setPrivBrand] = useState<CameraAppBrand>('icsee');
  const [privMode, setPrivMode] = useState<CameraStreamMode>('app_launch');
  const [privUrl, setPrivUrl] = useState('');
  const [privRefreshSec, setPrivRefreshSec] = useState('30');
  const [privPinOnMap, setPrivPinOnMap] = useState(true);
  const [privNotes, setPrivNotes] = useState('');
  const [privSaving, setPrivSaving] = useState(false);
  const [privError, setPrivError] = useState<string | null>(null);

  // Public revir camera form state
  const [showPublicForm, setShowPublicForm] = useState(false);
  const [pubOrgKey, setPubOrgKey] = useState(() =>
    approvedUserOrgs[0] ? `${approvedUserOrgs[0].orgKind}:${approvedUserOrgs[0].orgId}` : ''
  );
  const [pubWaterId, setPubWaterId] = useState('');
  const [pubWaterName, setPubWaterName] = useState('');
  const [pubLabel, setPubLabel] = useState('');
  const [pubCity, setPubCity] = useState('');
  const [pubCountry, setPubCountry] = useState(() => enabledCountries[0]?.code || 'RS');
  const [pubMode, setPubMode] = useState<PublicCameraStreamMode>('youtube_live');
  const [pubUrl, setPubUrl] = useState('');
  const [pubRefreshSec, setPubRefreshSec] = useState('30');
  const [pubShowOnMap, setPubShowOnMap] = useState(true);
  const [pubNotes, setPubNotes] = useState('');
  const [pubDeclaration, setPubDeclaration] = useState(false);
  const [pubSaving, setPubSaving] = useState(false);
  const [pubFeedback, setPubFeedback] = useState<string | null>(null);
  const [pubError, setPubError] = useState<string | null>(null);
  const [showOrgRequiredNotice, setShowOrgRequiredNotice] = useState(false);

  const visibleWaterCameras = useMemo(() => {
    return waterCameras.filter(
      (c) =>
        c.approvalStatus === 'approved' ||
        isAdmin ||
        (currentUserId && c.ownerId === currentUserId)
    );
  }, [waterCameras, isAdmin, currentUserId]);

  const handleSelectWaterOption = (waterId: string) => {
    setPubWaterId(waterId);
    const chosen = commercialWaters.find((w) => w.id === waterId);
    if (chosen) {
      setPubWaterName(chosen.name);
      if (chosen.city) setPubCity(chosen.city);
      if (chosen.countryCode) setPubCountry(chosen.countryCode);
    }
  };

  const handlePrivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrivError(null);
    const trimmedName = privName.trim();
    if (!trimmedName) return;

    const cleanUrl = privUrl.trim() ? sanitizeCameraUrl(privUrl, true) : '';
    if (privMode !== 'app_launch' && !cleanUrl) {
      setPrivError(
        isSr
          ? 'Unesi ispravan https:// link za direktan stream (YouTube Live, HLS .m3u8, snapshot sliku ili web portal).'
          : 'Enter a valid https:// stream URL (YouTube Live, HLS .m3u8, snapshot image, or web portal).'
      );
      return;
    }
    if (privUrl.trim() && !cleanUrl) {
      setPrivError(
        isSr
          ? 'Link kamere mora počinjati sa https:// ili http://.'
          : 'Camera URL must start with https:// or http://.'
      );
      return;
    }

    setPrivSaving(true);
    try {
      await onSavePrivateCamera({
        name: trimmedName.slice(0, 80),
        locationLabel: privLocation.trim().slice(0, 100) || undefined,
        appBrand: privBrand,
        streamMode: privMode,
        streamUrl: cleanUrl || undefined,
        refreshSec:
          privMode === 'snapshot_image'
            ? Math.max(10, Math.min(300, Number(privRefreshSec) || 30))
            : undefined,
        lat: privPinOnMap ? Number(selectedLat.toFixed(5)) : undefined,
        lng: privPinOnMap ? Number(selectedLng.toFixed(5)) : undefined,
        showOnPrivateMap: privPinOnMap,
        notes: privNotes.trim().slice(0, 240) || undefined,
      });
      setPrivName('');
      setPrivLocation('');
      setPrivUrl('');
      setPrivNotes('');
      setShowPrivateForm(false);
    } finally {
      setPrivSaving(false);
    }
  };

  const handlePublicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSubmitWaterCamera) return;
    setPubError(null);
    setPubFeedback(null);

    const trimmedWater = pubWaterName.trim();
    const trimmedLabel = pubLabel.trim();
    const safeUrl = sanitizeCameraUrl(pubUrl, false);

    if (!trimmedWater || !trimmedLabel) {
      setPubError(isSr ? 'Unesi naziv revira/vode i naziv kadra kamere.' : 'Enter water name and camera label.');
      return;
    }
    if (!safeUrl) {
      setPubError(
        isSr
          ? 'Javne kamere revira moraju imati bezbedan https:// link (YouTube Live, HLS .m3u8, snapshot ili web link).'
          : 'Public water cameras require a valid https:// URL.'
      );
      return;
    }
    if (!pubDeclaration) {
      setPubError(
        isSr
          ? 'Potvrdi izjavu o javnom kadru vode i obale pre slanja.'
          : 'Please confirm the public water-view privacy declaration.'
      );
      return;
    }

    if (!canPublishPublicCamera) {
      setPubError(
        isSr
          ? 'Javne kamere mogu prijavljivati isključivo odobrene registrovane organizacije (udruženja, savezi i komercijalni reviri).'
          : 'Public cameras can only be submitted by approved registered organizations.'
      );
      return;
    }

    const chosenOrg =
      approvedUserOrgs.find((o) => `${o.orgKind}:${o.orgId}` === pubOrgKey) ||
      approvedUserOrgs[0];

    if (!isAdmin && !chosenOrg) {
      setPubError(
        isSr
          ? 'Izaberite odobrenu organizaciju u čije ime objavljujete kameru.'
          : 'Select an approved organization to publish this camera.'
      );
      return;
    }

    const linkedWater = commercialWaters.find((w) => w.id === pubWaterId);
    const camLat = pubShowOnMap
      ? typeof linkedWater?.lat === 'number'
        ? linkedWater.lat
        : Number(selectedLat.toFixed(5))
      : undefined;
    const camLng = pubShowOnMap
      ? typeof linkedWater?.lng === 'number'
        ? linkedWater.lng
        : Number(selectedLng.toFixed(5))
      : undefined;

    setPubSaving(true);
    try {
      await onSubmitWaterCamera({
        orgKind: chosenOrg?.orgKind,
        orgId: chosenOrg?.orgId,
        orgName: chosenOrg?.orgName,
        waterId: pubWaterId || undefined,
        waterName: trimmedWater.slice(0, 100),
        cameraLabel: trimmedLabel.slice(0, 80),
        countryCode: pubCountry || 'RS',
        city: pubCity.trim().slice(0, 80) || undefined,
        streamMode: pubMode,
        streamUrl: safeUrl,
        refreshSec:
          pubMode === 'snapshot_image'
            ? Math.max(10, Math.min(300, Number(pubRefreshSec) || 30))
            : undefined,
        lat: camLat,
        lng: camLng,
        showOnMap: pubShowOnMap,
        publicViewDeclarationAccepted: true,
        legalDisclaimerVersion: 'v1.0',
        notes: pubNotes.trim().slice(0, 240) || undefined,
      });
      setPubWaterId('');
      setPubWaterName('');
      setPubLabel('');
      setPubCity('');
      setPubUrl('');
      setPubNotes('');
      setPubDeclaration(false);
      setShowPublicForm(false);
      setPubFeedback(
        isAdmin
          ? isSr
            ? 'Javna kamera revira je odmah objavljena i vidljiva na mapi.'
            : 'Public water camera published immediately.'
          : isSr
            ? 'Kamera revira je poslata na odobrenje Adminu / Moderatoru. Biće vidljiva svim ribolovcima čim bude odobrena.'
            : 'Camera submitted for Admin/Moderator approval.'
      );
    } catch {
      setPubError(
        isSr
          ? 'Greška pri slanju kamere. Proveri da li si prijavljen i pokušaj ponovo.'
          : 'Failed to submit camera. Make sure you are signed in and try again.'
      );
    } finally {
      setPubSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* SECTION A: My Private Surveillance Cameras (iCSee, Hik-Connect, EZVIZ, Tuya, Stream) */}
      {isPrivateCamerasLocked ? (
        <PremiumGateCard
          title={
            isSr
              ? 'Moje privatne kamere (iCSee / Hik-Connect / HLS) su Premijum modul'
              : 'My Private Cameras (iCSee / Hik-Connect / HLS) is a Premium module'
          }
          description={
            isSr
              ? 'Otključajte povezivanje svojih privatnih kamera sa čamca, splava, vikendice ili kampa unosom pojedinačnog pristupnog koda (30, 60, 180 ili 365 dana).'
              : 'Unlock private camera links for your boat, cabin, or camp with a single-use Premium access code.'
          }
          isSignedIn={isSignedIn}
          onOpenCodeModal={() => (onOpenCodeModal ? onOpenCodeModal() : onSignIn?.())}
        />
      ) : (
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#141E19]">
                <Lock className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                {isSr ? 'Moje privatne kamere (iCSee / nadzor)' : 'My Private Cameras (iCSee / CCTV)'}
              </h3>
              <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[11px] font-bold text-[#134E3A]">
                {isSr ? 'Vidljivo samo tebi' : 'Private only'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5C6B63]">
              {isSr
                ? 'Poveži svoju kameru sa splava, čamca, vikendice ili kampa (iCSee, Hik-Connect, EZVIZ, DMSS, Tuya, Reolink ili direktan YouTube/HLS stream). Lozinke se nikad ne čuvaju u aplikaciji.'
                : 'Connect your private boat, dock, cabin, or camp camera (iCSee, Hik-Connect, EZVIZ, DMSS, Tuya, Reolink, or direct YouTube/HLS stream). Passwords are never stored.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPrivError(null);
              setShowPrivateForm((v) => !v);
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#0F3F2F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showPrivateForm
              ? isSr
                ? 'Zatvori formu'
                : 'Close Form'
              : isSr
                ? 'Dodaj moju kameru'
                : 'Add My Camera'}
          </button>
        </div>

        {showPrivateForm && (
          <form
            onSubmit={handlePrivateSubmit}
            className="rounded-2xl border border-[#134E3A]/25 bg-[#F7F8F5] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Naziv kamere *' : 'Camera Name *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={privName}
                  onChange={(e) => setPrivName(e.target.value)}
                  placeholder={isSr ? 'npr. Splav Dunav / Čamac marina' : 'e.g. Boat Dock / Cabin'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Lokacija / Reka (opciono)' : 'Location / River (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={privLocation}
                  onChange={(e) => setPrivLocation(e.target.value)}
                  placeholder={isSr ? 'npr. Dunav km 1185, vikendica' : 'e.g. Danube km 1185'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Aplikacija / Brend kamere' : 'Camera App / Brand'}
                </label>
                <select
                  value={privBrand}
                  onChange={(e) => {
                    const next = e.target.value as CameraAppBrand;
                    setPrivBrand(next);
                    if (next === 'custom_stream' && privMode === 'app_launch') {
                      setPrivMode('youtube_live');
                    }
                  }}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                >
                  {CAMERA_APP_LIST.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Način otvaranja / pregleda' : 'Viewing Mode'}
                </label>
                <select
                  value={privMode}
                  onChange={(e) => setPrivMode(e.target.value as CameraStreamMode)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                >
                  <option value="app_launch">
                    {isSr ? 'Brzo otvori u iCSee / mobilnoj aplikaciji' : 'Quick Launch in Mobile App (iCSee, etc.)'}
                  </option>
                  <option value="youtube_live">YouTube Live (Unlisted / privatni link)</option>
                  <option value="hls_stream">HLS Live Stream (.m3u8)</option>
                  <option value="snapshot_image">
                    {isSr ? 'Slika uživo (auto-osvežavanje)' : 'Live Snapshot Image (auto-refresh)'}
                  </option>
                  <option value="web_embed">
                    {isSr ? 'Web portal / kamera link (https://)' : 'Web Portal / Camera URL'}
                  </option>
                </select>
              </div>
            </div>

            <p className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-[11px] text-[#47554E]">
              {isSr ? CAMERA_APP_CATALOG[privBrand].hintSr : CAMERA_APP_CATALOG[privBrand].hintEn}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className={privMode === 'snapshot_image' ? 'sm:col-span-2' : 'sm:col-span-3'}>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {privMode === 'app_launch'
                    ? isSr
                      ? 'Opcioni web link kamere (ostavi prazno za direktno otvaranje iCSee aplikacije)'
                      : 'Optional web URL (leave blank to launch mobile app directly)'
                    : isSr
                      ? 'Link streama / slike (https://...) *'
                      : 'Stream / Snapshot URL (https://...) *'}
                </label>
                <input
                  type="url"
                  required={privMode !== 'app_launch'}
                  maxLength={500}
                  value={privUrl}
                  onChange={(e) => setPrivUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-xs text-[#141E19]"
                />
              </div>
              {privMode === 'snapshot_image' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                    {isSr ? 'Osvežavanje (sek)' : 'Refresh (sec)'}
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={300}
                    value={privRefreshSec}
                    onChange={(e) => setPrivRefreshSec(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Napomena (NIKAD ne upisuj lozinku)' : 'Notes (NEVER enter passwords)'}
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={privNotes}
                  onChange={(e) => setPrivNotes(e.target.value)}
                  placeholder={isSr ? 'npr. 4G solarna kamera, gleda ka pontonu' : 'e.g. 4G solar cam facing pier'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              <label className="flex items-center gap-2.5 self-end rounded-xl border border-[#DDE3DA] bg-white px-3 py-2.5 text-xs font-semibold text-[#141E19] cursor-pointer">
                <input
                  type="checkbox"
                  checked={privPinOnMap}
                  onChange={(e) => setPrivPinOnMap(e.target.checked)}
                  className="h-4 w-4 accent-[#134E3A]"
                />
                <span>
                  {isSr
                    ? `Prikaži na mojoj privatnoj mapi (${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)})`
                    : `Pin on my private map (${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)})`}
                </span>
              </label>
            </div>

            {privError && (
              <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {privError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPrivateForm(false)}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
              >
                {isSr ? 'Otkaži' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={privSaving}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {privSaving
                  ? isSr
                    ? 'Čuvam...'
                    : 'Saving...'
                  : isSr
                    ? 'Sačuvaj privatnu kameru'
                    : 'Save Private Camera'}
              </button>
            </div>
          </form>
        )}

        {privateCameras.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-center text-xs text-[#5C6B63]">
            {isSr
              ? 'Još nemaš sačuvanu privatnu kameru. Klikni „Dodaj moju kameru” da povežeš iCSee ili svoju kameru sa splava/čamca.'
              : 'No private cameras saved yet. Click "Add My Camera" to connect iCSee or your own boat/cabin camera.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {privateCameras.map((cam) => {
              const brandMeta = CAMERA_APP_CATALOG[cam.appBrand] || CAMERA_APP_CATALOG.icsee;
              const launch = buildCameraAppLaunchHref(cam.appBrand);
              const hasGps = typeof cam.lat === 'number' && typeof cam.lng === 'number';
              return (
                <article
                  key={cam.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#141E19] px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {brandMeta.label}
                      </span>
                      <span className="text-[11px] font-medium text-[#5C6B63]">
                        {getStreamModeLabel(cam.streamMode, isSr)}
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#141E19]">{cam.name}</h4>
                    {cam.locationLabel && (
                      <p className="text-xs text-[#47554E]">{cam.locationLabel}</p>
                    )}
                    {cam.notes && <p className="text-[11px] text-[#5C6B63]">{cam.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {cam.streamMode === 'app_launch' ? (
                      <>
                        <a
                          href={launch.href}
                          target={launch.isAndroidIntent ? undefined : '_blank'}
                          rel={launch.isAndroidIntent ? undefined : 'noopener noreferrer'}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                        >
                          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                          {isSr ? `Otvori u ${brandMeta.label}` : `Open ${brandMeta.label}`}
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenViewer({ kind: 'private', camera: cam })}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                          {isSr ? 'Detalji' : 'Details'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenViewer({ kind: 'private', camera: cam })}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                      >
                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSr ? 'Gledaj uživo' : 'Watch Live'}
                      </button>
                    )}

                    {hasGps && (
                      <button
                        type="button"
                        onClick={() => onFocusMapPoint(cam.lat!, cam.lng!)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSr ? 'Na mapi' : 'On Map'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeletePrivateCamera(cam.id)}
                      aria-label={isSr ? 'Obriši kameru' : 'Delete camera'}
                      className="ml-auto inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#FCA5A5] bg-white text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      )}

      {/* SECTION B: Public Live Cameras from Fishing Waters & Commercial Revirs */}
      <section className="rounded-2xl border border-[#0284C7]/30 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#141E19]">
                <Radio className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                {isSr ? 'Kamere uživo sa revira i voda' : 'Live Cameras from Waters & Revirs'}
              </h3>
              <span className="rounded-md bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold text-[#0369A1]">
                {visibleWaterCameras.filter((c) => c.approvalStatus === 'approved').length}{' '}
                {isSr ? 'aktivnih' : 'live'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5C6B63]">
              {isSr
                ? 'Javne kamere komercijalnih jezera, revira i udruženja za proveru vremena, vetra, leda i vodostaja pre polaska na vodu. Objavu mogu slati isključivo odobrene registrovane organizacije uz pravnu izjavu i odobrenje Admina/Moderatora.'
                : 'Public live cameras from approved commercial lakes, revirs, and clubs. Submissions are restricted strictly to approved registered organizations with a legal liability declaration.'}
            </p>
          </div>
          {onSubmitWaterCamera && (
            <button
              type="button"
              onClick={() => {
                if (!isSignedIn) {
                  onSignIn?.();
                  return;
                }
                if (!canPublishPublicCamera) {
                  setShowOrgRequiredNotice(true);
                  return;
                }
                setShowOrgRequiredNotice(false);
                setPubError(null);
                setPubFeedback(null);
                setShowPublicForm((v) => !v);
              }}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#0369A1]"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {showPublicForm
                ? isSr
                  ? 'Zatvori formu'
                  : 'Close Form'
                : isSr
                  ? 'Prijavi kameru revira'
                  : 'Submit Water Camera'}
            </button>
          )}
        </div>

        {showOrgRequiredNotice && (
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-3.5 py-3 text-xs font-semibold text-[#92400E]">
            {isSr
              ? 'Javne kamere uživo mogu prijavljivati isključivo odobrene registrovane organizacije (udruženja, savezi/asocijacije i komercijalni reviri). Registrujte svoju organizaciju u Centru za registraciju i sačekajte odobrenje Administratora.'
              : 'Public live cameras can only be submitted by approved registered organizations (associations, federations, or commercial revirs). Register your organization first and wait for Admin approval.'}
          </div>
        )}

        {pubFeedback && (
          <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3.5 py-2.5 text-xs font-semibold text-[#134E3A]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{pubFeedback}</span>
          </div>
        )}

        {showPublicForm && onSubmitWaterCamera && canPublishPublicCamera && (
          <form
            onSubmit={handlePublicSubmit}
            className="rounded-2xl border border-[#0284C7]/25 bg-[#F0F9FF]/60 p-4 space-y-3"
          >
            {approvedUserOrgs.length > 0 && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Odobrena organizacija koja objavljuje kameru *' : 'Approved Publishing Organization *'}
                </label>
                <select
                  value={pubOrgKey || `${approvedUserOrgs[0].orgKind}:${approvedUserOrgs[0].orgId}`}
                  onChange={(e) => setPubOrgKey(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                >
                  {approvedUserOrgs.map((org) => (
                    <option key={`${org.orgKind}:${org.orgId}`} value={`${org.orgKind}:${org.orgId}`}>
                      {org.orgName} (
                      {org.orgKind === 'association'
                        ? 'Udruženje'
                        : org.orgKind === 'federation'
                          ? 'Savez / Asocijacija'
                          : 'Komercijalni revir'}
                      )
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {commercialWaters.length > 0 && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                    {isSr ? 'Poveži sa registrovanim revirom (opciono)' : 'Link Registered Water (optional)'}
                  </label>
                  <select
                    value={pubWaterId}
                    onChange={(e) => handleSelectWaterOption(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  >
                    <option value="">
                      {isSr ? '— Unesi naziv vode ručno —' : '— Enter water name manually —'}
                    </option>
                    {commercialWaters.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} {w.city ? `(${w.city})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Naziv revira / jezera / reke *' : 'Revir / Lake / River Name *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={pubWaterName}
                  onChange={(e) => setPubWaterName(e.target.value)}
                  placeholder={isSr ? 'npr. Jezero Mika Alas / Revir Gradac' : 'e.g. Lake Carp Paradise'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Naziv kadra kamere *' : 'Camera View Label *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={pubLabel}
                  onChange={(e) => setPubLabel(e.target.value)}
                  placeholder={isSr ? 'npr. Pozicije 1–10 / Brana' : 'e.g. Pegs 1–10 / Main Dam'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Mesto / Grad' : 'City'}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={pubCity}
                  onChange={(e) => setPubCity(e.target.value)}
                  placeholder={isSr ? 'npr. Krnjača, Beograd' : 'e.g. Belgrade'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              {isMultiCountry && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                    {isSr ? 'Država' : 'Country'}
                  </label>
                  <select
                    value={pubCountry}
                    onChange={(e) => setPubCountry(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                  >
                    {enabledCountries.map((cItem) => (
                      <option key={cItem.code} value={cItem.code}>
                        {cItem.names[lang] || cItem.names.en}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Tip javnog prenosa' : 'Live Stream Type'}
                </label>
                <select
                  value={pubMode}
                  onChange={(e) => setPubMode(e.target.value as PublicCameraStreamMode)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                >
                  <option value="youtube_live">YouTube Live</option>
                  <option value="hls_stream">HLS Live (.m3u8)</option>
                  <option value="snapshot_image">
                    {isSr ? 'Slika uživo (Snapshot)' : 'Live Snapshot Image'}
                  </option>
                  <option value="web_embed">
                    {isSr ? 'Web link kamere (https://)' : 'Web Camera Portal'}
                  </option>
                </select>
              </div>
              <div className={pubMode === 'snapshot_image' ? 'sm:col-span-1' : 'sm:col-span-2'}>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'HTTPS Link prenosa *' : 'HTTPS Stream URL *'}
                </label>
                <input
                  type="url"
                  required
                  maxLength={500}
                  value={pubUrl}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPubUrl(v);
                    if (v.trim().startsWith('https://')) {
                      setPubMode(detectPublicStreamMode(v));
                    }
                  }}
                  placeholder="https://youtube.com/live/... ili https://.../stream.m3u8"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-xs text-[#141E19]"
                />
              </div>
              {pubMode === 'snapshot_image' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                    {isSr ? 'Osvežavanje (sek)' : 'Refresh (sec)'}
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={300}
                    value={pubRefreshSec}
                    onChange={(e) => setPubRefreshSec(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Kratak opis (opciono)' : 'Short Description (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={pubNotes}
                  onChange={(e) => setPubNotes(e.target.value)}
                  placeholder={isSr ? 'npr. Pogled na istočnu obalu i talase' : 'e.g. Wide view of eastern bank'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              <label className="flex items-center gap-2.5 self-end rounded-xl border border-[#DDE3DA] bg-white px-3 py-2.5 text-xs font-semibold text-[#141E19] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pubShowOnMap}
                  onChange={(e) => setPubShowOnMap(e.target.checked)}
                  className="h-4 w-4 accent-[#0284C7]"
                />
                <span>
                  {isSr
                    ? `Prikaži pin kamere na javnoj mapi (${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)})`
                    : `Show camera pin on public map (${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)})`}
                </span>
              </label>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border-2 border-[#0284C7]/40 bg-white p-3.5 text-xs text-[#141E19] cursor-pointer">
              <input
                type="checkbox"
                checked={pubDeclaration}
                onChange={(e) => setPubDeclaration(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#0284C7]"
              />
              <span className="leading-relaxed">
                {isSr ? (
                  <>
                    <strong>PRAVNA IZJAVA I OSLOBOĐENJE ODGOVORNOSTI (v1.0):</strong> Pod punom krivičnom i materijalnom odgovornošću potvrđujem da sam ovlašćeno lice registrovane organizacije, da javna kamera snima isključivo široki javni kadar vode i obale (bez prepoznatljivih lica, registarskih tablica i privatnih poseda), da imamo sve zakonske dozvole (uključujući GDPR / zaštitu podataka o ličnosti), te da <strong>platforma EuroFishHub i njen vlasnik/administrator ne snose nikakvu pravnu, materijalnu ni krivičnu odgovornost</strong> za sadržaj, rad ili zakonitost ovog video prenosa. Sva odgovornost je isključivo na organizaciji koja objavljuje kameru.
                  </>
                ) : (
                  <>
                    <strong>LEGAL DECLARATION & LIABILITY WAIVER (v1.0):</strong> Under full legal and financial responsibility, I confirm I am an authorized representative of this registered organization, that this public camera captures only a wide public view of the water/shore (no identifiable faces, license plates, or private property), complies with all privacy/GDPR laws, and that <strong>EuroFishHub and its owner/administrator bear zero legal, financial, or criminal liability</strong> for the stream content or legality. All responsibility rests solely with the publishing organization.
                  </>
                )}
              </span>
            </label>

            {pubError && (
              <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {pubError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPublicForm(false)}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
              >
                {isSr ? 'Otkaži' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={pubSaving}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 text-xs font-bold text-white hover:bg-[#0369A1] disabled:opacity-60"
              >
                <Radio className="h-4 w-4" aria-hidden="true" />
                {pubSaving
                  ? isSr
                    ? 'Šaljem...'
                    : 'Submitting...'
                  : isSr
                    ? 'Pošalji kameru revira'
                    : 'Submit Water Camera'}
              </button>
            </div>
          </form>
        )}

        {visibleWaterCameras.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-center text-xs text-[#5C6B63]">
            <Waves className="mx-auto mb-2 h-7 w-7 text-[#8B9B92]" aria-hidden="true" />
            {isSr
              ? 'Trenutno nema objavljenih javnih kamera revira. Vlasnici komercijalnih jezera i udruženja mogu prijaviti svoju kameru uživo iznad.'
              : 'No public water cameras published yet. Commercial water owners and clubs can submit their live stream above.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleWaterCameras.map((cam) => {
              const isOwner = Boolean(currentUserId && cam.ownerId === currentUserId);
              const hasGps = typeof cam.lat === 'number' && typeof cam.lng === 'number';
              return (
                <article
                  key={cam.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {cam.approvalStatus === 'approved' ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#0284C7] px-2 py-0.5 text-[10px] font-bold text-white">
                          <Radio className="h-3 w-3" aria-hidden="true" />
                          {isSr ? 'Uživo revir' : 'Live Water'}
                        </span>
                      ) : cam.approvalStatus === 'pending' ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {isSr ? 'Čeka odobrenje admina' : 'Pending approval'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                          {isSr ? 'Odbijeno' : 'Rejected'}
                        </span>
                      )}
                      <span className="text-[11px] font-medium text-[#5C6B63]">
                        {getStreamModeLabel(cam.streamMode, isSr)}
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#141E19]">
                      {cam.waterName} — {cam.cameraLabel}
                    </h4>
                    <p className="text-xs text-[#47554E]">
                      {[cam.city, cam.countryCode].filter(Boolean).join(' · ') || cam.authorName}
                    </p>
                    {cam.notes && <p className="text-[11px] text-[#5C6B63]">{cam.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenViewer({ kind: 'public', camera: cam })}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 text-xs font-bold text-white hover:bg-[#0369A1]"
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      {isSr ? 'Gledaj uživo' : 'Watch Live'}
                    </button>
                    {hasGps && (
                      <button
                        type="button"
                        onClick={() => onFocusMapPoint(cam.lat!, cam.lng!)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSr ? 'Na mapi' : 'On Map'}
                      </button>
                    )}
                    {(isOwner || isAdmin) && onDeleteWaterCamera && (
                      <button
                        type="button"
                        onClick={() => onDeleteWaterCamera(cam.id)}
                        aria-label={isSr ? 'Obriši kameru' : 'Delete camera'}
                        className="ml-auto inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#FCA5A5] bg-white text-[#991B1B] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
