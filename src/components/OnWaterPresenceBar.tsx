import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Globe2,
  LocateFixed,
  Lock,
  MapPin,
  MessageCircle,
  Radio,
  Send,
  Trash2,
  Users,
  Waves,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { OnWaterDirectMessage, WaterPresenceEntry } from '../types/fishing';

export const PUBLIC_WATER_ROOM_ID = 'PUBLIC_WATER_ROOM';

interface OnWaterPresenceBarProps {
  activeWaterLabel: string;
  activeCity?: string;
  activeCountryCode?: string;
  stationLat?: number;
  stationLng?: number;
  currentUserId?: string;
  currentUserName?: string;
  primaryAssocName?: string;
  isAdmin?: boolean;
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
    lat?: number;
    lng?: number;
  }) => Promise<void>;
  onWaterMessages?: OnWaterDirectMessage[];
  onSendOnWaterMessage?: (
    recipient: { uid: string; displayName: string; waterName?: string },
    text: string
  ) => Promise<void>;
  onDeleteOnWaterMessage?: (msgId: string) => Promise<void>;
  onClearMyOnWaterMessages?: (msgIds: string[]) => Promise<void>;
}

const RADAR_RADIUS_KM = 15;
const WATER_PRESENCE_TTL_MS = 24 * 60 * 60 * 1000;

