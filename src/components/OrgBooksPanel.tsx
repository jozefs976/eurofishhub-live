import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  Check,
  Download,
  Eye,
  EyeOff,
  FileText,
  Handshake,
  History,
  KeyRound,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { getPhaseEText } from '../i18n/phaseETranslations';
import { getPhaseGText } from '../i18n/phaseGTranslations';
import {
  AssociationRosterEntry,
  ClassifiedCurrency,
  CompetitionRegistration,
  FishingCompetition,
  OrgBookActorRole,
  OrgBookEntityKind,
  OrgBookRecord,
  OrgLedgerCategory,
  OrgLedgerDirection,
  WardenPatrolLog,
} from '../types/fishing';
import { hashVaultPin, verifyVaultPin } from '../utils/vaultCrypto';

export interface ManageableOrgOption {
  orgId: string;
  orgKind: OrgBookEntityKind;
  orgName: string;
  orgOwnerId: string;
  allowedUids: string[];
  userRole: OrgBookActorRole;
  delegates?: Array<{ uid: string; displayName: string; roleTitle?: string }>;
}

interface OrgBooksPanelProps {
  manageableOrgs: ManageableOrgOption[];
  records: OrgBookRecord[];
  currentUserId: string;
  currentUserName: string;
  isAdmin?: boolean;
  associationRoster?: AssociationRosterEntry[];
  competitions?: FishingCompetition[];
  competitionRegistrations?: CompetitionRegistration[];
  wardenPatrolLogs?: WardenPatrolLog[];
  onSaveRecord: (
    payload: Omit<OrgBookRecord, 'id' | 'ownerId' | 'createdAtIso' | 'updatedAtIso'>
  ) => Promise<void>;
  onUpdateRecord: (
    recordId: string,
    patch: Partial<
      Pick<
        OrgBookRecord,
        | 'direction'
        | 'category'
        | 'title'
        | 'amount'
        | 'currency'
        | 'entryDate'
        | 'counterparty'
        | 'contactInfo'
        | 'notes'
        | 'reportBody'
        | 'updatedByName'
        | 'updatedByRole'
        | 'auditTrail'
        | 'allowedUids'
      >
    >
  ) => Promise<void>;
  onDeleteRecord: (recordId: string) => Promise<void>;
}

