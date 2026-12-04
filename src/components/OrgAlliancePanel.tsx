import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Handshake,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  OrgAllianceEntityKind,
  OrgAllianceMessage,
  OrgFriendshipRecord,
} from '../types/fishing';

export interface AllianceOrgSummary {
  id: string;
  kind: OrgAllianceEntityKind;
  name: string;
  city?: string;
  river?: string;
  ownerId: string;
  delegateUids: string[];
}

interface OrgAlliancePanelProps {
  allOrgs: AllianceOrgSummary[];
  /** Organizations where the current user is President (ownerId) or Deputy (delegateUid) */
  myLeadershipOrgs: AllianceOrgSummary[];
  /** Organizations where the current user is a registered member (association membership or leadership) */
  myMemberOrgIds: string[];
  currentUserId?: string;
  currentUserName: string;
  isAdmin?: boolean;
  isSignedIn: boolean;
  onSignIn: () => void;
  friendships: OrgFriendshipRecord[];
  messagesByFriendship: Record<string, OrgAllianceMessage[]>;
  onSendFriendshipRequest: (payload: {
    fromOrg: AllianceOrgSummary;
    toOrg: AllianceOrgSummary;
  }) => Promise<void>;
  onRespondFriendship: (friendshipId: string, status: 'accepted' | 'rejected') => Promise<void>;
  onRemoveFriendship: (friendshipId: string) => Promise<void>;
  onSendAllianceMessage: (payload: {
    friendshipId: string;
    roomType: 'leadership' | 'public';
    senderOrgId: string;
    senderOrgName: string;
    senderRole: 'president' | 'deputy' | 'member' | 'admin';
    text: string;
  }) => Promise<void>;
}

const KIND_LABELS: Record<OrgAllianceEntityKind, string> = {
  association: 'Lokalno udruženje',
  federation: 'Savez / Asocijacija',
  commercial: 'Komercijalni revir',
  warden: 'Ribočuvarska služba',
};

