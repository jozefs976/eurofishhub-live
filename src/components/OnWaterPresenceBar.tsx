import React, { useEffect, useMemo, useState } from 'react';
import { Check, MapPin, Radio, Users, Waves, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { WaterPresenceEntry } from '../types/fishing';

interface OnWaterPresenceBarProps {
  activeWaterLabel: string;
  activeCity?: string;
  activeCountryCode?: string;
  currentUserId?: string;
  currentUserName?: string;
  primaryAssocName?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onlineEntries: WaterPresenceEntry[];
  myPresence: WaterPresenceEntry | null;
  onTogglePresence: (payload: {
    isOnWater: boolean;
    waterName: string;
    city?: string;
    countryCode?: string;
    assocName?: string;
    note?: string;
  }) => Promise<void>;
}

function formatTimeAgo(iso: string | undefined, isSr: boolean): string {
  if (!iso) return isSr ? 'upravo' : 'just now';
  const diffMin = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (diffMin < 1) return isSr ? 'upravo' : 'just now';
  if (diffMin < 60) return isSr ? `pre ${diffMin} min` : `${diffMin}m ago`;
  const hrs = Math.floor(diffMin / 60);
  return isSr ? `pre ${hrs} h` : `${hrs}h ago`;
}

export const OnWaterPresenceBar: React.FC<OnWaterPresenceBarProps> = ({
  activeWaterLabel,
  activeCity,
  activeCountryCode,
  currentUserId,
  primaryAssocName,
  isSignedIn,
  onSignIn,
  onlineEntries,
  myPresence,
  onTogglePresence,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const isCurrentlyOnline = Boolean(
    myPresence?.isOnWater &&
      (!myPresence.expiresAtIso || Date.parse(myPresence.expiresAtIso) > Date.now())
  );

  const [waterInput, setWaterInput] = useState(myPresence?.waterName || activeWaterLabel);
  const [noteInput, setNoteInput] = useState(myPresence?.note || '');
  const [saving, setSaving] = useState(false);
  const [showList, setShowList] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isCurrentlyOnline && !waterInput.trim() && activeWaterLabel) {
      setWaterInput(activeWaterLabel);
    }
  }, [activeWaterLabel, isCurrentlyOnline, waterInput]);

  useEffect(() => {
    if (myPresence?.waterName) setWaterInput(myPresence.waterName);
    if (myPresence?.note !== undefined) setNoteInput(myPresence.note || '');
  }, [myPresence?.waterName, myPresence?.note]);

  const activeOnlineAnglers = useMemo(() => {
    const now = Date.now();
    return onlineEntries
      .filter((e) => {
        if (!e.isOnWater) return false;
        if (e.expiresAtIso && !Number.isNaN(Date.parse(e.expiresAtIso))) {
          return Date.parse(e.expiresAtIso) > now;
        }
        return true;
      })
      .sort((a, b) => (b.updatedAtIso || '').localeCompare(a.updatedAtIso || ''));
  }, [onlineEntries]);

  const handleToggle = async () => {
    setErrMsg(null);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    const nextState = !isCurrentlyOnline;
    const resolvedWater = (waterInput.trim() || activeWaterLabel || 'Na vodi').slice(0, 100);
    setSaving(true);
    try {
      await onTogglePresence({
        isOnWater: nextState,
        waterName: resolvedWater,
        city: activeCity?.slice(0, 80),
        countryCode: activeCountryCode?.slice(0, 8),
        assocName: primaryAssocName?.slice(0, 100),
        note: noteInput.trim().slice(0, 140) || undefined,
      });
      if (!nextState) setShowNoteEditor(false);
    } catch (err) {
      setErrMsg(
        err instanceof Error
          ? err.message
          : isSr
            ? 'Nije moguće ažurirati status. Potvrdi nalog pa pokušaj ponovo.'
            : 'Unable to update status. Please verify your account.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await onTogglePresence({
        isOnWater: true,
        waterName: (waterInput.trim() || activeWaterLabel || 'Na vodi').slice(0, 100),
        city: activeCity?.slice(0, 80),
        countryCode: activeCountryCode?.slice(0, 8),
        assocName: primaryAssocName?.slice(0, 100),
        note: noteInput.trim().slice(0, 140) || undefined,
      });
      setShowNoteEditor(false);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : isSr ? 'Greška pri čuvanju.' : 'Save error.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 shadow-sm space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Main On-Water Toggle Checkbox Button */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={isCurrentlyOnline}
            disabled={saving}
            onClick={handleToggle}
            className={`inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border-2 px-4 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
              isCurrentlyOnline
                ? 'border-[#15803D] bg-[#16A34A] text-white hover:bg-[#15803D]'
                : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]'
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                isCurrentlyOnline
                  ? 'border-white bg-white text-[#15803D]'
                  : 'border-[#DC2626] bg-[#DC2626] text-white'
              }`}
              aria-hidden="true"
            >
              {isCurrentlyOnline ? (
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              ) : (
                <X className="h-3.5 w-3.5 stroke-[3]" />
              )}
            </span>
            <Radio className="h-4 w-4" aria-hidden="true" />
            <span>
              {isCurrentlyOnline
                ? isSr
                  ? 'Na vodi sam · ONLINE'
                  : 'On the water · ONLINE'
                : isSr
                  ? 'Nisam na vodi · OFFLINE'
                  : 'Off the water · OFFLINE'}
            </span>
          </button>

          <div className="text-xs text-[#47554E] leading-snug">
            <p className="font-semibold text-[#141E19]">
              {isCurrentlyOnline
                ? isSr
                  ? `Vidljiv si svim članovima kao ONLINE na: ${myPresence?.waterName || waterInput}`
                  : `Visible to all members as ONLINE at: ${myPresence?.waterName || waterInput}`
                : isSr
                  ? 'Štikliraj dugme kada izađeš na vodu — zeleno znači da si online i vidljiv svim članovima.'
                  : 'Check this button when you are on the water — green shows all members you are online.'}
            </p>
            {isCurrentlyOnline && myPresence?.note && (
              <p className="text-[11px] text-[#134E3A] mt-0.5">„{myPresence.note}“</p>
            )}
          </div>
        </div>

        {/* Right Actions: Edit water/note + Online members list toggle */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isSignedIn && (
            <button
              type="button"
              onClick={() => setShowNoteEditor((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#36443D] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {isSr ? 'Voda / Poruka' : 'Water / Note'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowList((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
              activeOnlineAnglers.length > 0
                ? 'border-[#16A34A]/40 bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]'
                : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isSr
                ? `Na vodi sada (${activeOnlineAnglers.length})`
                : `On water now (${activeOnlineAnglers.length})`}
            </span>
          </button>
        </div>
      </div>

      {errMsg && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {errMsg}
        </p>
      )}

      {/* Optional Water & Quick Note Editor */}
      {showNoteEditor && isSignedIn && (
        <form
          onSubmit={handleSaveDetails}
          className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 sm:grid-cols-12"
        >
          <div className="sm:col-span-5">
            <label htmlFor="presence-water" className="block text-[11px] font-semibold text-[#47554E]">
              {isSr ? 'Na kojoj si vodi / lokaciji?' : 'Which river / lake?'}
            </label>
            <input
              id="presence-water"
              type="text"
              maxLength={100}
              value={waterInput}
              onChange={(e) => setWaterInput(e.target.value)}
              placeholder={activeWaterLabel}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
            />
          </div>
          <div className="sm:col-span-5">
            <label htmlFor="presence-note" className="block text-[11px] font-semibold text-[#47554E]">
              {isSr ? 'Kratka poruka članovima (opciono)' : 'Short note for members (optional)'}
            </label>
            <input
              id="presence-note"
              type="text"
              maxLength={140}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={
                isSr ? 'npr. Pecam na feeder, javite se za kafu...' : 'e.g. Feeder fishing near pier...'
              }
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] w-full rounded-xl bg-[#16A34A] px-3 text-xs font-bold text-white hover:bg-[#15803D] disabled:opacity-60"
            >
              {isSr ? 'Sačuvaj' : 'Save'}
            </button>
          </div>
        </form>
      )}

      {/* Live Online Members List */}
      {(showList || activeOnlineAnglers.length > 0) && (
        <div className="border-t border-[#EEF2EC] pt-2.5">
          {activeOnlineAnglers.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">
              {isSr
                ? 'Trenutno nijedan član nije označen kao „Na vodi“. Budi prvi koji će se prijaviti kad kreneš na pecanje.'
                : 'No members are currently marked on the water. Be the first to check in!'}
            </p>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#5C6B63]">
                <span className="inline-flex items-center gap-1.5 text-[#166534]">
                  <Waves className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Članovi trenutno na vodi (ONLINE)' : 'Members currently on the water (ONLINE)'}
                </span>
                {activeOnlineAnglers.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowList((v) => !v)}
                    className="text-[#134E3A] hover:underline"
                  >
                    {showList
                      ? isSr
                        ? 'Prikaži manje'
                        : 'Show less'
                      : isSr
                        ? `Prikaži sve (${activeOnlineAnglers.length})`
                        : `Show all (${activeOnlineAnglers.length})`}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {(showList ? activeOnlineAnglers : activeOnlineAnglers.slice(0, 6)).map((entry) => {
                  const isMe = currentUserId && entry.ownerId === currentUserId;
                  return (
                    <div
                      key={entry.id}
                      className="flex items-start gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs"
                    >
                      <span
                        className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#16A34A]"
                        aria-label="Online"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-bold text-[#141E19]">
                            {entry.displayName}
                            {isMe ? (isSr ? ' (Ti)' : ' (You)') : ''}
                          </p>
                          <span className="shrink-0 font-mono text-[10px] text-[#166534]">
                            {formatTimeAgo(entry.updatedAtIso, isSr)}
                          </span>
                        </div>
                        <p className="truncate text-[11px] font-semibold text-[#134E3A]">
                          {entry.waterName}
                          {entry.assocName ? ` · ${entry.assocName}` : ''}
                        </p>
                        {entry.note && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#36443D]">{entry.note}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