const CATEGORIES: OrgLedgerCategory[] = [
  'izlazak_voda',
  'takmicenje',
  'prezentacija',
  'gorivo_patrola',
  'poribljavanje',
  'clanarina',
  'donacija',
  'sponzor',
  'oprema_kancelarija',
  'ostalo',
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsv(val: string | number | undefined): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function appendAuditLine(existingTrail: string | undefined, line: string): string {
  const combined = existingTrail ? `${line}\n${existingTrail}` : line;
  return combined.slice(0, 1580);
}

function arraysEqualUnordered(a?: string[], b?: string[]): boolean {
  const sa = Array.from(new Set(a || [])).sort();
  const sb = Array.from(new Set(b || [])).sort();
  if (sa.length !== sb.length) return false;
  return sa.every((v, idx) => v === sb[idx]);
}

export const OrgBooksPanel: React.FC<OrgBooksPanelProps> = ({
  manageableOrgs,
  records,
  currentUserId,
  currentUserName,
  isAdmin = false,
  associationRoster = [],
  competitions = [],
  competitionRegistrations = [],
  wardenPatrolLogs = [],
  onSaveRecord,
  onUpdateRecord,
  onDeleteRecord,
}) => {
  const { lang } = useI18n();
  const pc = getPhaseCText(lang);
  const pe = getPhaseEText(lang);

  const [selectedOrgKey, setSelectedOrgKey] = useState<string>(() =>
    manageableOrgs[0] ? `${manageableOrgs[0].orgKind}:${manageableOrgs[0].orgId}` : ''
  );
  const [subTab, setSubTab] = useState<'ledger' | 'sponsors' | 'report' | 'audit' | 'security'>('ledger');
  const [busy, setBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // In-memory only vault unlock map per orgKey (auto-locks on unmount or explicit lock)
  const [unlockedOrgKeys, setUnlockedOrgKeys] = useState<Record<string, boolean>>({});
  const [localVaultHashByOrg, setLocalVaultHashByOrg] = useState<Record<string, string>>({});
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [showPinText, setShowPinText] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [confirmSelfReset, setConfirmSelfReset] = useState(false);

  // Security tab: change own PIN & reset deputy PIN
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newPinConfirm, setNewPinConfirm] = useState('');
  const [securityMsg, setSecurityMsg] = useState<string | null>(null);
  const [securityErr, setSecurityErr] = useState<string | null>(null);
  const [pendingResetKeyId, setPendingResetKeyId] = useState<string | null>(null);

  // Inline edit state for ledger / sponsor / report
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDirection, setEditDirection] = useState<OrgLedgerDirection>('expense');
  const [editCategory, setEditCategory] = useState<OrgLedgerCategory>('izlazak_voda');
  const [editAmount, setEditAmount] = useState('');
  const [editCurrency, setEditCurrency] = useState<ClassifiedCurrency>('RSD');
  const [editDate, setEditDate] = useState('');
  const [editCounterparty, setEditCounterparty] = useState('');
  const [editContactInfo, setEditContactInfo] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editReportBody, setEditReportBody] = useState('');

  // Ledger form
  const [direction, setDirection] = useState<OrgLedgerDirection>('expense');
  const [category, setCategory] = useState<OrgLedgerCategory>('izlazak_voda');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<ClassifiedCurrency>('RSD');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [counterparty, setCounterparty] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [notes, setNotes] = useState('');

  // Sponsor / Donor form
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorCategory, setSponsorCategory] = useState<'donacija' | 'sponzor' | 'clanarina'>('sponzor');
  const [sponsorAmount, setSponsorAmount] = useState('');
  const [sponsorCurrency, setSponsorCurrency] = useState<ClassifiedCurrency>('RSD');
  const [sponsorDate, setSponsorDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sponsorContact, setSponsorContact] = useState('');
  const [sponsorNotes, setSponsorNotes] = useState('');

  // Report form
  const [reportTitle, setReportTitle] = useState('');
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reportBody, setReportBody] = useState('');

  const syncedAllowedOrgRef = useRef<Set<string>>(new Set());

  const activeOrg = useMemo(() => {
    if (manageableOrgs.length === 0) return null;
    const found = manageableOrgs.find((o) => `${o.orgKind}:${o.orgId}` === selectedOrgKey);
    return found || manageableOrgs[0];
  }, [manageableOrgs, selectedOrgKey]);

  const activeOrgKey = activeOrg ? `${activeOrg.orgKind}:${activeOrg.orgId}` : '';
  const isPresidentOrAdmin = Boolean(
    activeOrg && (activeOrg.userRole === 'predsednik' || activeOrg.userRole === 'admin' || isAdmin)
  );
  const actorRole: OrgBookActorRole = activeOrg?.userRole || (isAdmin ? 'admin' : 'zamenik');
  const actorName = (currentUserName || 'Ovlašćeno lice').trim().slice(0, 80);

  const orgRecords = useMemo(() => {
    if (!activeOrg) return [];
    return records
      .filter((r) => r.orgId === activeOrg.orgId && r.orgKind === activeOrg.orgKind)
      .sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || ''));
  }, [records, activeOrg]);

  const vaultKeyRecords = useMemo(
    () => orgRecords.filter((r) => r.recordType === 'vault_key'),
    [orgRecords]
  );

  const myVaultKey = useMemo(() => {
    const exact = vaultKeyRecords.find((r) => r.ownerId === currentUserId);
    if (exact) return exact;
    if (activeOrg && activeOrg.orgOwnerId === currentUserId) {
      return vaultKeyRecords.find((r) => r.createdByRole === 'predsednik') || null;
    }
    return null;
  }, [vaultKeyRecords, currentUserId, activeOrg]);

  const effectiveVaultHash = myVaultKey?.notes || (activeOrgKey ? localVaultHashByOrg[activeOrgKey] : undefined);
  const isUnlocked = Boolean(activeOrgKey && unlockedOrgKeys[activeOrgKey] && effectiveVaultHash);

  // Reset form inputs when switching org
  useEffect(() => {
    setPinInput('');
    setPinConfirm('');
    setVaultError(null);
    setConfirmSelfReset(false);
    setEditingRecordId(null);
    setSecurityMsg(null);
    setSecurityErr(null);
  }, [activeOrgKey]);

  // Auto-sync legacy org records' allowedUids when President/Admin unlocks so deputies see all records
  useEffect(() => {
    if (!activeOrg || !isUnlocked || !isPresidentOrAdmin) return;
    if (syncedAllowedOrgRef.current.has(activeOrgKey)) return;
    const stale = orgRecords.filter(
      (r) => !arraysEqualUnordered(r.allowedUids, activeOrg.allowedUids)
    );
    if (stale.length === 0) {
      syncedAllowedOrgRef.current.add(activeOrgKey);
      return;
    }
    syncedAllowedOrgRef.current.add(activeOrgKey);
    void (async () => {
      for (const rec of stale.slice(0, 30)) {
        try {
          await onUpdateRecord(rec.id, { allowedUids: activeOrg.allowedUids });
        } catch {
          // ignore individual sync errors
        }
      }
    })();
  }, [activeOrg, activeOrgKey, isUnlocked, isPresidentOrAdmin, orgRecords, onUpdateRecord]);

  const ledgerRecords = useMemo(
    () => orgRecords.filter((r) => r.recordType === 'ledger'),
    [orgRecords]
  );
  const sponsorRecords = useMemo(
    () => orgRecords.filter((r) => r.recordType === 'sponsor_donor'),
    [orgRecords]
  );
  const reportRecords = useMemo(
    () => orgRecords.filter((r) => r.recordType === 'report'),
    [orgRecords]
  );
  const auditRecords = useMemo(
    () =>
      orgRecords
        .filter((r) => r.recordType === 'audit_log')
        .sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || '')),
    [orgRecords]
  );

  const totals = useMemo(() => {
    let incomeRsd = 0;
    let expenseRsd = 0;
    let incomeEur = 0;
    let expenseEur = 0;
    for (const r of ledgerRecords) {
      const val = Number(r.amount || 0);
      if (r.currency === 'EUR') {
        if (r.direction === 'income') incomeEur += val;
        else expenseEur += val;
      } else {
        if (r.direction === 'income') incomeRsd += val;
        else expenseRsd += val;
      }
    }
    return {
      incomeRsd,
      expenseRsd,
      balanceRsd: incomeRsd - expenseRsd,
      incomeEur,
      expenseEur,
      balanceEur: incomeEur - expenseEur,
    };
  }, [ledgerRecords]);

  if (!activeOrg) {
    return null;
  }

  const writeAuditEvent = async (actionTitle: string, details: string) => {
    await onSaveRecord({
      orgId: activeOrg.orgId,
      orgKind: activeOrg.orgKind,
      orgName: activeOrg.orgName,
      recordType: 'audit_log',
      title: actionTitle.slice(0, 140),
      entryDate: nowStamp(),
      notes: details.slice(0, 400),
      createdByName: actorName,
      createdByRole: actorRole,
      allowedUids: activeOrg.allowedUids,
    });
  };

  const handleCreateVaultPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setVaultError(null);
    const cleaned = pinInput.trim();
    if (cleaned.length < 4) {
      setVaultError(pe.vaultPinTooShort);
      return;
    }
    if (cleaned !== pinConfirm.trim()) {
      setVaultError(pe.vaultPinMismatch);
      return;
    }
    if (!disclaimerAccepted) return;

    setBusy(true);
    try {
      const hashed = await hashVaultPin(cleaned);
      const acceptedIso = new Date().toISOString();
      await onSaveRecord({
        orgId: activeOrg.orgId,
        orgKind: activeOrg.orgKind,
        orgName: activeOrg.orgName,
        recordType: 'vault_key',
        title: actorName,
        entryDate: acceptedIso.slice(0, 10),
        notes: hashed,
        sourceRef: actorRole,
        reportBody: `ADMIN_PROTECTION_ACCEPTED:${acceptedIso}`,
        createdByName: actorName,
        createdByRole: actorRole,
        allowedUids: activeOrg.allowedUids,
      });
      await writeAuditEvent(
        `${pe.actionPinCreated} — ${actorName}`,
        `${pe.roleLabels[actorRole]} · ${pe.vaultDisclaimerTitle}`
      );
      setLocalVaultHashByOrg((prev) => ({ ...prev, [activeOrgKey]: hashed }));
      setPinInput('');
      setPinConfirm('');
      setDisclaimerAccepted(false);
      setUnlockedOrgKeys((prev) => ({ ...prev, [activeOrgKey]: true }));
    } catch (err) {
      setVaultError(
        err instanceof Error
          ? err.message
          : lang === 'sr'
            ? 'Nije uspelo čuvanje šifre. Pokušaj ponovo.'
            : 'Failed to save PIN. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUnlockVault = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetHash = effectiveVaultHash;
    if (!targetHash) {
      setVaultError(
        lang === 'sr'
          ? 'Šifra još nije podešena za ovaj nalog. Prvo postavi svoju šifru.'
          : 'No PIN is set for this account yet.'
      );
      return;
    }
    setVaultError(null);
    setBusy(true);
    try {
      const ok = await verifyVaultPin(pinInput.trim(), targetHash);
      if (!ok) {
        setVaultError(pe.vaultPinWrong);
        return;
      }
      setPinInput('');
      setUnlockedOrgKeys((prev) => ({ ...prev, [activeOrgKey]: true }));
    } catch (err) {
      setVaultError(
        err instanceof Error
          ? err.message
          : lang === 'sr'
            ? 'Greška pri proveri šifre.'
            : 'Error verifying PIN.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSelfResetPresidentPin = async () => {
    if (!myVaultKey || !isPresidentOrAdmin) return;
    setBusy(true);
    try {
      await onDeleteRecord(myVaultKey.id);
      await writeAuditEvent(
        `${pe.actionPinReset} — ${actorName}`,
        `${pe.roleLabels[actorRole]} (self-reset via verified account)`
      );
      setUnlockedOrgKeys((prev) => ({ ...prev, [activeOrgKey]: false }));
      setConfirmSelfReset(false);
      setPinInput('');
      setPinConfirm('');
      setVaultError(null);
    } finally {
      setBusy(false);
    }
  };

  const handleChangeOwnPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myVaultKey?.notes) return;
    setSecurityErr(null);
    setSecurityMsg(null);
    if (newPin.trim().length < 4) {
      setSecurityErr(pe.vaultPinTooShort);
      return;
    }
    if (newPin.trim() !== newPinConfirm.trim()) {
      setSecurityErr(pe.vaultPinMismatch);
      return;
    }
    setBusy(true);
    try {
      const validOld = await verifyVaultPin(oldPin.trim(), myVaultKey.notes);
      if (!validOld) {
        setSecurityErr(pe.vaultPinWrong);
        return;
      }
      const nextHash = await hashVaultPin(newPin.trim());
      await onUpdateRecord(myVaultKey.id, {
        title: actorName,
        notes: nextHash,
        reportBody: `ADMIN_PROTECTION_ACCEPTED:${new Date().toISOString()}`,
        updatedByName: actorName,
        updatedByRole: actorRole,
        allowedUids: activeOrg.allowedUids,
      });
      await writeAuditEvent(`${pe.actionPinChanged} — ${actorName}`, pe.roleLabels[actorRole]);
      setOldPin('');
      setNewPin('');
      setNewPinConfirm('');
      setSecurityMsg(pe.securityPinUpdated);
    } finally {
      setBusy(false);
    }
  };

  const handleResetDeputyPin = async (keyRec: OrgBookRecord) => {
    if (!isPresidentOrAdmin) return;
    setBusy(true);
    setSecurityMsg(null);
    try {
      await onDeleteRecord(keyRec.id);
      await writeAuditEvent(
        `${pe.actionPinReset} — ${keyRec.title}`,
        `${pe.roleLabels[actorRole]}: ${actorName}`
      );
      setPendingResetKeyId(null);
      setSecurityMsg(pe.securityDeputyResetDone);
    } finally {
      setBusy(false);
    }
  };

  const startEditing = (r: OrgBookRecord) => {
    setEditingRecordId(r.id);
    setEditTitle(r.title);
    setEditDirection(r.direction || 'expense');
    setEditCategory(r.category || 'ostalo');
    setEditAmount(String(r.amount ?? 0));
    setEditCurrency(r.currency || 'RSD');
    setEditDate(r.entryDate || new Date().toISOString().slice(0, 10));
    setEditCounterparty(r.counterparty || '');
    setEditContactInfo(r.contactInfo || '');
    setEditNotes(r.notes || '');
    setEditReportBody(r.reportBody || '');
  };

  const handleSaveEdit = async (rec: OrgBookRecord) => {
    if (!editTitle.trim()) return;
    setBusy(true);
    try {
      const stamp = nowStamp();
      const parsedAmt = Math.max(0, Number(editAmount.replace(',', '.')) || 0);
      const summaryParts: string[] = [];
      if (rec.title !== editTitle.trim()) summaryParts.push(`${rec.title} -> ${editTitle.trim()}`);
      if (rec.recordType !== 'report' && Number(rec.amount || 0) !== parsedAmt) {
        summaryParts.push(`${Number(rec.amount || 0)} -> ${parsedAmt} ${editCurrency}`);
      }
      const changeSummary = summaryParts.length > 0 ? summaryParts.join(' · ') : editTitle.trim();
      const trailLine = `${stamp} · ${actorName} (${pe.roleLabels[actorRole]}) · ${pe.actionEdited}: ${changeSummary}`;

      const patch: Parameters<OrgBooksPanelProps['onUpdateRecord']>[1] = {
        title: editTitle.trim().slice(0, 140),
        entryDate: editDate.slice(0, 40),
        updatedByName: actorName,
        updatedByRole: actorRole,
        auditTrail: appendAuditLine(rec.auditTrail, trailLine),
        allowedUids: activeOrg.allowedUids,
      };
      if (rec.recordType === 'report') {
        patch.reportBody = editReportBody.trim().slice(0, 4000);
      } else {
        patch.direction = editDirection;
        patch.category = editCategory;
        patch.amount = parsedAmt;
        patch.currency = editCurrency;
        patch.counterparty = editCounterparty.trim().slice(0, 100);
        patch.contactInfo = editContactInfo.trim().slice(0, 120);
        patch.notes = editNotes.trim().slice(0, 400);
      }

      await onUpdateRecord(rec.id, patch);
      await writeAuditEvent(`${pe.actionEdited}: ${editTitle.trim()}`, changeSummary);
      setEditingRecordId(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteWithAudit = async (rec: OrgBookRecord) => {
    if (!isPresidentOrAdmin) return;
    setBusy(true);
    try {
      await onDeleteRecord(rec.id);
      await writeAuditEvent(
        `${pe.actionDeleted}: ${rec.title}`,
        `${rec.entryDate}${typeof rec.amount === 'number' ? ` · ${rec.amount} ${rec.currency || 'RSD'}` : ''}`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const parsedAmt = Math.max(0, Number(amount.replace(',', '.')) || 0);
      const trailLine = `${nowStamp()} · ${actorName} (${pe.roleLabels[actorRole]}) · ${pe.actionCreated}`;
      await onSaveRecord({
        orgId: activeOrg.orgId,
        orgKind: activeOrg.orgKind,
        orgName: activeOrg.orgName,
        recordType: 'ledger',
        direction,
        category,
        title: title.trim(),
        amount: parsedAmt,
        currency,
        entryDate,
        counterparty: counterparty.trim() || undefined,
        contactInfo: contactInfo.trim() || undefined,
        notes: notes.trim() || undefined,
        createdByName: actorName,
        createdByRole: actorRole,
        auditTrail: trailLine,
        allowedUids: activeOrg.allowedUids,
      });
      await writeAuditEvent(
        `${pe.actionCreated}: ${title.trim()}`,
        `${direction === 'income' ? '+' : '-'}${parsedAmt.toLocaleString()} ${currency} · ${pc.orgBooksCatLabels[category]}`
      );
      setTitle('');
      setAmount('');
      setCounterparty('');
      setContactInfo('');
      setNotes('');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsorName.trim()) return;
    setBusy(true);
    try {
      const parsedAmt = Math.max(0, Number(sponsorAmount.replace(',', '.')) || 0);
      const trailLine = `${nowStamp()} · ${actorName} (${pe.roleLabels[actorRole]}) · ${pe.actionCreated}`;
      await onSaveRecord({
        orgId: activeOrg.orgId,
        orgKind: activeOrg.orgKind,
        orgName: activeOrg.orgName,
        recordType: 'sponsor_donor',
        direction: 'income',
        category: sponsorCategory,
        title: `${pc.orgBooksCatLabels[sponsorCategory]}: ${sponsorName.trim()}`,
        amount: parsedAmt,
        currency: sponsorCurrency,
        entryDate: sponsorDate,
        counterparty: sponsorName.trim(),
        contactInfo: sponsorContact.trim() || undefined,
        notes: sponsorNotes.trim() || undefined,
        createdByName: actorName,
        createdByRole: actorRole,
        auditTrail: trailLine,
        allowedUids: activeOrg.allowedUids,
      });
      if (parsedAmt > 0) {
        await onSaveRecord({
          orgId: activeOrg.orgId,
          orgKind: activeOrg.orgKind,
          orgName: activeOrg.orgName,
          recordType: 'ledger',
          direction: 'income',
          category: sponsorCategory,
          title: `${pc.orgBooksCatLabels[sponsorCategory]} — ${sponsorName.trim()}`,
          amount: parsedAmt,
          currency: sponsorCurrency,
          entryDate: sponsorDate,
          counterparty: sponsorName.trim(),
          contactInfo: sponsorContact.trim() || undefined,
          notes: sponsorNotes.trim() || undefined,
          createdByName: actorName,
          createdByRole: actorRole,
          auditTrail: trailLine,
          allowedUids: activeOrg.allowedUids,
        });
      }
      await writeAuditEvent(
        `${pe.actionCreated}: ${sponsorName.trim()}`,
        `${pc.orgBooksCatLabels[sponsorCategory]}${parsedAmt > 0 ? ` · +${parsedAmt.toLocaleString()} ${sponsorCurrency}` : ''}`
      );
      setSponsorName('');
      setSponsorAmount('');
      setSponsorContact('');
      setSponsorNotes('');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle.trim() || !reportBody.trim()) return;
    setBusy(true);
    try {
      const trailLine = `${nowStamp()} · ${actorName} (${pe.roleLabels[actorRole]}) · ${pe.actionCreated}`;
      await onSaveRecord({
        orgId: activeOrg.orgId,
        orgKind: activeOrg.orgKind,
        orgName: activeOrg.orgName,
        recordType: 'report',
        title: reportTitle.trim(),
        entryDate: reportDate,
        reportBody: reportBody.trim(),
        createdByName: actorName,
        createdByRole: actorRole,
        auditTrail: trailLine,
        allowedUids: activeOrg.allowedUids,
      });
      await writeAuditEvent(`${pe.actionCreated}: ${reportTitle.trim()}`, pc.orgBooksSubReport);
      setReportTitle('');
      setReportBody('');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoImport = async () => {
    setBusy(true);
    setSyncMessage(null);
    const existingRefs = new Set(orgRecords.map((r) => r.sourceRef).filter(Boolean));
    let imported = 0;
    const trailLine = `${nowStamp()} · ${actorName} (${pe.roleLabels[actorRole]}) · Auto-import`;

    try {
      if (activeOrg.orgKind === 'association') {
        const paidRoster = associationRoster.filter(
          (m) => m.assocId === activeOrg.orgId && (m.membershipFeePaid || m.permitPurchased)
        );
        for (const m of paidRoster) {
          const ref = `roster_${m.id}_${m.seasonYear}`;
          if (existingRefs.has(ref)) continue;
          await onSaveRecord({
            orgId: activeOrg.orgId,
            orgKind: activeOrg.orgKind,
            orgName: activeOrg.orgName,
            recordType: 'sponsor_donor',
            direction: 'income',
            category: 'clanarina',
            title: `${pc.orgBooksCatLabels.clanarina} (${m.seasonYear}): ${m.fullName}`,
            amount: 0,
            currency: 'RSD',
            entryDate: m.feePaidDate || new Date().toISOString().slice(0, 10),
            counterparty: m.fullName,
            contactInfo: m.permitNumber ? `Dozvola #${m.permitNumber}` : m.phone,
            notes: `Auto-unos iz spiska članova (${m.category})`,
            sourceRef: ref,
            createdByName: actorName,
            createdByRole: actorRole,
            auditTrail: trailLine,
            allowedUids: activeOrg.allowedUids,
          });
          imported += 1;
        }
      }

      const myComps = competitions.filter(
        (comp) =>
          comp.assocId === activeOrg.orgId ||
          comp.organizerEntityId === activeOrg.orgId ||
          comp.organizerName.toLowerCase() === activeOrg.orgName.toLowerCase()
      );
      for (const comp of myComps) {
        const regCount =
          competitionRegistrations.filter((r) => r.compId === comp.id).length ||
          comp.registeredCount ||
          0;
        const estimatedFees = regCount * Number(comp.entryFee || 0);
        const ref = `comp_${comp.id}_${regCount}`;
        if (existingRefs.has(ref) || estimatedFees <= 0) continue;
        await onSaveRecord({
          orgId: activeOrg.orgId,
          orgKind: activeOrg.orgKind,
          orgName: activeOrg.orgName,
          recordType: 'ledger',
          direction: 'income',
          category: 'takmicenje',
          title: `Kotizacije — ${comp.title} (${regCount} ekipa)`,
          amount: estimatedFees,
          currency: comp.currency || 'RSD',
          entryDate: comp.eventDate || new Date().toISOString().slice(0, 10),
          counterparty: comp.waterName,
          notes: `Automatski obračun: ${regCount} x ${comp.entryFee} ${comp.currency}`,
          sourceRef: ref,
          createdByName: actorName,
          createdByRole: actorRole,
          auditTrail: trailLine,
          allowedUids: activeOrg.allowedUids,
        });
        imported += 1;
      }

      if (activeOrg.orgKind === 'warden') {
        for (const p of wardenPatrolLogs.slice(0, 20)) {
          const ref = `patrol_${p.id}`;
          if (existingRefs.has(ref)) continue;
          await onSaveRecord({
            orgId: activeOrg.orgId,
            orgKind: activeOrg.orgKind,
            orgName: activeOrg.orgName,
            recordType: 'ledger',
            direction: 'expense',
            category: 'gorivo_patrola',
            title: `Patrola: ${p.river} (${p.sector}) · ${p.checkedAnglers} pregleda`,
            amount: 0,
            currency: 'RSD',
            entryDate: p.patrolDate || new Date().toISOString().slice(0, 10),
            notes: `Validne dozvole: ${p.validPermits}, nepravilnosti: ${p.irregularitiesCount}`,
            sourceRef: ref,
            createdByName: actorName,
            createdByRole: actorRole,
            auditTrail: trailLine,
            allowedUids: activeOrg.allowedUids,
          });
          imported += 1;
        }
      }

      if (imported > 0) {
        await writeAuditEvent(pc.orgBooksAutoImportBtn, `${pc.orgBooksAutoImportDone} ${imported}`);
      }
      setSyncMessage(
        imported > 0 ? `${pc.orgBooksAutoImportDone} ${imported}` : pc.orgBooksAutoImportNone
      );
    } finally {
      setBusy(false);
    }
  };

  const formatActorSummary = (r: OrgBookRecord): string => {
    const parts: string[] = [];
    if (r.createdByName) {
      const role = r.createdByRole ? ` (${pe.roleLabels[r.createdByRole]})` : '';
      parts.push(`${pe.enteredByLabel}: ${r.createdByName}${role}`);
    }
    if (r.updatedByName) {
      const role = r.updatedByRole ? ` (${pe.roleLabels[r.updatedByRole]})` : '';
      parts.push(`${pe.editedByLabel}: ${r.updatedByName}${role}`);
    }
    return parts.join(' · ');
  };

  const handlePrintOfficialSheet = (selectedReport?: OrgBookRecord) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const rowsHtml = ledgerRecords
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(r.entryDate)}</td>
        <td>${escapeHtml(r.direction === 'income' ? '+' : '-')}</td>
        <td>${escapeHtml(r.category ? pc.orgBooksCatLabels[r.category] : '')}</td>
        <td>${escapeHtml(r.title)}</td>
        <td>${escapeHtml(r.counterparty || '')}</td>
        <td>${escapeHtml(formatActorSummary(r) || '—')}</td>
        <td style="text-align:right;font-family:monospace;">${Number(r.amount || 0).toLocaleString()} ${escapeHtml(r.currency || 'RSD')}</td>
      </tr>`
      )
      .join('');

    const auditHtml = auditRecords
      .slice(0, 15)
      .map(
        (a) => `
      <tr>
        <td style="font-family:monospace;">${escapeHtml(a.entryDate)}</td>
        <td>${escapeHtml(a.createdByName || '—')}${a.createdByRole ? ` (${escapeHtml(pe.roleLabels[a.createdByRole])})` : ''}</td>
        <td>${escapeHtml(a.title)}</td>
        <td>${escapeHtml(a.notes || '')}</td>
      </tr>`
      )
      .join('');

    const reportSectionHtml = selectedReport
      ? `<div style="margin:18px 0;padding:14px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;">
          <h2 style="margin:0 0 6px 0;font-size:16px;">${escapeHtml(selectedReport.title)} (${escapeHtml(selectedReport.entryDate)})</h2>
          <p style="white-space:pre-wrap;line-height:1.6;margin:0;font-size:13px;">${escapeHtml(selectedReport.reportBody || '')}</p>
        </div>`
      : reportTitle.trim() || reportBody.trim()
        ? `<div style="margin:18px 0;padding:14px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;">
            <h2 style="margin:0 0 6px 0;font-size:16px;">${escapeHtml(reportTitle.trim() || pc.orgBooksSubReport)} (${escapeHtml(reportDate)})</h2>
            <p style="white-space:pre-wrap;line-height:1.6;margin:0;font-size:13px;">${escapeHtml(reportBody.trim())}</p>
          </div>`
        : '';

    const docHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(activeOrg.orgName)} — ${escapeHtml(pc.orgBooksTitle)}</title>
<style>
  body { font-family: Arial, sans-serif; color: #111827; padding: 28px; font-size: 12px; }
  h1 { margin: 0 0 4px 0; font-size: 20px; color: #134E3A; }
  h3 { margin: 22px 0 8px 0; font-size: 14px; color: #134E3A; }
  .meta { color: #4b5563; margin-bottom: 16px; }
  .summary { display: flex; gap: 16px; margin-bottom: 18px; }
  .box { flex: 1; border: 1px solid #d1d5db; padding: 10px 12px; border-radius: 6px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; font-size: 11px; }
  th { background: #eef2ec; color: #134E3A; font-weight: bold; }
  .sign { margin-top: 38px; display: flex; justify-content: space-between; }
  .sign-line { width: 220px; border-top: 1px solid #374151; padding-top: 6px; text-align: center; font-size: 11px; color: #4b5563; }
</style>
</head>
<body>
  <h1>${escapeHtml(activeOrg.orgName)}</h1>
  <div class="meta">${escapeHtml(pc.orgBooksTitle)} · Datum štampe: ${new Date().toISOString().slice(0, 10)} · Štampao: ${escapeHtml(actorName)} (${escapeHtml(pe.roleLabels[actorRole])})</div>
  <div class="summary">
    <div class="box"><strong>${escapeHtml(pc.orgBooksTotalIncome)}:</strong><br/>${totals.incomeRsd.toLocaleString()} RSD${totals.incomeEur ? ` / ${totals.incomeEur.toLocaleString()} EUR` : ''}</div>
    <div class="box"><strong>${escapeHtml(pc.orgBooksTotalExpense)}:</strong><br/>${totals.expenseRsd.toLocaleString()} RSD${totals.expenseEur ? ` / ${totals.expenseEur.toLocaleString()} EUR` : ''}</div>
    <div class="box"><strong>${escapeHtml(pc.orgBooksBalance)}:</strong><br/>${totals.balanceRsd.toLocaleString()} RSD${totals.balanceEur ? ` / ${totals.balanceEur.toLocaleString()} EUR` : ''}</div>
  </div>
  ${reportSectionHtml}
  <table>
    <thead>
      <tr>
        <th>Datum</th><th>Tip</th><th>Kategorija</th><th>Opis</th><th>Subjekt</th><th>${escapeHtml(pe.printAuthorCol)}</th><th style="text-align:right;">Iznos</th>
      </tr>
    </thead>
    <tbody>${rowsHtml || '<tr><td colspan="7">—</td></tr>'}</tbody>
  </table>
  ${
    auditHtml
      ? `<h3>${escapeHtml(pe.printAuditHeading)}</h3>
        <table>
          <thead><tr><th>Vreme</th><th>Odgovorno lice</th><th>Radnja</th><th>Detalji</th></tr></thead>
          <tbody>${auditHtml}</tbody>
        </table>`
      : ''
  }
  <div class="sign">
    <div class="sign-line">M.P. (Pečat organizacije)</div>
    <div class="sign-line">Potpis ovlašćenog lica / blagajnika</div>
  </div>
  <p style="margin-top:24px;font-size:10px;color:#4b5563;border-top:1px solid #e5e7eb;padding-top:8px;">${escapeHtml(getPhaseGText(lang).orgBooksDisclaimer)}</p>
</body>
</html>`;

    const win = iframe.contentWindow;
    if (win) {
      win.document.open();
      win.document.write(docHtml);
      win.document.close();
      window.setTimeout(() => {
        try {
          win.focus();
          win.print();
        } finally {
          window.setTimeout(() => document.body.removeChild(iframe), 1200);
        }
      }, 250);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Datum',
      'Vrsta',
      'Smer',
      'Kategorija',
      'Opis',
      'Subjekt',
      'Kontakt',
      'Iznos',
      'Valuta',
      'Uneo',
      'Izmenio',
      'Napomena',
    ];
    const lines = [
      header.join(','),
      ...orgRecords
        .filter((r) => r.recordType === 'ledger' || r.recordType === 'sponsor_donor')
        .map((r) =>
          [
            escapeCsv(r.entryDate),
            escapeCsv(r.recordType),
            escapeCsv(r.direction || ''),
            escapeCsv(r.category ? pc.orgBooksCatLabels[r.category] : ''),
            escapeCsv(r.title),
            escapeCsv(r.counterparty || ''),
            escapeCsv(r.contactInfo || ''),
            escapeCsv(r.amount ?? 0),
            escapeCsv(r.currency || 'RSD'),
            escapeCsv(r.createdByName || ''),
            escapeCsv(r.updatedByName || ''),
            escapeCsv(r.notes || ''),
          ].join(',')
        ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `knjige_${activeOrg.orgName.replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase()}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const jsonImportInputRef = useRef<HTMLInputElement | null>(null);
  const pg = getPhaseGText(lang);

  const handleExportJson = () => {
    const exportable = orgRecords
      .filter((r) => r.recordType === 'ledger' || r.recordType === 'sponsor_donor' || r.recordType === 'report')
      .map((r) => ({
        recordType: r.recordType,
        direction: r.direction,
        category: r.category,
        title: r.title,
        amount: r.amount,
        currency: r.currency,
        entryDate: r.entryDate,
        counterparty: r.counterparty,
        contactInfo: r.contactInfo,
        notes: r.notes,
        reportBody: r.reportBody,
      }));
    const payload = {
      app: 'EuroFishHub',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      orgName: activeOrg.orgName,
      orgKind: activeOrg.orgKind,
      records: exportable,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eurofishhub_knjige_${activeOrg.orgName.replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase()}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setSyncMessage(null);
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as { records?: Array<Record<string, unknown>> };
      if (!parsed || !Array.isArray(parsed.records)) {
        setSyncMessage(pg.orgBooksImportError);
        return;
      }
      let count = 0;
      const trailLine = `${nowStamp()} · ${actorName} (${pe.roleLabels[actorRole]}) · JSON Import`;
      for (const item of parsed.records.slice(0, 200)) {
        const rt = item.recordType;
        if (rt !== 'ledger' && rt !== 'sponsor_donor' && rt !== 'report') continue;
        const titleStr = typeof item.title === 'string' ? item.title.trim().slice(0, 140) : '';
        const dateStr = typeof item.entryDate === 'string' && item.entryDate.length >= 4 ? item.entryDate.slice(0, 40) : new Date().toISOString().slice(0, 10);
        if (!titleStr) continue;
        await onSaveRecord({
          orgId: activeOrg.orgId,
          orgKind: activeOrg.orgKind,
          orgName: activeOrg.orgName,
          recordType: rt,
          direction: item.direction === 'income' || item.direction === 'expense' ? item.direction : undefined,
          category: typeof item.category === 'string' && CATEGORIES.includes(item.category as OrgLedgerCategory)
            ? (item.category as OrgLedgerCategory)
            : undefined,
          title: titleStr,
          amount: typeof item.amount === 'number' && Number.isFinite(item.amount) && item.amount >= 0 ? item.amount : undefined,
          currency: item.currency === 'EUR' ? 'EUR' : item.currency === 'RSD' ? 'RSD' : undefined,
          entryDate: dateStr,
          counterparty: typeof item.counterparty === 'string' ? item.counterparty.slice(0, 100) : undefined,
          contactInfo: typeof item.contactInfo === 'string' ? item.contactInfo.slice(0, 120) : undefined,
          notes: typeof item.notes === 'string' ? item.notes.slice(0, 400) : undefined,
          reportBody: typeof item.reportBody === 'string' ? item.reportBody.slice(0, 4000) : undefined,
          createdByName: actorName,
          createdByRole: actorRole,
          auditTrail: trailLine,
          allowedUids: activeOrg.allowedUids,
        });
        count += 1;
      }
      if (count > 0) {
        await writeAuditEvent('JSON Import', `${pg.orgBooksImportSuccess} ${count}`);
        setSyncMessage(`${pg.orgBooksImportSuccess} ${count}`);
      } else {
        setSyncMessage(pg.orgBooksImportError);
      }
    } catch {
      setSyncMessage(pg.orgBooksImportError);
    } finally {
      setBusy(false);
    }
  };

  // ============================================================================
  // VAULT GATE (LOCKED OR FIRST-TIME PIN CREATION)
  // ============================================================================
  if (!isUnlocked) {
    const needsSetup = !effectiveVaultHash;
    return (
      <section className="rounded-2xl border border-[#134E3A]/30 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#DDE3DA] pb-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#134E3A]">
              {pc.orgBooksPrivateBadge} · {activeOrg.orgName} · {actorName} ({pe.roleLabels[actorRole]})
            </p>
            <h2 className="font-display text-lg font-bold text-[#141E19] flex items-center gap-2">
              {needsSetup ? (
                <KeyRound className="h-5 w-5 text-[#134E3A] shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5 text-[#134E3A] shrink-0" aria-hidden="true" />
              )}
              <span>{needsSetup ? pe.vaultSetupTitle : pe.vaultLockedTitle}</span>
            </h2>
            <p className="text-xs leading-relaxed text-[#47554E] max-w-2xl">
              {needsSetup ? pe.vaultSetupDesc : pe.vaultLockedDesc}
            </p>
          </div>

          {manageableOrgs.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="org-books-locked-selector" className="text-xs font-semibold text-[#47554E]">
                {pc.orgBooksSelectOrg}:
              </label>
              <select
                id="org-books-locked-selector"
                value={activeOrgKey}
                onChange={(e) => setSelectedOrgKey(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
              >
                {manageableOrgs.map((org) => (
                  <option key={`${org.orgKind}:${org.orgId}`} value={`${org.orgKind}:${org.orgId}`}>
                    {org.orgName} ({pe.roleLabels[org.userRole]})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {needsSetup ? (
          <form onSubmit={handleCreateVaultPin} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#141E19]">
                  {pe.vaultPinLabel}
                </label>
                <div className="relative mt-1">
                  <input
                    type={showPinText ? 'text' : 'password'}
                    required
                    minLength={4}
                    autoComplete="new-password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder={pe.vaultPinPlaceholder}
                    className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-3 pr-10 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPinText((v) => !v)}
                    aria-label={showPinText ? 'Hide' : 'Show'}
                    className="absolute inset-y-0 right-1.5 inline-flex items-center justify-center px-2 text-[#5C6B63] hover:text-[#141E19]"
                  >
                    {showPinText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141E19]">
                  {pe.vaultPinConfirmLabel}
                </label>
                <input
                  type={showPinText ? 'text' : 'password'}
                  required
                  minLength={4}
                  autoComplete="new-password"
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value)}
                  placeholder={pe.vaultPinPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
              </div>
            </div>

            {/* Mandatory Security Element: Admin Liability Protection Disclaimer */}
            <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#141E19]">{pe.vaultDisclaimerTitle}</p>
                  <p className="text-xs leading-relaxed text-[#47554E]">{pe.vaultDisclaimerText}</p>
                </div>
              </div>
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disclaimerAccepted}
                  onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#134E3A] text-[#134E3A] focus:ring-[#134E3A]"
                />
                <span className="text-xs font-semibold text-[#141E19]">
                  {pe.vaultDisclaimerAccept}
                </span>
              </label>
            </div>

            {vaultError && (
              <p className="text-xs font-semibold text-red-700" role="alert">
                {vaultError}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !disclaimerAccepted || pinInput.trim().length < 4}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              {pe.vaultCreateUnlockBtn}
            </button>
          </form>
        ) : (
          <div className="space-y-4 max-w-xl">
            <form onSubmit={handleUnlockVault} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-[#141E19]">
                  {pe.vaultPinLabel}
                </label>
                <div className="relative mt-1">
                  <input
                    type={showPinText ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder={pe.vaultPinPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-3 pr-10 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPinText((v) => !v)}
                    aria-label={showPinText ? 'Hide' : 'Show'}
                    className="absolute inset-y-0 right-1.5 inline-flex items-center justify-center px-2 text-[#5C6B63] hover:text-[#141E19]"
                  >
                    {showPinText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy || !pinInput.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <LockOpen className="h-4 w-4" aria-hidden="true" />
                {pe.vaultUnlockBtn}
              </button>
            </form>

            {vaultError && (
              <p className="text-xs font-semibold text-red-700" role="alert">
                {vaultError}
              </p>
            )}

            <div className="border-t border-[#DDE3DA] pt-3">
              {isPresidentOrAdmin ? (
                !confirmSelfReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmSelfReset(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#47554E] hover:text-[#134E3A] underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {pe.vaultForgotPresidentBtn}
                  </button>
                ) : (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2.5">
                    <p className="text-xs text-amber-950">{pe.vaultForgotPresidentConfirm}</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSelfResetPresidentPin()}
                        className="min-h-[38px] rounded-lg bg-amber-700 px-3.5 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-50"
                      >
                        {pe.vaultConfirmActionBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmSelfReset(false)}
                        className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19]"
                      >
                        {pe.vaultCancelBtn}
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <p className="text-xs text-[#5C6B63]">{pe.vaultForgotDeputyHint}</p>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  // ============================================================================
  // UNLOCKED ORGANIZATION ACCOUNTING WORKSPACE
  // ============================================================================
  return (
    <section className="space-y-4">
      {/* Header & Org Selector */}
      <div className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#134E3A]">
              {pc.orgBooksPrivateBadge} · {pe.vaultUnlockedLabel} · {actorName} ({pe.roleLabels[actorRole]})
            </p>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {activeOrg.orgName} — {pc.orgBooksTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">{pc.orgBooksSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleAutoImport}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3 text-xs font-bold text-[#134E3A] hover:bg-[#E1E9DF] disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
              {pc.orgBooksAutoImportBtn}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {pc.orgBooksExportCsvBtn}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {pg.orgBooksExportJsonBtn}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => jsonImportInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] disabled:opacity-50 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {pg.orgBooksImportJsonBtn}
            </button>
            <input
              ref={jsonImportInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportJson(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => handlePrintOfficialSheet()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              {pc.orgBooksPrintReportBtn}
            </button>
            <button
              type="button"
              onClick={() =>
                setUnlockedOrgKeys((prev) => ({ ...prev, [activeOrgKey]: false }))
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5] whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {pe.vaultLockBtn}
            </button>
          </div>
        </div>

        {manageableOrgs.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="org-books-selector" className="text-xs font-semibold text-[#47554E]">
              {pc.orgBooksSelectOrg}:
            </label>
            <select
              id="org-books-selector"
              value={activeOrgKey}
              onChange={(e) => setSelectedOrgKey(e.target.value)}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-bold text-[#141E19]"
            >
              {manageableOrgs.map((org) => (
                <option key={`${org.orgKind}:${org.orgId}`} value={`${org.orgKind}:${org.orgId}`}>
                  {org.orgName} ({pe.roleLabels[org.userRole]})
                </option>
              ))}
            </select>
          </div>
        )}

        {syncMessage && (
          <p className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC] px-3 py-2 text-xs font-semibold text-[#134E3A]">
            {syncMessage}
          </p>
        )}

        {/* Financial Summary Strip (tabular figures, single hairline elevation) */}
        <div className="grid grid-cols-1 gap-3 border-t border-[#DDE3DA] pt-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {pc.orgBooksTotalIncome}
            </p>
            <p className="mt-1 font-mono tabular-nums text-base font-bold text-emerald-950">
              {totals.incomeRsd.toLocaleString()} RSD
              {totals.incomeEur > 0 ? ` · ${totals.incomeEur.toLocaleString()} EUR` : ''}
            </p>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50/50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-red-900">
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
              {pc.orgBooksTotalExpense}
            </p>
            <p className="mt-1 font-mono tabular-nums text-base font-bold text-red-950">
              {totals.expenseRsd.toLocaleString()} RSD
              {totals.expenseEur > 0 ? ` · ${totals.expenseEur.toLocaleString()} EUR` : ''}
            </p>
          </div>
          <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#47554E]">
              <Building2 className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {pc.orgBooksBalance}
            </p>
            <p
              className={`mt-1 font-mono tabular-nums text-base font-bold ${
                totals.balanceRsd >= 0 ? 'text-[#134E3A]' : 'text-red-700'
              }`}
            >
              {totals.balanceRsd.toLocaleString()} RSD
              {totals.balanceEur !== 0 ? ` · ${totals.balanceEur.toLocaleString()} EUR` : ''}
            </p>
          </div>
        </div>

        {/* Internal Sub-tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
          {(
            [
              { key: 'ledger', label: pc.orgBooksSubLedger, icon: BookOpen, count: ledgerRecords.length },
              { key: 'sponsors', label: pc.orgBooksSubSponsors, icon: Handshake, count: sponsorRecords.length },
              { key: 'report', label: pc.orgBooksSubReport, icon: FileText, count: reportRecords.length },
              { key: 'audit', label: pe.subTabAudit, icon: History, count: auditRecords.length },
              { key: 'security', label: pe.subTabSecurity, icon: KeyRound, count: vaultKeyRecords.length },
            ] as const
          ).map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSubTab(key);
                setEditingRecordId(null);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === key
                  ? 'bg-[#134E3A] text-white'
                  : 'text-[#47554E] hover:bg-white hover:text-[#141E19]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
              <span className="font-mono tabular-nums opacity-80">({count})</span>
            </button>
          ))}
        </div>

        {!isPresidentOrAdmin && (
          <p className="text-xs text-[#5C6B63]">{pe.deletePresidentOnlyHint}</p>
        )}
      </div>

      {/* TAB 1: Income & Expense Ledger */}
      {subTab === 'ledger' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddLedger}
            className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">Tip</label>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDirection('expense')}
                    className={`min-h-[38px] rounded-lg border text-xs font-bold ${
                      direction === 'expense'
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                    }`}
                  >
                    {pc.orgBooksDirectionExpense}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirection('income')}
                    className={`min-h-[38px] rounded-lg border text-xs font-bold ${
                      direction === 'income'
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                    }`}
                  >
                    {pc.orgBooksDirectionIncome}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {pc.orgBooksCategoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as OrgLedgerCategory)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {pc.orgBooksCatLabels[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {pc.orgBooksAmountLabel}
                </label>
                <div className="mt-1 flex gap-1.5">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono tabular-nums text-xs font-bold text-[#141E19]"
                  />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as ClassifiedCurrency)}
                    className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2 font-mono text-xs font-bold text-[#141E19]"
                  >
                    <option value="RSD">RSD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {pc.orgBooksDateLabel}
                </label>
                <input
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={pc.orgBooksTitleLabel}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
              <input
                type="text"
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                placeholder={pc.orgBooksCounterpartyLabel}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={pc.orgBooksNotesLabel}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
            </div>

            <button
              type="submit"
              disabled={busy || !title.trim()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {pc.orgBooksAddEntryBtn}
            </button>
          </form>

          <div className="rounded-2xl border border-[#DDE3DA] bg-white overflow-x-auto">
            {ledgerRecords.length === 0 ? (
              <p className="p-5 text-center text-xs text-[#5C6B63]">{pc.orgBooksEmpty}</p>
            ) : (
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#EEF2EC] text-[#134E3A]">
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold">{pc.orgBooksDateLabel}</th>
                    <th className="px-3.5 py-2.5 font-bold">{pc.orgBooksCategoryLabel}</th>
                    <th className="px-3.5 py-2.5 font-bold">{pc.orgBooksTitleLabel}</th>
                    <th className="px-3.5 py-2.5 font-bold text-right">{pc.orgBooksAmountLabel}</th>
                    <th className="px-3.5 py-2.5 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EC]">
                  {ledgerRecords.map((r) => (
                    <React.Fragment key={r.id}>
                      <tr className="hover:bg-[#F7F8F5]">
                        <td className="px-3.5 py-2.5 font-mono tabular-nums text-[#47554E] whitespace-nowrap">
                          {r.entryDate}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#36443D] font-medium whitespace-nowrap">
                          {r.category ? pc.orgBooksCatLabels[r.category] : '—'}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <p className="font-semibold text-[#141E19]">{r.title}</p>
                          {(r.counterparty || r.notes) && (
                            <p className="text-[11px] text-[#5C6B63]">
                              {[r.counterparty, r.notes].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          {formatActorSummary(r) && (
                            <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                              {formatActorSummary(r)}
                            </p>
                          )}
                        </td>
                        <td
                          className={`px-3.5 py-2.5 text-right font-mono tabular-nums font-bold whitespace-nowrap ${
                            r.direction === 'income' ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {r.direction === 'income' ? '+' : '-'}
                          {Number(r.amount || 0).toLocaleString()} {r.currency || 'RSD'}
                        </td>
                        <td className="px-2.5 py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditing(r)}
                              aria-label={pe.editBtn}
                              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#134E3A]"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            {isPresidentOrAdmin && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleDeleteWithAudit(r)}
                                aria-label="Obriši"
                                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {editingRecordId === r.id && (
                        <tr className="bg-[#F7F8F5]">
                          <td colSpan={5} className="p-3.5 space-y-2.5">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                              <select
                                value={editDirection}
                                onChange={(e) => setEditDirection(e.target.value as OrgLedgerDirection)}
                                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold"
                              >
                                <option value="expense">{pc.orgBooksDirectionExpense}</option>
                                <option value="income">{pc.orgBooksDirectionIncome}</option>
                              </select>
                              <select
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value as OrgLedgerCategory)}
                                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold"
                              >
                                {CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {pc.orgBooksCatLabels[cat]}
                                  </option>
                                ))}
                              </select>
                              <div className="flex gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={editAmount}
                                  onChange={(e) => setEditAmount(e.target.value)}
                                  className="min-h-[36px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 font-mono text-xs font-bold"
                                />
                                <select
                                  value={editCurrency}
                                  onChange={(e) => setEditCurrency(e.target.value as ClassifiedCurrency)}
                                  className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2 font-mono text-xs font-bold"
                                >
                                  <option value="RSD">RSD</option>
                                  <option value="EUR">EUR</option>
                                </select>
                              </div>
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs"
                              />
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                placeholder={pc.orgBooksTitleLabel}
                                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs"
                              />
                              <input
                                type="text"
                                value={editCounterparty}
                                onChange={(e) => setEditCounterparty(e.target.value)}
                                placeholder={pc.orgBooksCounterpartyLabel}
                                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs"
                              />
                              <input
                                type="text"
                                value={editNotes}
                                onChange={(e) => setEditNotes(e.target.value)}
                                placeholder={pc.orgBooksNotesLabel}
                                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs"
                              />
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={busy || !editTitle.trim()}
                                onClick={() => void handleSaveEdit(r)}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                {pe.saveChangesBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingRecordId(null)}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                {pe.vaultCancelBtn}
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Members, Donors & Sponsors */}
      {subTab === 'sponsors' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddSponsor}
            className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                required
                value={sponsorName}
                onChange={(e) => setSponsorName(e.target.value)}
                placeholder={pc.orgBooksCounterpartyLabel}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
              <select
                value={sponsorCategory}
                onChange={(e) =>
                  setSponsorCategory(e.target.value as 'donacija' | 'sponzor' | 'clanarina')
                }
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
              >
                <option value="sponzor">{pc.orgBooksCatLabels.sponzor}</option>
                <option value="donacija">{pc.orgBooksCatLabels.donacija}</option>
                <option value="clanarina">{pc.orgBooksCatLabels.clanarina}</option>
              </select>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={sponsorAmount}
                  onChange={(e) => setSponsorAmount(e.target.value)}
                  placeholder={pc.orgBooksAmountLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono tabular-nums text-xs font-bold text-[#141E19]"
                />
                <select
                  value={sponsorCurrency}
                  onChange={(e) => setSponsorCurrency(e.target.value as ClassifiedCurrency)}
                  className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2 font-mono text-xs font-bold text-[#141E19]"
                >
                  <option value="RSD">RSD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
              <input
                type="date"
                value={sponsorDate}
                onChange={(e) => setSponsorDate(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={sponsorContact}
                onChange={(e) => setSponsorContact(e.target.value)}
                placeholder={pc.orgBooksContactLabel}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
              <input
                type="text"
                value={sponsorNotes}
                onChange={(e) => setSponsorNotes(e.target.value)}
                placeholder={pc.orgBooksNotesLabel}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
            </div>

            <button
              type="submit"
              disabled={busy || !sponsorName.trim()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {pc.orgBooksAddSponsorBtn}
            </button>
          </form>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {sponsorRecords.length === 0 ? (
              <p className="col-span-full rounded-2xl border border-[#DDE3DA] bg-white p-5 text-center text-xs text-[#5C6B63]">
                {pc.orgBooksEmpty}
              </p>
            ) : (
              sponsorRecords.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] font-semibold text-[#5C6B63]">
                        <span>{r.category ? pc.orgBooksCatLabels[r.category] : ''}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{r.entryDate}</span>
                      </p>
                      <p className="text-sm font-bold text-[#141E19]">
                        {r.counterparty || r.title}
                      </p>
                      {Number(r.amount || 0) > 0 && (
                        <p className="font-mono tabular-nums text-xs font-bold text-emerald-700">
                          +{Number(r.amount).toLocaleString()} {r.currency || 'RSD'}
                        </p>
                      )}
                      {r.contactInfo && <p className="text-[11px] text-[#47554E]">{r.contactInfo}</p>}
                      {r.notes && <p className="text-[11px] text-[#5C6B63]">{r.notes}</p>}
                      {formatActorSummary(r) && (
                        <p className="text-[11px] text-[#5C6B63]">{formatActorSummary(r)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditing(r)}
                        aria-label={pe.editBtn}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#134E3A]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {isPresidentOrAdmin && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDeleteWithAudit(r)}
                          aria-label="Obriši"
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {editingRecordId === r.id && (
                    <div className="border-t border-[#DDE3DA] pt-2.5 space-y-2">
                      <input
                        type="text"
                        value={editCounterparty}
                        onChange={(e) => {
                          setEditCounterparty(e.target.value);
                          setEditTitle(`${pc.orgBooksCatLabels[editCategory]}: ${e.target.value}`);
                        }}
                        placeholder={pc.orgBooksCounterpartyLabel}
                        className="min-h-[36px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                        />
                        <input
                          type="text"
                          value={editContactInfo}
                          onChange={(e) => setEditContactInfo(e.target.value)}
                          placeholder={pc.orgBooksContactLabel}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder={pc.orgBooksNotesLabel}
                        className="min-h-[36px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSaveEdit(r)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {pe.saveChangesBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingRecordId(null)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                        >
                          {pe.vaultCancelBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Official Written Report & Print */}
      {subTab === 'report' && (
        <div className="space-y-4">
          <form
            onSubmit={handleSaveReport}
            className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder={pc.orgBooksReportTitlePh}
                className="min-h-[40px] sm:col-span-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
              />
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
            </div>

            <textarea
              rows={5}
              required
              value={reportBody}
              onChange={(e) => setReportBody(e.target.value)}
              placeholder={pc.orgBooksReportBodyPh}
              className="w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-xs leading-relaxed text-[#141E19]"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={busy || !reportTitle.trim() || !reportBody.trim()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {pc.orgBooksSaveReportBtn}
              </button>
              <button
                type="button"
                onClick={() => handlePrintOfficialSheet()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-4 text-xs font-bold text-[#134E3A] hover:bg-[#E1E9DF]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                {pc.orgBooksPrintReportBtn}
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {reportRecords.length === 0 ? (
              <p className="rounded-2xl border border-[#DDE3DA] bg-white p-5 text-center text-xs text-[#5C6B63]">
                {pc.orgBooksEmpty}
              </p>
            ) : (
              reportRecords.map((rep) => (
                <article
                  key={rep.id}
                  className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#141E19]">{rep.title}</h3>
                      <p className="text-[11px] text-[#5C6B63]">
                        <span className="font-mono tabular-nums">{rep.entryDate}</span>
                        {formatActorSummary(rep) ? ` · ${formatActorSummary(rep)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditing(rep)}
                        aria-label={pe.editBtn}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#134E3A]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintOfficialSheet(rep)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#EEF2EC] px-3 text-xs font-bold text-[#134E3A] hover:bg-[#E1E9DF]"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        {pc.orgBooksPrintReportBtn}
                      </button>
                      {isPresidentOrAdmin && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDeleteWithAudit(rep)}
                          aria-label="Obriši"
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  {editingRecordId === rep.id ? (
                    <div className="space-y-2 pt-2 border-t border-[#DDE3DA]">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold"
                      />
                      <textarea
                        rows={4}
                        value={editReportBody}
                        onChange={(e) => setEditReportBody(e.target.value)}
                        className="w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSaveEdit(rep)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {pe.saveChangesBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingRecordId(null)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                        >
                          {pe.vaultCancelBtn}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#36443D]">
                      {rep.reportBody}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Named Audit Log (Dnevnik izmena) */}
      {subTab === 'audit' && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-white overflow-hidden">
          <div className="border-b border-[#DDE3DA] p-4 space-y-1">
            <h3 className="font-display text-sm font-bold text-[#141E19]">{pe.auditHeading}</h3>
            <p className="text-xs text-[#5C6B63]">{pe.auditSubtext}</p>
          </div>
          {auditRecords.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#5C6B63]">{pe.auditEmpty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="bg-[#EEF2EC] text-[#134E3A]">
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold">Vreme</th>
                    <th className="px-3.5 py-2.5 font-bold">{pe.printAuthorCol}</th>
                    <th className="px-3.5 py-2.5 font-bold">Radnja</th>
                    <th className="px-3.5 py-2.5 font-bold">Detalji</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EC]">
                  {auditRecords.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F7F8F5]">
                      <td className="px-3.5 py-2.5 font-mono tabular-nums text-[#47554E] whitespace-nowrap">
                        {a.entryDate}
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-[#141E19] whitespace-nowrap">
                        {a.createdByName || '—'}
                        {a.createdByRole ? (
                          <span className="font-normal text-[#5C6B63]">
                            {' '}· {pe.roleLabels[a.createdByRole]}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-[#134E3A]">{a.title}</td>
                      <td className="px-3.5 py-2.5 text-[#47554E]">{a.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Passwords, Admin Protection & Deputy PIN Management */}
      {subTab === 'security' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
            <div>
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {pe.securityChangeMyPinTitle}
              </h3>
              <p className="mt-0.5 text-xs text-[#5C6B63]">{pe.vaultDisclaimerText}</p>
            </div>

            <form onSubmit={handleChangeOwnPin} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {pe.securityOldPinLabel}
                </label>
                <input
                  type="password"
                  required
                  value={oldPin}
                  onChange={(e) => setOldPin(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {pe.securityNewPinLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {pe.vaultPinConfirmLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={newPinConfirm}
                  onChange={(e) => setNewPinConfirm(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
              </div>
              <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={busy || !oldPin || newPin.trim().length < 4}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  {pe.securityChangePinBtn}
                </button>
                {securityMsg && (
                  <span className="text-xs font-semibold text-emerald-700">{securityMsg}</span>
                )}
                {securityErr && (
                  <span className="text-xs font-semibold text-red-700">{securityErr}</span>
                )}
              </div>
            </form>
          </div>

          {/* Authorized Officers & Deputy PIN Reset (Visible to President & Admin) */}
          {isPresidentOrAdmin && (
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#141E19]">
                  {pe.securityHoldersTitle}
                </h3>
                <p className="mt-0.5 text-xs text-[#5C6B63]">{pe.securityHoldersDesc}</p>
              </div>

              <div className="divide-y divide-[#EEF2EC] border-t border-[#EEF2EC]">
                {vaultKeyRecords.map((kv) => {
                  const isDeputyKey = kv.ownerId !== activeOrg.orgOwnerId && kv.ownerId !== currentUserId;
                  const roleKey: OrgBookActorRole =
                    kv.sourceRef === 'predsednik' || kv.sourceRef === 'admin'
                      ? kv.sourceRef
                      : kv.ownerId === activeOrg.orgOwnerId
                        ? 'predsednik'
                        : 'zamenik';
                  return (
                    <div
                      key={kv.id}
                      className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-[#141E19]">
                          {kv.title} · {pe.roleLabels[roleKey]}
                        </p>
                        <p className="text-[11px] text-[#5C6B63]">
                          {pe.securityPinActive} · {kv.entryDate}
                        </p>
                      </div>
                      {isDeputyKey && (
                        <div>
                          {pendingResetKeyId === kv.id ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold text-amber-900">
                                {pe.securityResetDeputyConfirm}
                              </span>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleResetDeputyPin(kv)}
                                className="min-h-[34px] rounded-lg bg-amber-700 px-3 text-xs font-bold text-white"
                              >
                                {pe.vaultConfirmActionBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingResetKeyId(null)}
                                className="min-h-[34px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#47554E]"
                              >
                                {pe.vaultCancelBtn}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingResetKeyId(kv.id)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              {pe.securityResetDeputyPinBtn}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Deputies who haven't created their personal PIN yet */}
                {(activeOrg.delegates || [])
                  .filter((del) => !vaultKeyRecords.some((kv) => kv.ownerId === del.uid))
                  .map((del) => (
                    <div
                      key={del.uid}
                      className="flex items-center justify-between gap-2 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#141E19]">
                          {del.displayName} · {pe.roleLabels.zamenik}
                        </p>
                        <p className="text-[11px] text-[#5C6B63]">{pe.securityPinNotSet}</p>
                      </div>
                      <ShieldAlert className="h-4 w-4 text-[#5C6B63]" aria-hidden="true" />
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mandatory Internal Ledger Legal Disclaimer */}
      <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-[11px] leading-relaxed text-[#47554E]">
        {pg.orgBooksDisclaimer}
      </div>
    </section>
  );
};
