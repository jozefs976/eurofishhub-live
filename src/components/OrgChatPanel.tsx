import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ChevronDown,
  ChevronUp,
  Lock,
  MessageSquare,
  Pin,
  PinOff,
  Send,
  Trash2,
  Unlock,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseGText } from '../i18n/phaseGTranslations';
import {
  OrgChatAuthorRole,
  OrgChatEntityKind,
  OrgChatMessage,
  OrgChatMode,
  OrgChatRoom,
} from '../types/fishing';

interface OrgChatPanelProps {
  orgKind: OrgChatEntityKind;
  orgId: string;
  orgName: string;
  currentUserId: string;
  currentUserName: string;
  canModerate: boolean;
  authorRole: OrgChatAuthorRole;
  defaultOpen?: boolean;
  isPresentationMode?: boolean;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

function tsToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function formatMsgTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const OrgChatPanel: React.FC<OrgChatPanelProps> = ({
  orgKind,
  orgId,
  orgName,
  currentUserId,
  currentUserName,
  canModerate,
  authorRole,
  defaultOpen = true,
  isPresentationMode = false,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { lang } = useI18n();
  const pg = getPhaseGText(lang);
  const useLocalDemo =
    isPresentationMode || orgId.startsWith('demo-') || currentUserId.startsWith('demo-');
  const demoStorageKey = `efh_demo_org_chat_v1_${orgKind}_${orgId}`;

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [room, setRoom] = useState<OrgChatRoom | null>(null);
  const [messages, setMessages] = useState<OrgChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [togglingMode, setTogglingMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const chatMode: OrgChatMode = room?.chatMode || 'open';
  const canPost = canModerate || chatMode === 'open';

  const saveDemoState = (nextRoom: OrgChatRoom | null, nextMessages: OrgChatMessage[]) => {
    try {
      localStorage.setItem(
        demoStorageKey,
        JSON.stringify({ room: nextRoom, messages: nextMessages })
      );
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (!orgId || !currentUserId) return;
    if (useLocalDemo) {
      try {
        const raw = localStorage.getItem(demoStorageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            room?: OrgChatRoom | null;
            messages?: OrgChatMessage[];
          };
          setRoom(parsed.room || null);
          setMessages(Array.isArray(parsed.messages) ? parsed.messages : []);
          return;
        }
      } catch {
        // fallback empty
      }
      setRoom(null);
      setMessages([]);
      return;
    }

    const roomPath = `org_chats/${orgKind}/rooms/${orgId}`;
    const unsubRoom = onSnapshot(
      doc(db, 'org_chats', orgKind, 'rooms', orgId),
      (snap) => {
        if (!snap.exists()) {
          setRoom(null);
          return;
        }
        const d = snap.data();
        setRoom({
          id: snap.id,
          orgId: String(d.orgId || orgId),
          orgKind: (d.orgKind as OrgChatEntityKind) || orgKind,
          orgName: String(d.orgName || orgName),
          chatMode: d.chatMode === 'info_only' ? 'info_only' : 'open',
          pinnedNotice: d.pinnedNotice ? String(d.pinnedNotice) : undefined,
          updatedBy: String(d.updatedBy || ''),
          updatedByName: d.updatedByName ? String(d.updatedByName) : undefined,
          updatedAtIso: tsToIso(d.updatedAt),
        });
      },
      (err) => {
        setErrorMsg(null);
        handleFirestoreError(err, OperationType.GET, roomPath);
      }
    );

    const msgsPath = `org_chats/${orgKind}/rooms/${orgId}/messages`;
    const q = query(
      collection(db, 'org_chats', orgKind, 'rooms', orgId, 'messages'),
      where('orgId', '==', orgId),
      limit(150)
    );
    const unsubMsgs = onSnapshot(
      q,
      (snap) => {
        const rows: OrgChatMessage[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            orgId: String(d.orgId || orgId),
            orgKind: (d.orgKind as OrgChatEntityKind) || orgKind,
            authorId: String(d.authorId || ''),
            authorName: String(d.authorName || ''),
            authorRole: (d.authorRole as OrgChatAuthorRole) || 'member',
            body: String(d.body || ''),
            isPinned: Boolean(d.isPinned),
            createdAtIso: tsToIso(d.createdAt),
          };
        });
        rows.sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
        setMessages(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, msgsPath);
      }
    );

    return () => {
      unsubRoom();
      unsubMsgs();
    };
  }, [orgKind, orgId, orgName, currentUserId, useLocalDemo, demoStorageKey]);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length, isOpen]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.isPinned),
    [messages]
  );

  const roleLabel = (role: OrgChatAuthorRole): string => {
    if (role === 'owner') return pg.orgChatRolePresident;
    if (role === 'delegate') return pg.orgChatRoleDelegate;
    if (role === 'warden') return pg.orgChatRoleWarden;
    if (role === 'admin') return pg.orgChatRoleAdmin;
    return pg.orgChatRoleMember;
  };

  const handleToggleMode = async (nextInfoOnly: boolean) => {
    if (!canModerate || togglingMode) return;
    setTogglingMode(true);
    setErrorMsg(null);
    const nextMode: OrgChatMode = nextInfoOnly ? 'info_only' : 'open';
    if (useLocalDemo) {
      const nextRoom: OrgChatRoom = {
        id: orgId,
        orgId,
        orgKind,
        orgName: orgName.slice(0, 120),
        chatMode: nextMode,
        updatedBy: currentUserId,
        updatedByName: (currentUserName || 'Uprava').slice(0, 80),
        updatedAtIso: new Date().toISOString(),
      };
      setRoom(nextRoom);
      saveDemoState(nextRoom, messages);
      setTogglingMode(false);
      return;
    }
    const roomPath = `org_chats/${orgKind}/rooms/${orgId}`;
    try {
      await setDoc(
        doc(db, 'org_chats', orgKind, 'rooms', orgId),
        {
          orgId,
          orgKind,
          orgName: orgName.slice(0, 120),
          chatMode: nextMode,
          updatedBy: currentUserId,
          updatedByName: (currentUserName || 'Uprava').slice(0, 80),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri promeni režima.');
      handleFirestoreError(err, OperationType.WRITE, roomPath);
    } finally {
      setTogglingMode(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPremiumAccess && !canModerate) {
      if (onRequirePremium) {
        onRequirePremium(
          lang === 'sr'
            ? 'Čet udruženja i komunikacija sa članovima dostupni su uz godišnji Premium nalog.'
            : 'Organization chat requires an annual Premium membership.'
        );
      }
      return;
    }
    const text = draft.trim();
    if (!text || !canPost || sending) return;
    setSending(true);
    setErrorMsg(null);
    if (useLocalDemo) {
      const newMsg: OrgChatMessage = {
        id: `dmsg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        orgId,
        orgKind,
        authorId: currentUserId,
        authorName: (currentUserName || 'Član').slice(0, 80),
        authorRole: canModerate ? authorRole : 'member',
        body: text.slice(0, 1000),
        isPinned: false,
        createdAtIso: new Date().toISOString(),
      };
      const next = [...messages, newMsg];
      setMessages(next);
      saveDemoState(room, next);
      setDraft('');
      setSending(false);
      return;
    }
    const msgsPath = `org_chats/${orgKind}/rooms/${orgId}/messages`;
    try {
      await addDoc(collection(db, 'org_chats', orgKind, 'rooms', orgId, 'messages'), {
        orgId,
        orgKind,
        authorId: currentUserId,
        authorName: (currentUserName || 'Član').slice(0, 80),
        authorRole: canModerate ? authorRole : 'member',
        body: text.slice(0, 1000),
        isPinned: false,
        createdAt: serverTimestamp(),
      });
      setDraft('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri slanju poruke.');
      handleFirestoreError(err, OperationType.CREATE, msgsPath);
    } finally {
      setSending(false);
    }
  };

  const handleTogglePin = async (msg: OrgChatMessage) => {
    if (!canModerate) return;
    if (useLocalDemo) {
      const next = messages.map((m) => (m.id === msg.id ? { ...m, isPinned: !m.isPinned } : m));
      setMessages(next);
      saveDemoState(room, next);
      return;
    }
    const msgPath = `org_chats/${orgKind}/rooms/${orgId}/messages/${msg.id}`;
    try {
      await updateDoc(
        doc(db, 'org_chats', orgKind, 'rooms', orgId, 'messages', msg.id),
        { isPinned: !msg.isPinned }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, msgPath);
    }
  };

  const handleDelete = async (msg: OrgChatMessage) => {
    if (!canModerate && msg.authorId !== currentUserId) return;
    if (useLocalDemo) {
      const next = messages.filter((m) => m.id !== msg.id);
      setMessages(next);
      saveDemoState(room, next);
      return;
    }
    const msgPath = `org_chats/${orgKind}/rooms/${orgId}/messages/${msg.id}`;
    try {
      await deleteDoc(doc(db, 'org_chats', orgKind, 'rooms', orgId, 'messages', msg.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, msgPath);
    }
  };

  return (
    <div className="rounded-2xl border border-[#DDE3DA] bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <MessageSquare className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
            <h4 className="font-display text-sm font-bold text-[#141E19] truncate">
              {pg.orgChatTitle} · {orgName}
            </h4>
            <span className="text-[11px] font-semibold text-[#5C6B63]">
              · {chatMode === 'info_only' ? pg.orgChatModeInfoOnly : pg.orgChatModeOpen}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#5C6B63]">{pg.orgChatSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] whitespace-nowrap"
        >
          {isOpen ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              {pg.orgChatClosePanelBtn}
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              {pg.orgChatOpenPanelBtn} ({messages.length})
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="p-4 space-y-3">
          {/* Officer Mode Toggle Checkbox */}
          {canModerate && (
            <label className="flex items-center justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 cursor-pointer">
              <span className="flex items-center gap-2 text-xs font-semibold text-[#141E19]">
                {chatMode === 'info_only' ? (
                  <Lock className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                ) : (
                  <Unlock className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
                )}
                <span>{pg.orgChatModeToggleLabel}</span>
              </span>
              <input
                type="checkbox"
                checked={chatMode === 'info_only'}
                disabled={togglingMode}
                onChange={(e) => void handleToggleMode(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded border-[#134E3A] text-[#134E3A] focus:ring-[#134E3A]"
              />
            </label>
          )}

          {/* Pinned Notices */}
          {pinnedMessages.length > 0 && (
            <div className="rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC]/75 p-3 space-y-1.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#134E3A]">
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                {pg.orgChatPinnedLabel}
              </p>
              {pinnedMessages.map((pm) => (
                <div key={`pin-${pm.id}`} className="text-xs text-[#141E19]">
                  <span className="font-semibold">{pm.authorName}:</span>{' '}
                  <span className="whitespace-pre-wrap">{pm.body}</span>
                </div>
              ))}
            </div>
          )}

          {/* Messages Stream */}
          <div
            ref={listRef}
            className="max-h-72 overflow-y-auto divide-y divide-[#EEF2EC] rounded-xl border border-[#DDE3DA] bg-white px-3"
          >
            {messages.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5C6B63]">{pg.orgChatEmpty}</p>
            ) : (
              messages.map((m) => {
                const isOwn = m.authorId === currentUserId;
                const isOfficer =
                  m.authorRole === 'owner' ||
                  m.authorRole === 'delegate' ||
                  m.authorRole === 'admin';
                return (
                  <div key={m.id} className="py-2.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-bold ${
                            isOfficer ? 'text-[#134E3A]' : 'text-[#141E19]'
                          }`}
                        >
                          {m.authorName}
                        </span>
                        <span className="text-[#5C6B63]">· {roleLabel(m.authorRole)}</span>
                        <span className="font-mono tabular-nums text-[#5C6B63]">
                          · {formatMsgTime(m.createdAtIso)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {canModerate && (
                          <button
                            type="button"
                            onClick={() => void handleTogglePin(m)}
                            title={m.isPinned ? pg.orgChatUnpinAction : pg.orgChatPinAction}
                            className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-[11px] font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
                          >
                            {m.isPinned ? (
                              <PinOff className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Pin className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span className="hidden sm:inline">
                              {m.isPinned ? pg.orgChatUnpinAction : pg.orgChatPinAction}
                            </span>
                          </button>
                        )}
                        {(canModerate || isOwn) && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(m)}
                            aria-label="Obriši poruku"
                            className="inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[#141E19] whitespace-pre-wrap break-words">
                      {m.body}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-red-700" role="alert">
              {errorMsg}
            </p>
          )}

          {/* Composer or Info-Only Notice */}
          {canPost ? (
            <form onSubmit={handleSend} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                maxLength={1000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={pg.orgChatInputPh}
                className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-base sm:text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                {pg.orgChatSendBtn}
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-[#47554E]">
              <Lock className="h-4 w-4 shrink-0 text-[#5C6B63]" aria-hidden="true" />
              <span>{pg.orgChatInfoOnlyNotice}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