function isPresenceStillActive(entry: WaterPresenceEntry | null | undefined, nowMs: number): boolean {
  if (!entry || !entry.isOnWater) return false;
  if (entry.expiresAtIso) {
    const exp = Date.parse(entry.expiresAtIso);
    if (!Number.isNaN(exp)) return exp > nowMs;
  }
  if (entry.updatedAtIso) {
    const upd = Date.parse(entry.updatedAtIso);
    if (!Number.isNaN(upd)) return nowMs - upd < WATER_PRESENCE_TTL_MS;
  }
  return true;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getBrowserCoords(timeoutMs = 5000): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
      },
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 }
    );
  });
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
  stationLat,
  stationLng,
  currentUserId,
  primaryAssocName,
  isAdmin = false,
  isSignedIn,
  onSignIn,
  onlineEntries,
  myPresence,
  onTogglePresence,
  onWaterMessages = [],
  onSendOnWaterMessage,
  onDeleteOnWaterMessage,
  onClearMyOnWaterMessages,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const [nowTickMs, setNowTickMs] = useState(() => Date.now());
  const autoTurnOffTriggeredRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTickMs(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Automatically turns off silently after 24 hours if the angler forgets to toggle off
  const isCurrentlyOnline = isPresenceStillActive(myPresence, nowTickMs);

  useEffect(() => {
    if (!myPresence?.isOnWater || isCurrentlyOnline) {
      autoTurnOffTriggeredRef.current = null;
      return;
    }
    const stamp = myPresence.expiresAtIso || myPresence.updatedAtIso || 'expired';
    if (autoTurnOffTriggeredRef.current === stamp) return;
    autoTurnOffTriggeredRef.current = stamp;
    void onTogglePresence({
      isOnWater: false,
      waterName: myPresence.waterName || activeWaterLabel,
      city: myPresence.city || activeCity,
      countryCode: myPresence.countryCode || activeCountryCode,
    }).catch(() => {
      // Silent fallback; local UI already reflects offline state
    });
  }, [
    myPresence,
    isCurrentlyOnline,
    onTogglePresence,
    activeWaterLabel,
    activeCity,
    activeCountryCode,
  ]);

  const [waterInput, setWaterInput] = useState(myPresence?.waterName || activeWaterLabel);
  const [noteInput, setNoteInput] = useState(myPresence?.note || '');
  const [saving, setSaving] = useState(false);
  const [showList, setShowList] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [myCoords, setMyCoords] = useState<{ lat: number; lng: number } | null>(() => {
    if (typeof myPresence?.lat === 'number' && typeof myPresence?.lng === 'number') {
      return { lat: myPresence.lat, lng: myPresence.lng };
    }
    return null;
  });

  // Unified Public + Private 1-on-1 On-Water Chat state
  const [chatMode, setChatMode] = useState<'closed' | 'public' | 'private'>('closed');
  const [chatPartner, setChatPartner] = useState<{
    uid: string;
    displayName: string;
    waterName?: string;
    distanceKm?: number | null;
  } | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [deletingMsgId, setDeletingMsgId] = useState<string | null>(null);
  const [confirmClearChat, setConfirmClearChat] = useState(false);
  const [clearingChat, setClearingChat] = useState(false);
  const [publicClearedBeforeIso, setPublicClearedBeforeIso] = useState<string>(() => {
    try {
      return localStorage.getItem('efh_public_water_cleared_iso_v1') || '';
    } catch {
      return '';
    }
  });
  const [chatErr, setChatErr] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isCurrentlyOnline && !waterInput.trim() && activeWaterLabel) {
      setWaterInput(activeWaterLabel);
    }
  }, [activeWaterLabel, isCurrentlyOnline, waterInput]);

  useEffect(() => {
    if (myPresence?.waterName) setWaterInput(myPresence.waterName);
    if (myPresence?.note !== undefined) setNoteInput(myPresence.note || '');
    if (typeof myPresence?.lat === 'number' && typeof myPresence?.lng === 'number') {
      setMyCoords({ lat: myPresence.lat, lng: myPresence.lng });
    }
  }, [myPresence?.waterName, myPresence?.note, myPresence?.lat, myPresence?.lng]);

  // Passive GPS refresh on mount when already online or viewing radar
  useEffect(() => {
    if (myCoords) return;
    let cancelled = false;
    getBrowserCoords(4000).then((coords) => {
      if (!cancelled && coords) setMyCoords(coords);
    });
    return () => {
      cancelled = true;
    };
  }, [myCoords]);

  const referenceCoords = useMemo(() => {
    if (myCoords) return myCoords;
    if (typeof stationLat === 'number' && typeof stationLng === 'number') {
      return { lat: stationLat, lng: stationLng };
    }
    return null;
  }, [myCoords, stationLat, stationLng]);

  const nearbyOnlineAnglers = useMemo(() => {
    const results: Array<{ entry: WaterPresenceEntry; distanceKm: number | null }> = [];
    for (const entry of onlineEntries) {
      if (!isPresenceStillActive(entry, nowTickMs)) continue;
      const isMe = Boolean(currentUserId && entry.ownerId === currentUserId);
      let dist: number | null = null;
      if (
        referenceCoords &&
        typeof entry.lat === 'number' &&
        typeof entry.lng === 'number'
      ) {
        dist = haversineKm(referenceCoords.lat, referenceCoords.lng, entry.lat, entry.lng);
        if (!isMe && dist > RADAR_RADIUS_KM) continue;
      } else if (!isMe && activeCountryCode && entry.countryCode) {
        if (entry.countryCode.toUpperCase() !== activeCountryCode.toUpperCase()) continue;
      }
      results.push({ entry, distanceKm: dist });
    }
    results.sort((a, b) => {
      if (a.distanceKm != null && b.distanceKm != null) return a.distanceKm - b.distanceKm;
      if (a.distanceKm != null) return -1;
      if (b.distanceKm != null) return 1;
      return (b.entry.updatedAtIso || '').localeCompare(a.entry.updatedAtIso || '');
    });
    return results;
  }, [onlineEntries, currentUserId, referenceCoords, activeCountryCode, nowTickMs]);

  // Public On-Water Room messages (shared by all signed-in anglers)
  const publicRoomMessages = useMemo(() => {
    return onWaterMessages
      .filter(
        (m) =>
          (m.recipientId === PUBLIC_WATER_ROOM_ID ||
            m.participants.includes(PUBLIC_WATER_ROOM_ID)) &&
          (!publicClearedBeforeIso || m.createdAtIso > publicClearedBeforeIso)
      )
      .sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
  }, [onWaterMessages, publicClearedBeforeIso]);

  // Private 1-on-1 messages for currently selected angler
  const activePrivateMessages = useMemo(() => {
    if (!chatPartner || !currentUserId) return [];
    return onWaterMessages
      .filter(
        (m) =>
          m.recipientId !== PUBLIC_WATER_ROOM_ID &&
          ((m.senderId === currentUserId && m.recipientId === chatPartner.uid) ||
            (m.senderId === chatPartner.uid && m.recipientId === currentUserId))
      )
      .sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
  }, [onWaterMessages, chatPartner, currentUserId]);

  const activeConversationMessages =
    chatMode === 'public' ? publicRoomMessages : activePrivateMessages;

  // All private peers (online nearby + anyone we already exchanged private messages with)
  const privatePeers = useMemo(() => {
    const map = new Map<
      string,
      { uid: string; displayName: string; waterName?: string; distanceKm?: number | null; count: number }
    >();
    for (const { entry, distanceKm } of nearbyOnlineAnglers) {
      if (currentUserId && entry.ownerId === currentUserId) continue;
      map.set(entry.ownerId, {
        uid: entry.ownerId,
        displayName: entry.displayName,
        waterName: entry.waterName,
        distanceKm,
        count: 0,
      });
    }
    if (currentUserId) {
      for (const m of onWaterMessages) {
        if (m.recipientId === PUBLIC_WATER_ROOM_ID) continue;
        const peerId: string = m.senderId === currentUserId ? m.recipientId : m.senderId;
        if (!peerId || peerId === currentUserId) continue;
        const peerName: string = m.senderId === currentUserId ? m.recipientName : m.senderName;
        const existing = map.get(peerId);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(peerId, {
            uid: peerId,
            displayName: peerName || 'Ribolovac',
            waterName: m.waterName,
            distanceKm: null,
            count: 1,
          });
        }
      }
    }
    return Array.from(map.values());
  }, [nearbyOnlineAnglers, onWaterMessages, currentUserId]);

  // Count private messages per partner for quick badge on chips
  const messageCountByPeer = useMemo(() => {
    const map: Record<string, number> = {};
    if (!currentUserId) return map;
    for (const m of onWaterMessages) {
      if (m.recipientId === PUBLIC_WATER_ROOM_ID) continue;
      const peerId = m.senderId === currentUserId ? m.recipientId : m.senderId;
      map[peerId] = (map[peerId] || 0) + 1;
    }
    return map;
  }, [onWaterMessages, currentUserId]);

  const totalPrivateMsgCount = useMemo(() => {
    return Object.values(messageCountByPeer).reduce((acc, n) => acc + n, 0);
  }, [messageCountByPeer]);

  // Deletable message IDs in the active room/thread:
  // - Private 1-on-1 chat: ALL messages in the thread (both participants can wipe the entire chat)
  // - Public chat + Admin: ALL public messages permanently deleted from Firestore
  // - Public chat + regular angler: permanently deletes own messages + clears entire screen locally
  const deletableDbMessageIds = useMemo(() => {
    if (!currentUserId) return [];
    if (chatMode === 'private') {
      return activeConversationMessages.map((m) => m.id);
    }
    if (isAdmin) {
      return activeConversationMessages.map((m) => m.id);
    }
    return activeConversationMessages
      .filter((m) => m.senderId === currentUserId)
      .map((m) => m.id);
  }, [activeConversationMessages, currentUserId, chatMode, isAdmin]);

  useEffect(() => {
    setConfirmClearChat(false);
  }, [chatMode, chatPartner?.uid]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeConversationMessages.length, chatPartner?.uid, chatMode]);

  // Close open chat drawer on mobile Back button
  useEffect(() => {
    if (chatMode === 'closed') return;
    const onBackClose = (ev: Event) => {
      ev.preventDefault();
      setChatMode('closed');
      setChatPartner(null);
    };
    window.addEventListener('efh:close-top-modal', onBackClose);
    return () => window.removeEventListener('efh:close-top-modal', onBackClose);
  }, [chatMode]);

  const openPublicChat = () => {
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setChatErr(null);
    setConfirmClearChat(false);
    setChatMode((prev) => (prev === 'public' ? 'closed' : 'public'));
  };

  const openPrivateChatWith = (peer: {
    uid: string;
    displayName: string;
    waterName?: string;
    distanceKm?: number | null;
  }) => {
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setChatErr(null);
    setConfirmClearChat(false);
    if (chatMode === 'private' && chatPartner?.uid === peer.uid) {
      setChatMode('closed');
      setChatPartner(null);
      return;
    }
    setChatPartner(peer);
    setChatMode('private');
  };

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
      let coords: { lat: number; lng: number } | null = null;
      if (nextState) {
        coords = (await getBrowserCoords(5000)) || referenceCoords;
        if (coords) setMyCoords(coords);
      }
      await onTogglePresence({
        isOnWater: nextState,
        waterName: resolvedWater,
        city: activeCity?.slice(0, 80),
        countryCode: activeCountryCode?.slice(0, 8),
        assocName: primaryAssocName?.slice(0, 100),
        note: noteInput.trim().slice(0, 140) || undefined,
        lat: nextState ? coords?.lat : undefined,
        lng: nextState ? coords?.lng : undefined,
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
      const coords = (await getBrowserCoords(4000)) || referenceCoords;
      if (coords) setMyCoords(coords);
      await onTogglePresence({
        isOnWater: true,
        waterName: (waterInput.trim() || activeWaterLabel || 'Na vodi').slice(0, 100),
        city: activeCity?.slice(0, 80),
        countryCode: activeCountryCode?.slice(0, 8),
        assocName: primaryAssocName?.slice(0, 100),
        note: noteInput.trim().slice(0, 140) || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      setShowNoteEditor(false);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : isSr ? 'Greška pri čuvanju.' : 'Save error.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSendOnWaterMessage) return;
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    const clean = chatDraft.trim();
    if (!clean) return;

    const target =
      chatMode === 'public'
        ? {
            uid: PUBLIC_WATER_ROOM_ID,
            displayName: isSr ? 'Javni čet na vodi' : 'Public on-water chat',
            waterName: myPresence?.waterName || waterInput.trim() || activeWaterLabel,
          }
        : chatPartner
          ? {
              uid: chatPartner.uid,
              displayName: chatPartner.displayName,
              waterName: chatPartner.waterName || activeWaterLabel,
            }
          : null;

    if (!target) return;

    setSendingChat(true);
    setChatErr(null);
    try {
      await onSendOnWaterMessage(target, clean);
      setChatDraft('');
    } catch (err) {
      setChatErr(
        err instanceof Error
          ? err.message
          : isSr
            ? 'Poruka nije poslata. Pokušaj ponovo.'
            : 'Failed to send message.'
      );
    } finally {
      setSendingChat(false);
    }
  };

  const handleDeleteSingleMessage = async (msgId: string) => {
    if (!onDeleteOnWaterMessage) return;
    setDeletingMsgId(msgId);
    setChatErr(null);
    try {
      await onDeleteOnWaterMessage(msgId);
    } catch (err) {
      setChatErr(
        err instanceof Error
          ? err.message
          : isSr
            ? 'Brisanje poruke nije uspelo.'
            : 'Failed to delete message.'
      );
    } finally {
      setDeletingMsgId(null);
    }
  };

  const handleClearEntireChat = async () => {
    if (activeConversationMessages.length === 0) return;
    setClearingChat(true);
    setChatErr(null);
    try {
      if (onClearMyOnWaterMessages && deletableDbMessageIds.length > 0) {
        await onClearMyOnWaterMessages(deletableDbMessageIds);
      }
      if (chatMode === 'public' && !isAdmin) {
        const nowIso = new Date().toISOString();
        setPublicClearedBeforeIso(nowIso);
        try {
          localStorage.setItem('efh_public_water_cleared_iso_v1', nowIso);
        } catch {
          // ignore
        }
      }
      setConfirmClearChat(false);
    } catch (err) {
      setChatErr(
        err instanceof Error
          ? err.message
          : isSr
            ? 'Brisanje četa nije uspelo.'
            : 'Failed to clear chat.'
      );
    } finally {
      setClearingChat(false);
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
                  ? `Vidljiv si svima u krugu od ${RADAR_RADIUS_KM} km (GPS) na: ${myPresence?.waterName || waterInput}`
                  : `Visible to everyone within ${RADAR_RADIUS_KM} km (GPS) at: ${myPresence?.waterName || waterInput}`
                : isSr
                  ? `Uključi kada izađeš na vodu — vidljiv si svim online ribolovcima u krugu od ${RADAR_RADIUS_KM} km za javno i privatno dopisivanje.`
                  : `Turn on when on the water — visible to all online anglers within ${RADAR_RADIUS_KM} km for public & private chat.`}
            </p>
            {isCurrentlyOnline && (
              <p className="text-[11px] text-[#5C6B63] mt-0.5">
                {isSr
                  ? 'Ostaje uključen i kad izađeš iz aplikacije — dok ga sam ne isključiš.'
                  : 'Stays active even after closing the app — until you turn it off.'}
              </p>
            )}
            {isCurrentlyOnline && myPresence?.note && (
              <p className="text-[11px] text-[#134E3A] mt-0.5">„{myPresence.note}“</p>
            )}
          </div>
        </div>

        {/* Right Actions: Public Chat + Private Chat + Water/Note + Nearby count */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onSendOnWaterMessage && (
            <button
              type="button"
              onClick={openPublicChat}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                chatMode === 'public'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#134E3A]/35 bg-[#ECFDF5] text-[#134E3A] hover:bg-[#D1FAE5]'
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSr ? 'Javni čet' : 'Public chat'}</span>
              {publicRoomMessages.length > 0 && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    chatMode === 'public'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#134E3A] text-white'
                  }`}
                >
                  {publicRoomMessages.length}
                </span>
              )}
            </button>
          )}

          {onSendOnWaterMessage && (
            <button
              type="button"
              onClick={() => {
                if (!isSignedIn) {
                  onSignIn();
                  return;
                }
                setChatErr(null);
                setConfirmClearChat(false);
                if (chatMode === 'private') {
                  setChatMode('closed');
                } else {
                  if (!chatPartner && privatePeers.length > 0) {
                    setChatPartner(privatePeers[0]);
                  }
                  setChatMode('private');
                }
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                chatMode === 'private'
                  ? 'border-[#0F3F2F] bg-[#0F3F2F] text-white'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
              }`}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSr ? 'Privatno' : 'Private'}</span>
              {totalPrivateMsgCount > 0 && (
                <span className="rounded bg-[#D97706] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {totalPrivateMsgCount}
                </span>
              )}
            </button>
          )}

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
              nearbyOnlineAnglers.length > 0
                ? 'border-[#16A34A]/40 bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]'
                : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isSr
                ? `Na vodi ≤ ${RADAR_RADIUS_KM} km (${nearbyOnlineAnglers.length})`
                : `On water ≤ ${RADAR_RADIUS_KM} km (${nearbyOnlineAnglers.length})`}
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
              {isSr ? 'Kratka poruka ribolovcima u blizini (opciono)' : 'Short note for nearby anglers (optional)'}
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

      {/* LIVE STRIP: Everyone currently on the water within 15 km GPS radius */}
      <div className="border-t border-[#EEF2EC] pt-2.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#5C6B63]">
          <span className="inline-flex items-center gap-1.5 text-[#166534]">
            <Waves className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr
              ? `Traka · Ko je na vodi u krugu od ${RADAR_RADIUS_KM} km (${nearbyOnlineAnglers.length}) — klikni na ribolovca za privatno dopisivanje`
              : `Live strip · Anglers within ${RADAR_RADIUS_KM} km (${nearbyOnlineAnglers.length}) — click an angler for private chat`}
            {myCoords && (
              <span className="inline-flex items-center gap-1 rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#065F46]">
                <LocateFixed className="h-3 w-3" aria-hidden="true" />
                GPS
              </span>
            )}
          </span>
          {nearbyOnlineAnglers.length > 6 && (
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
                  ? `Prikaži sve (${nearbyOnlineAnglers.length})`
                  : `Show all (${nearbyOnlineAnglers.length})`}
            </button>
          )}
        </div>

        {nearbyOnlineAnglers.length === 0 ? (
          <p className="text-xs text-[#5C6B63]">
            {isSr
              ? `Trenutno nema drugih ribolovaca na vodi u krugu od ${RADAR_RADIUS_KM} km. Uključi „Na vodi sam“ ili otvori „Javni čet“ da pitaš kolege kako radi riba.`
              : `No anglers currently on the water within ${RADAR_RADIUS_KM} km. Switch on "On the water" or open Public chat to talk with fellow anglers.`}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(showList ? nearbyOnlineAnglers : nearbyOnlineAnglers.slice(0, 6)).map(
              ({ entry, distanceKm }) => {
                const isMe = Boolean(currentUserId && entry.ownerId === currentUserId);
                const isActiveChat = chatMode === 'private' && chatPartner?.uid === entry.ownerId;
                const peerMsgs = messageCountByPeer[entry.ownerId] || 0;
                const canOpenPrivate = !isMe && Boolean(onSendOnWaterMessage);
                return (
                  <div
                    key={entry.id}
                    onClick={
                      canOpenPrivate
                        ? () =>
                            openPrivateChatWith({
                              uid: entry.ownerId,
                              displayName: entry.displayName,
                              waterName: entry.waterName,
                              distanceKm,
                            })
                        : undefined
                    }
                    className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                      canOpenPrivate ? 'cursor-pointer' : ''
                    } ${
                      isActiveChat
                        ? 'border-[#134E3A] bg-[#ECFDF5] ring-1 ring-[#134E3A]/20'
                        : 'border-[#BBF7D0] bg-[#F0FDF4] hover:border-[#134E3A]/50'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <span
                        className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#16A34A]"
                        aria-label="Online"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate font-bold text-[#141E19]">
                            {entry.displayName}
                            {isMe ? (isSr ? ' (Ti)' : ' (You)') : ''}
                          </p>
                          {distanceKm != null && !isMe && (
                            <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#134E3A] border border-[#BBF7D0]">
                              {distanceKm < 1
                                ? `${Math.max(100, Math.round(distanceKm * 1000))} m`
                                : `${distanceKm.toFixed(1)} km`}
                            </span>
                          )}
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

                    {canOpenPrivate && (
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          openPrivateChatWith({
                            uid: entry.ownerId,
                            displayName: entry.displayName,
                            waterName: entry.waterName,
                            distanceKm,
                          });
                        }}
                        className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                          isActiveChat
                            ? 'bg-[#134E3A] text-white'
                            : 'bg-white border border-[#134E3A]/30 text-[#134E3A] hover:bg-[#134E3A] hover:text-white'
                        }`}
                      >
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>{isSr ? 'Privatno' : 'Private'}</span>
                        {peerMsgs > 0 && (
                          <span className="rounded bg-[#D97706] px-1 text-[10px] font-bold text-white">
                            {peerMsgs}
                          </span>
                        )}
                      </button>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}

        {/* Unified On-Water Chat Drawer (Public Room + Private 1-on-1 + Message Deletion) */}
        {chatMode !== 'closed' && onSendOnWaterMessage && (
          <div className="rounded-2xl border border-[#134E3A]/30 bg-[#F7F8F5] p-3.5 space-y-2.5">
            {/* Mode Switcher + Header Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3DA] pb-2.5">
              <div className="inline-flex rounded-xl bg-white p-1 border border-[#DDE3DA]">
                <button
                  type="button"
                  onClick={() => {
                    setChatMode('public');
                    setChatErr(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    chatMode === 'public'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSr ? 'Javni čet na vodi' : 'Public chat'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChatMode('private');
                    setChatErr(null);
                    if (!chatPartner && privatePeers.length > 0) {
                      setChatPartner(privatePeers[0]);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    chatMode === 'private'
                      ? 'bg-[#0F3F2F] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {chatPartner
                      ? isSr
                        ? `Privatno: ${chatPartner.displayName}`
                        : `Private: ${chatPartner.displayName}`
                      : isSr
                        ? 'Privatno (1-na-1)'
                        : 'Private (1-on-1)'}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {activeConversationMessages.length > 0 && !confirmClearChat && (
                  <button
                    type="button"
                    onClick={() => setConfirmClearChat(true)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-[11px] font-bold text-red-700 hover:bg-red-100 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSr ? 'Obriši ceo čet' : 'Delete entire chat'}</span>
                  </button>
                )}

                {confirmClearChat && (
                  <div className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2 py-1 text-[11px]">
                    <span className="font-semibold text-red-800">
                      {isSr
                        ? `Obrisati ceo čet (${activeConversationMessages.length})?`
                        : `Delete entire chat (${activeConversationMessages.length})?`}
                    </span>
                    <button
                      type="button"
                      disabled={clearingChat}
                      onClick={handleClearEntireChat}
                      className="rounded bg-red-600 px-2 py-0.5 font-bold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {isSr ? 'Da' : 'Yes'}
                    </button>
                    <button
                      type="button"
                      disabled={clearingChat}
                      onClick={() => setConfirmClearChat(false)}
                      className="rounded bg-white px-2 py-0.5 font-semibold text-[#47554E] border border-[#DDE3DA]"
                    >
                      {isSr ? 'Ne' : 'No'}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setChatMode('closed');
                    setChatPartner(null);
                  }}
                  aria-label={isSr ? 'Zatvori dopisivanje' : 'Close chat'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5C6B63] hover:bg-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Subtitle / Private Peer Selector */}
            {chatMode === 'public' ? (
              <div className="flex items-center gap-2 text-[11px] text-[#36443D]">
                <Globe2 className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
                <span>
                  {isSr
                    ? 'Javno dopisivanje — poruke vide svi prijavljeni ribolovci. Svoje poruke možeš obrisati u bilo kom trenutku.'
                    : 'Public on-water chat — visible to all signed-in anglers. You can delete your own messages anytime.'}
                </span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {privatePeers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {privatePeers.map((peer) => {
                      const active = chatPartner?.uid === peer.uid;
                      return (
                        <button
                          key={peer.uid}
                          type="button"
                          onClick={() => {
                            setChatPartner(peer);
                            setChatErr(null);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-[#134E3A] bg-[#134E3A] text-white'
                              : 'border-[#DDE3DA] bg-white text-[#141E19] hover:border-[#134E3A]/40'
                          }`}
                        >
                          <MessageCircle className="h-3 w-3" aria-hidden="true" />
                          <span>{peer.displayName}</span>
                          {peer.count > 0 && (
                            <span
                              className={`rounded px-1 text-[10px] ${
                                active ? 'bg-white/20 text-white' : 'bg-[#D97706] text-white'
                              }`}
                            >
                              {peer.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
                {chatPartner ? (
                  <p className="text-[11px] text-[#5C6B63]">
                    {isSr
                      ? `Privatno 1-na-1 dopisivanje (vide samo ti i ${chatPartner.displayName})`
                      : `Private 1-on-1 chat (only you and ${chatPartner.displayName})`}
                    {chatPartner.waterName ? ` · ${chatPartner.waterName}` : ''}
                    {chatPartner.distanceKm != null ? ` · ${chatPartner.distanceKm.toFixed(1)} km` : ''}
                  </p>
                ) : (
                  <p className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#5C6B63]">
                    {isSr
                      ? 'Klikni na bilo kog ribolovca sa liste iznad da započneš privatno 1-na-1 dopisivanje, ili se prebaci na „Javni čet na vodi“.'
                      : 'Click any angler above to start a private 1-on-1 chat, or switch to Public chat.'}
                  </p>
                )}
              </div>
            )}

            {/* Message Feed */}
            {(chatMode === 'public' || chatPartner) && (
              <>
                <div
                  ref={chatScrollRef}
                  className="max-h-56 overflow-y-auto space-y-2 pr-1"
                >
                  {activeConversationMessages.length === 0 ? (
                    <p className="rounded-xl bg-white px-3 py-2.5 text-xs text-[#5C6B63] border border-[#DDE3DA]">
                      {chatMode === 'public'
                        ? isSr
                          ? 'Napiši prvu javnu poruku na vodi — pitaj kolege gde radi riba, kakav je vodostaj ili mamac!'
                          : 'Write the first public on-water message — ask how the bite is or share a tip!'
                        : isSr
                          ? `Pošalji prvu privatnu poruku ribolovcu ${chatPartner?.displayName} — pitaj kako radi riba ili se dogovorite za druženje na obali!`
                          : `Send your first private message to ${chatPartner?.displayName}!`}
                    </p>
                  ) : (
                    activeConversationMessages.map((msg) => {
                      const mine = Boolean(currentUserId && msg.senderId === currentUserId);
                      const canDeleteMsg = Boolean(
                        onDeleteOnWaterMessage && (mine || chatMode === 'private' || isAdmin)
                      );
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[84%] rounded-2xl px-3 py-2 text-xs shadow-2xs ${
                              mine
                                ? 'bg-[#134E3A] text-white'
                                : 'bg-white border border-[#DDE3DA] text-[#141E19]'
                            }`}
                          >
                            {chatMode === 'public' && (
                              <p
                                className={`mb-0.5 text-[10px] font-bold ${
                                  mine ? 'text-emerald-200' : 'text-[#134E3A]'
                                }`}
                              >
                                {mine ? (isSr ? 'Ti' : 'You') : msg.senderName}
                                {msg.waterName ? ` · ${msg.waterName}` : ''}
                              </p>
                            )}
                            <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                            <div
                              className={`mt-1 flex items-center gap-2 text-[10px] ${
                                mine ? 'justify-end text-white/75' : 'justify-between text-[#5C6B63]'
                              }`}
                            >
                              <span>{formatTimeAgo(msg.createdAtIso, isSr)}</span>
                              {canDeleteMsg && (
                                <button
                                  type="button"
                                  disabled={deletingMsgId === msg.id}
                                  onClick={() => handleDeleteSingleMessage(msg.id)}
                                  title={isSr ? 'Obriši poruku' : 'Delete message'}
                                  className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px] font-semibold disabled:opacity-50 ${
                                    mine
                                      ? 'text-white/85 hover:bg-white/15 hover:text-white'
                                      : 'text-red-600 hover:bg-red-50'
                                  }`}
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  <span>{isSr ? 'Obriši' : 'Delete'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {chatErr && (
                  <p className="rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700">
                    {chatErr}
                  </p>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={500}
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={
                      chatMode === 'public'
                        ? isSr
                          ? 'Napiši javnu poruku svima na vodi...'
                          : 'Write a public message to everyone on the water...'
                        : isSr
                          ? `Napiši privatnu poruku za ${chatPartner?.displayName}...`
                          : `Write a private message to ${chatPartner?.displayName}...`
                    }
                    className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat || !chatDraft.trim()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSr ? 'Pošalji' : 'Send'}
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