export const OrgAlliancePanel: React.FC<OrgAlliancePanelProps> = ({
  allOrgs,
  myLeadershipOrgs,
  myMemberOrgIds,
  currentUserId,
  currentUserName,
  isAdmin = false,
  isSignedIn,
  onSignIn,
  friendships,
  messagesByFriendship,
  onSendFriendshipRequest,
  onRespondFriendship,
  onRemoveFriendship,
  onSendAllianceMessage,
}) => {
  const [selectedFromOrgId, setSelectedFromOrgId] = useState<string>(
    myLeadershipOrgs[0]?.id || ''
  );
  const [selectedToOrgId, setSelectedToOrgId] = useState<string>('');
  const [activeFriendshipId, setActiveFriendshipId] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<'leadership' | 'public'>('public');
  const [draftMsg, setDraftMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const effectiveFromOrg = useMemo(() => {
    return (
      myLeadershipOrgs.find((o) => o.id === selectedFromOrgId) ||
      myLeadershipOrgs[0] ||
      null
    );
  }, [myLeadershipOrgs, selectedFromOrgId]);

  const myLeaderOrgIdSet = useMemo(
    () => new Set(myLeadershipOrgs.map((o) => o.id)),
    [myLeadershipOrgs]
  );

  const myMemberOrgIdSet = useMemo(() => {
    const s = new Set(myMemberOrgIds);
    myLeadershipOrgs.forEach((o) => s.add(o.id));
    return s;
  }, [myMemberOrgIds, myLeadershipOrgs]);

  const acceptedFriendships = useMemo(
    () => friendships.filter((f) => f.status === 'accepted'),
    [friendships]
  );

  const incomingRequests = useMemo(
    () =>
      friendships.filter(
        (f) => f.status === 'pending' && (isAdmin || myLeaderOrgIdSet.has(f.toOrgId))
      ),
    [friendships, isAdmin, myLeaderOrgIdSet]
  );

  const outgoingRequests = useMemo(
    () =>
      friendships.filter(
        (f) => f.status === 'pending' && myLeaderOrgIdSet.has(f.fromOrgId)
      ),
    [friendships, myLeaderOrgIdSet]
  );

  // Target organizations available for a new friendship request from effectiveFromOrg
  const availableTargets = useMemo(() => {
    if (!effectiveFromOrg) return [];
    return allOrgs.filter((org) => {
      if (org.id === effectiveFromOrg.id) return false;
      const alreadyLinked = friendships.some(
        (f) =>
          f.status !== 'rejected' &&
          ((f.fromOrgId === effectiveFromOrg.id && f.toOrgId === org.id) ||
            (f.toOrgId === effectiveFromOrg.id && f.fromOrgId === org.id))
      );
      return !alreadyLinked;
    });
  }, [allOrgs, effectiveFromOrg, friendships]);

  const activeFriendship = useMemo(() => {
    if (activeFriendshipId) {
      const found = acceptedFriendships.find((f) => f.id === activeFriendshipId);
      if (found) return found;
    }
    return acceptedFriendships[0] || null;
  }, [acceptedFriendships, activeFriendshipId]);

  // Role check on active friendship
  const accessForActive = useMemo(() => {
    if (!activeFriendship || !isSignedIn) {
      return {
        canLeadership: false,
        canPublic: false,
        senderRole: 'member' as const,
        senderOrgId: '',
        senderOrgName: '',
      };
    }
    if (isAdmin) {
      return {
        canLeadership: true,
        canPublic: true,
        senderRole: 'admin' as const,
        senderOrgId: activeFriendship.fromOrgId,
        senderOrgName: 'Administrator',
      };
    }
    const isFromOwner = currentUserId === activeFriendship.fromOwnerId;
    const isToOwner = currentUserId === activeFriendship.toOwnerId;
    const isFromDep = Boolean(
      currentUserId && activeFriendship.fromDelegateUids?.includes(currentUserId)
    );
    const isToDep = Boolean(
      currentUserId && activeFriendship.toDelegateUids?.includes(currentUserId)
    );
    const isFromLeader = isFromOwner || isFromDep || myLeaderOrgIdSet.has(activeFriendship.fromOrgId);
    const isToLeader = isToOwner || isToDep || myLeaderOrgIdSet.has(activeFriendship.toOrgId);
    const canLeadership = isFromLeader || isToLeader;

    const isFromMember = myMemberOrgIdSet.has(activeFriendship.fromOrgId);
    const isToMember = myMemberOrgIdSet.has(activeFriendship.toOrgId);
    const canPublic = canLeadership || isFromMember || isToMember;

    const senderOrgId = isFromLeader || isFromMember
      ? activeFriendship.fromOrgId
      : activeFriendship.toOrgId;
    const senderOrgName = isFromLeader || isFromMember
      ? activeFriendship.fromOrgName
      : activeFriendship.toOrgName;
    const senderRole: 'president' | 'deputy' | 'member' =
      isFromOwner || isToOwner
        ? 'president'
        : isFromDep || isToDep || canLeadership
          ? 'deputy'
          : 'member';

    return { canLeadership, canPublic, senderRole, senderOrgId, senderOrgName };
  }, [activeFriendship, isSignedIn, isAdmin, currentUserId, myLeaderOrgIdSet, myMemberOrgIdSet]);

  const effectiveRoom: 'leadership' | 'public' =
    activeRoom === 'leadership' && accessForActive.canLeadership ? 'leadership' : 'public';

  const visibleMessages = useMemo(() => {
    if (!activeFriendship) return [];
    const all = messagesByFriendship[activeFriendship.id] || [];
    return all.filter((m) => m.roomType === effectiveRoom);
  }, [activeFriendship, messagesByFriendship, effectiveRoom]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    if (!effectiveFromOrg || !selectedToOrgId) {
      setErrorMsg('Izaberi organizaciju kojoj želiš da pošalješ zahtev za prijateljstvo.');
      return;
    }
    const target = allOrgs.find((o) => o.id === selectedToOrgId);
    if (!target) return;
    setBusy(true);
    try {
      await onSendFriendshipRequest({ fromOrg: effectiveFromOrg, toOrg: target });
      setSelectedToOrgId('');
      setFeedback(`Zahtev za prijateljstvo je poslat organizaciji „${target.name}“.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri slanju zahteva.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFriendship) return;
    const clean = draftMsg.trim();
    if (!clean) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      await onSendAllianceMessage({
        friendshipId: activeFriendship.id,
        roomType: effectiveRoom,
        senderOrgId: accessForActive.senderOrgId || activeFriendship.fromOrgId,
        senderOrgName: accessForActive.senderOrgName || currentUserName,
        senderRole: accessForActive.senderRole,
        text: clean.slice(0, 500),
      });
      setDraftMsg('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri slanju poruke.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#E6EBE4] pb-3.5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF2EC] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
            <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
            Prijateljstva organizacija & Zajedničke čet sobe
          </div>
          <h3 className="mt-1.5 text-base font-bold text-[#141E19] sm:text-lg">
            Saradnja udruženja, saveza, revira i ribočuvarskih službi
          </h3>
          <p className="text-xs text-[#5C6B63]">
            Kad dve organizacije prihvate prijateljstvo, automatski dobijaju{' '}
            <strong>Privatnu sobu rukovodstva (samo predsednici i zamenici)</strong> i{' '}
            <strong>Zajedničku javnu sobu za sve članove obe organizacije</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          <span className="rounded-lg bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-1 text-[#166534]">
            Aktivna prijateljstva: {acceptedFriendships.length}
          </span>
          {incomingRequests.length > 0 && (
            <span className="rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-1 text-[#92400E]">
              Zahtevi: {incomingRequests.length}
            </span>
          )}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] px-3.5 py-2 text-xs font-semibold text-[#166534]">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {/* 1. SEND FRIENDSHIP REQUEST (for Presidents & Deputies) */}
      {myLeadershipOrgs.length > 0 && (
        <form
          onSubmit={handleRequestSubmit}
          className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
            <UserPlus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            Zatraži prijateljstvo / saradnju sa drugom organizacijom
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            {myLeadershipOrgs.length > 1 && (
              <div className="sm:col-span-4">
                <select
                  value={effectiveFromOrg?.id || ''}
                  onChange={(e) => setSelectedFromOrgId(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19]"
                >
                  {myLeadershipOrgs.map((org) => (
                    <option key={org.id} value={org.id}>
                      U ime: {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className={myLeadershipOrgs.length > 1 ? 'sm:col-span-5' : 'sm:col-span-9'}>
              <select
                value={selectedToOrgId}
                onChange={(e) => setSelectedToOrgId(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              >
                <option value="">
                  {availableTargets.length > 0
                    ? 'Izaberi organizaciju za prijateljstvo...'
                    : 'Sve dostupne organizacije su već povezane'}
                </option>
                {availableTargets.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({KIND_LABELS[org.kind]}
                    {org.city ? ` · ${org.city}` : ''})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={busy || !selectedToOrgId}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 cursor-pointer"
              >
                <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                Pošalji zahtev
              </button>
            </div>
          </div>
        </form>
      )}

      {/* 2. INCOMING / OUTGOING FRIENDSHIP REQUESTS */}
      {(incomingRequests.length > 0 || outgoingRequests.length > 0) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {incomingRequests.length > 0 && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 space-y-2">
              <div className="text-xs font-bold text-[#92400E]">
                Pristigli zahtevi za prijateljstvo ({incomingRequests.length})
              </div>
              {incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#FDE68A] bg-white px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#141E19]">{req.fromOrgName}</div>
                    <div className="text-[11px] text-[#5C6B63]">
                      {KIND_LABELS[req.fromOrgKind]} → {req.toOrgName}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRespondFriendship(req.id, 'accepted')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0F3F2F] cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      Prihvati
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRespondFriendship(req.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] font-bold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                      Odbij
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {outgoingRequests.length > 0 && (
            <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-2">
              <div className="text-xs font-bold text-[#47554E]">
                Poslati zahtevi na čekanju ({outgoingRequests.length})
              </div>
              {outgoingRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#141E19]">{req.toOrgName}</div>
                    <div className="text-[11px] text-[#5C6B63]">
                      Poslala: {req.fromOrgName} · čeka potvrdu
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onRemoveFriendship(req.id)}
                    className="rounded-lg border border-[#DDE3DA] px-2 py-1 text-[11px] font-semibold text-[#5C6B63] hover:text-[#991B1B] cursor-pointer"
                  >
                    Otkaži
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. ACCEPTED FRIENDSHIPS + DUAL SHARED CHAT ROOMS */}
      {acceptedFriendships.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#5C6B63]">
          Još nema aktivnih prijateljstava između organizacija. Predsednik ili zamenik može poslati
          zahtev drugoj organizaciji iznad kako bi se otvorile zajedničke čet sobe.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Friendships list */}
          <div className="lg:col-span-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
              Prijateljske organizacije
            </div>
            {acceptedFriendships.map((fr) => {
              const selected = activeFriendship?.id === fr.id;
              const canDelete =
                isAdmin ||
                myLeaderOrgIdSet.has(fr.fromOrgId) ||
                myLeaderOrgIdSet.has(fr.toOrgId);
              return (
                <div
                  key={fr.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    selected
                      ? 'border-[#134E3A] bg-[#EEF2EC]/70'
                      : 'border-[#DDE3DA] bg-[#F7F8F5] hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFriendshipId(fr.id)}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                      <Building2 className="h-3.5 w-3.5 text-[#134E3A] shrink-0" />
                      <span className="truncate">{fr.fromOrgName}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
                      <Handshake className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{fr.toOrgName}</span>
                    </div>
                  </button>
                  {canDelete && (
                    <div className="mt-2 flex justify-end border-t border-[#DDE3DA]/70 pt-1.5">
                      <button
                        type="button"
                        onClick={() => onRemoveFriendship(fr.id)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5C6B63] hover:text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Prekini prijateljstvo
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Dual Chat Rooms (Private Leadership + Public Members) */}
          {activeFriendship && (
            <div className="lg:col-span-8 flex flex-col rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] overflow-hidden">
              {/* Room Switcher Header */}
              <div className="border-b border-[#DDE3DA] bg-white p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#141E19]">
                    {activeFriendship.fromOrgName} ↔ {activeFriendship.toOrgName}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {accessForActive.canLeadership && (
                      <button
                        type="button"
                        onClick={() => setActiveRoom('leadership')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          effectiveRoom === 'leadership'
                            ? 'bg-[#141E19] text-white'
                            : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Privatna soba (Predsednici & Zamenici)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveRoom('public')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        effectiveRoom === 'public'
                          ? 'bg-[#134E3A] text-white'
                          : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      Javna soba svih članova
                    </button>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium ${
                    effectiveRoom === 'leadership'
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'bg-[#ECFDF5] text-[#166534]'
                  }`}
                >
                  {effectiveRoom === 'leadership' ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Privatna soba — vide je i u njoj pišu isključivo predsednici i ovlašćeni
                        zamenici ovih organizacija (dogovori, takmičenja, poribljavanja).
                      </span>
                    </>
                  ) : (
                    <>
                      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Zajednička javna soba — otvorena za sve članove prijateljskih organizacija za
                        druženje i izveštaje sa vode.
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 space-y-2.5 p-3.5 max-h-80 overflow-y-auto">
                {visibleMessages.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#5C6B63]">
                    Još nema poruka u ovoj sobi. Napiši prvu poruku!
                  </p>
                ) : (
                  visibleMessages.map((msg) => {
                    const isMine = currentUserId && msg.senderId === currentUserId;
                    return (
                      <div
                        key={msg.id}
                        className={`rounded-xl border px-3 py-2 text-xs ${
                          isMine
                            ? 'ml-6 border-[#134E3A]/30 bg-[#ECFDF5]'
                            : 'mr-6 border-[#DDE3DA] bg-white'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-[#141E19]">
                            {msg.senderName}{' '}
                            <span className="font-normal text-[#5C6B63]">
                              · {msg.senderOrgName}
                            </span>
                          </span>
                          <span className="rounded bg-[#EEF2EC] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#134E3A]">
                            {msg.senderRole === 'president'
                              ? 'Predsednik'
                              : msg.senderRole === 'deputy'
                                ? 'Zamenik'
                                : msg.senderRole === 'admin'
                                  ? 'Admin'
                                  : 'Član'}
                          </span>
                        </div>
                        <p className="mt-1 text-[#141E19] leading-relaxed whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Composer */}
              <div className="border-t border-[#DDE3DA] bg-white p-3">
                {!isSignedIn ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5C6B63]">
                    <span>Prijavi se da bi učestvovao u zajedničkoj čet sobi.</span>
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="rounded-lg bg-[#134E3A] px-3 py-1.5 font-bold text-white cursor-pointer"
                    >
                      Prijavi se
                    </button>
                  </div>
                ) : effectiveRoom === 'public' && !accessForActive.canPublic ? (
                  <p className="text-xs text-[#5C6B63]">
                    U ovu sobu mogu pisati članovi organizacija{' '}
                    <strong>{activeFriendship.fromOrgName}</strong> i{' '}
                    <strong>{activeFriendship.toOrgName}</strong>.
                  </p>
                ) : (
                  <form onSubmit={handleSendChat} className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={500}
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder={
                        effectiveRoom === 'leadership'
                          ? 'Napiši privatnu poruku predsednicima i zamenicima...'
                          : 'Napiši poruku svim članovima prijateljskih organizacija...'
                      }
                      className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#134E3A]/30"
                    />
                    <button
                      type="submit"
                      disabled={busy || !draftMsg.trim()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Pošalji
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
