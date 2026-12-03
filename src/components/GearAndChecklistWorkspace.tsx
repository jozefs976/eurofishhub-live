import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  CheckSquare,
  Copy,
  Pencil,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseDText, translateRigSystem } from '../i18n/phaseDTranslations';
import { getPhaseFText } from '../i18n/phaseFTranslations';
import { translateGearKind } from '../i18n/translations';
import { ChecklistItem, GearItem, GearKind } from '../types/fishing';

interface GearAndChecklistWorkspaceProps {
  gearItems: GearItem[];
  defaultRiverName: string;
  checklist: ChecklistItem[];
  onSaveGear: (item: Omit<GearItem, 'id'>) => Promise<void>;
  onUpdateGear?: (id: string, patch: Partial<Omit<GearItem, 'id'>>) => Promise<void>;
  onDeleteGear: (id: string) => void;
  onToggleChecklist: (item: ChecklistItem) => Promise<void>;
  onAddChecklistItem: (label: string) => Promise<void>;
  onDeleteChecklistItem: (id: string) => void;
  onResetChecklist: () => Promise<void>;
}

const INVENTORY_KINDS: GearKind[] = [
  'stap',
  'masinica',
  'osnovni_najlon',
  'predvez',
  'udica',
  'sistem',
  'mamac',
  'prihrana',
];

type ChangePartKey = 'leader' | 'hook' | 'rigSystem' | 'mainLine' | 'rod' | 'reel' | 'other';
type ChecklistGroupKey = 'docs' | 'tackle' | 'bait' | 'camp';

function classifyChecklistItem(label: string): ChecklistGroupKey {
  const s = label.toLowerCase();
  if (
    /dozvol|licen|karta|dokument|permit|schein|povolen|engedély|permis|id\b|ličn/.test(s)
  ) {
    return 'docs';
  }
  if (
    /mamac|mamc|primam|prihran|boil|pelet|kukuruz|crv|glist|dip|bait|futter|köder|krmiv|appât|cebo|esche|pastur|pva|kanta|sito|praćk|catapult/.test(
      s
    )
  ) {
    return 'bait';
  }
  if (
    /štap|stap|mašinic|masinic|najlon|strun|predvez|udic|sistem|hranil|plovak|plovc|varalic|olovo|olovc|rod|reel|rig|hook|feeder|spod|spomb|ruten|prút|botok|canne|caña|canna|dlak|kopč|vobler|silikon|dubinomer/.test(
      s
    )
  ) {
    return 'tackle';
  }
  return 'camp';
}

export const GearAndChecklistWorkspace: React.FC<GearAndChecklistWorkspaceProps> = ({
  gearItems,
  defaultRiverName,
  checklist,
  onSaveGear,
  onUpdateGear,
  onDeleteGear,
  onToggleChecklist,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onResetChecklist,
}) => {
  const { t, lang, locale } = useI18n();
  const pd = getPhaseDText(lang);
  const pf = getPhaseFText(lang);

  const [innerTab, setInnerTab] = useState<'setups' | 'inventory' | 'checklist'>('setups');

  // --- TAB 1: ON-WATER SETUPS ---
  const [showSetupForm, setShowSetupForm] = useState(false);
  const [setupDate, setSetupDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [setupRiver, setSetupRiver] = useState(defaultRiverName);
  const [setupName, setSetupName] = useState('');
  const [setupRod, setSetupRod] = useState('');
  const [setupReel, setSetupReel] = useState('');
  const [setupMainLine, setSetupMainLine] = useState('');
  const [setupLeader, setSetupLeader] = useState('');
  const [setupHook, setSetupHook] = useState('');
  const [setupRigSystem, setSetupRigSystem] = useState('');
  const [setupSaving, setSetupSaving] = useState(false);

  // On-water change panel per setup card
  const [activeChangeKitId, setActiveChangeKitId] = useState<string | null>(null);
  const [changePart, setChangePart] = useState<ChangePartKey>('leader');
  const [changeNewValue, setChangeNewValue] = useState('');
  const [changeReason, setChangeReason] = useState('');
  const [changeSaving, setChangeSaving] = useState(false);

  // --- TAB 2: INVENTORY ---
  const [gearFilter, setGearFilter] = useState<'all' | GearKind>('all');
  const [showAddGearForm, setShowAddGearForm] = useState(false);
  const [gearKind, setGearKind] = useState<GearKind>('stap');
  const [gearName, setGearName] = useState('');
  const [gearSpecs, setGearSpecs] = useState('');
  const [gearNotes, setGearNotes] = useState('');
  const [gearSaving, setGearSaving] = useState(false);
  const [editingGearId, setEditingGearId] = useState<string | null>(null);
  const [editGearName, setEditGearName] = useState('');
  const [editGearSpecs, setEditGearSpecs] = useState('');
  const [editGearNotes, setEditGearNotes] = useState('');

  // --- TAB 3: CHECKLIST ---
  const [newCheckLabel, setNewCheckLabel] = useState('');
  const [templateMsg, setTemplateMsg] = useState<string | null>(null);
  const [templateBusy, setTemplateBusy] = useState(false);

  useEffect(() => {
    setSetupRiver(defaultRiverName);
  }, [defaultRiverName]);

  const dailySetups = useMemo(
    () =>
      gearItems
        .filter((g) => g.kind === 'komplet')
        .sort((a, b) => (b.setupDate || '').localeCompare(a.setupDate || '')),
    [gearItems]
  );

  const inventoryAll = useMemo(
    () => gearItems.filter((g) => g.kind !== 'komplet'),
    [gearItems]
  );

  const inventoryByKind = useMemo(() => {
    const map: Record<GearKind, GearItem[]> = {
      stap: [],
      masinica: [],
      osnovni_najlon: [],
      predvez: [],
      udica: [],
      sistem: [],
      mamac: [],
      prihrana: [],
      komplet: [],
    };
    inventoryAll.forEach((item) => {
      if (map[item.kind]) map[item.kind].push(item);
    });
    return map;
  }, [inventoryAll]);

  const filteredInventory = useMemo(() => {
    if (gearFilter === 'all') return inventoryAll;
    return inventoryAll.filter((g) => g.kind === gearFilter);
  }, [inventoryAll, gearFilter]);

  const checkedCount = useMemo(
    () => checklist.filter((i) => i.checked).length,
    [checklist]
  );
  const checklistPct = checklist.length > 0 ? Math.round((checkedCount / checklist.length) * 100) : 0;

  const groupedChecklist = useMemo(() => {
    const groups: Record<ChecklistGroupKey, ChecklistItem[]> = {
      docs: [],
      tackle: [],
      bait: [],
      camp: [],
    };
    checklist.forEach((item) => {
      groups[classifyChecklistItem(item.label)].push(item);
    });
    return groups;
  }, [checklist]);

  const formatGearLabel = (g: GearItem) => (g.specs ? `${g.name} (${g.specs})` : g.name);

  const handleCloneLastSetup = () => {
    const last = dailySetups[0];
    if (!last) return;
    setSetupDate(new Date().toISOString().slice(0, 10));
    setSetupRiver(defaultRiverName || last.river || '');
    setSetupName(last.name);
    setSetupRod(last.rod || '');
    setSetupReel(last.reel || '');
    setSetupMainLine(last.mainLine || '');
    setSetupLeader(last.leader || '');
    setSetupHook(last.hook || '');
    setSetupRigSystem(last.rigSystem || '');
    setShowSetupForm(true);
  };

  const handleSaveSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedName =
      setupName.trim() || `${setupRiver.trim() || defaultRiverName} (${setupDate})`;
    setSetupSaving(true);
    try {
      await onSaveGear({
        kind: 'komplet',
        name: resolvedName.slice(0, 100),
        catchesCount: 0,
        setupDate: setupDate.slice(0, 40),
        river: (setupRiver.trim() || defaultRiverName).slice(0, 80),
        rod: setupRod.trim().slice(0, 100) || undefined,
        reel: setupReel.trim().slice(0, 100) || undefined,
        mainLine: setupMainLine.trim().slice(0, 100) || undefined,
        leader: setupLeader.trim().slice(0, 100) || undefined,
        hook: setupHook.trim().slice(0, 80) || undefined,
        rigSystem: setupRigSystem.trim().slice(0, 80) || undefined,
      });
      setSetupName('');
      setSetupRod('');
      setSetupReel('');
      setSetupMainLine('');
      setSetupLeader('');
      setSetupHook('');
      setSetupRigSystem('');
      setShowSetupForm(false);
    } finally {
      setSetupSaving(false);
    }
  };

  const partLabelMap: Record<ChangePartKey, string> = {
    leader: pd.leaderLabel,
    hook: pd.hookLabel,
    rigSystem: pd.rigLabel,
    mainLine: pd.mainLineLabel,
    rod: pd.rodLabel,
    reel: pd.reelLabel,
    other: 'Ostalo',
  };

  const handleApplyOnWaterChange = async (kit: GearItem) => {
    if (!onUpdateGear || !changeNewValue.trim()) return;
    setChangeSaving(true);
    try {
      const nowTime = new Date().toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
      });
      const val = changeNewValue.trim();
      const prevVal =
        changePart === 'leader'
          ? kit.leader
          : changePart === 'hook'
            ? kit.hook
            : changePart === 'rigSystem'
              ? kit.rigSystem
                ? translateRigSystem(kit.rigSystem, lang)
                : ''
              : changePart === 'mainLine'
                ? kit.mainLine
                : changePart === 'rod'
                  ? kit.rod
                  : changePart === 'reel'
                    ? kit.reel
                    : '';
      const displayNew =
        changePart === 'rigSystem' ? translateRigSystem(val, lang) : val;
      const reasonSuffix = changeReason.trim() ? ` (${changeReason.trim()})` : '';
      const line = `${nowTime} · ${partLabelMap[changePart]}: ${prevVal ? `${prevVal} -> ` : ''}${displayNew}${reasonSuffix}`;
      const combined = kit.changeLog ? `${line}\n${kit.changeLog}` : line;

      const patch: Partial<Omit<GearItem, 'id'>> = {
        changeLog: combined.slice(0, 1200),
      };
      if (changePart === 'leader') patch.leader = val.slice(0, 100);
      if (changePart === 'hook') patch.hook = val.slice(0, 80);
      if (changePart === 'rigSystem') patch.rigSystem = val.slice(0, 80);
      if (changePart === 'mainLine') patch.mainLine = val.slice(0, 100);
      if (changePart === 'rod') patch.rod = val.slice(0, 100);
      if (changePart === 'reel') patch.reel = val.slice(0, 100);

      await onUpdateGear(kit.id, patch);
      setChangeNewValue('');
      setChangeReason('');
      setActiveChangeKitId(null);
    } finally {
      setChangeSaving(false);
    }
  };

  const handleAddInventoryGear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gearName.trim()) return;
    setGearSaving(true);
    try {
      await onSaveGear({
        kind: gearKind,
        name: gearName.trim().slice(0, 100),
        specs: gearSpecs.trim().slice(0, 120) || undefined,
        catchesCount: 0,
        notes: gearNotes.trim().slice(0, 300) || undefined,
      });
      setGearName('');
      setGearSpecs('');
      setGearNotes('');
      setShowAddGearForm(false);
    } finally {
      setGearSaving(false);
    }
  };

  const handleSaveGearEdit = async (id: string) => {
    if (!onUpdateGear || !editGearName.trim()) return;
    setGearSaving(true);
    try {
      await onUpdateGear(id, {
        name: editGearName.trim().slice(0, 100),
        specs: editGearSpecs.trim().slice(0, 120),
        notes: editGearNotes.trim().slice(0, 300),
      });
      setEditingGearId(null);
    } finally {
      setGearSaving(false);
    }
  };

  const handleApplyChecklistTemplate = async (
    tplKey: keyof typeof pf.templates
  ) => {
    const existing = new Set(checklist.map((i) => i.label.trim().toLowerCase()));
    const toAdd = pf.templates[tplKey].items.filter(
      (label) => !existing.has(label.trim().toLowerCase())
    );
    if (toAdd.length === 0) {
      setTemplateMsg(pf.templateAllPresentMsg);
      return;
    }
    setTemplateBusy(true);
    setTemplateMsg(null);
    try {
      for (const itemLabel of toAdd) {
        await onAddChecklistItem(itemLabel);
      }
      setTemplateMsg(`${pf.templateAddedMsg} ${toAdd.length}`);
    } finally {
      setTemplateBusy(false);
    }
  };

  const handleChecklistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckLabel.trim()) return;
    await onAddChecklistItem(newCheckLabel.trim());
    setNewCheckLabel('');
  };

  return (
    <div className="space-y-5">
      {/* Clean 3-tab Sub-navigation inside Oprema & Ček-lista */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDE3DA] bg-white p-3">
        <div className="flex flex-wrap gap-1 rounded-xl bg-[#F7F8F5] p-1">
          {(
            [
              { key: 'setups', label: pf.subTabSetups, icon: Wrench, count: dailySetups.length },
              { key: 'inventory', label: pf.subTabInventory, icon: Briefcase, count: inventoryAll.length },
              {
                key: 'checklist',
                label: pf.subTabChecklist,
                icon: CheckSquare,
                count: `${checkedCount}/${checklist.length}`,
              },
            ] as const
          ).map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => setInnerTab(key)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                innerTab === key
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

        {/* Context-aware primary CTA */}
        <div className="flex flex-wrap gap-2">
          {innerTab === 'setups' && (
            <>
              {dailySetups.length > 0 && (
                <button
                  type="button"
                  onClick={handleCloneLastSetup}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3 text-xs font-bold text-[#134E3A] hover:bg-[#E1E9DF] whitespace-nowrap"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {pf.cloneLastSetupBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSetupForm((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
              >
                {showSetupForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {showSetupForm ? pf.closeFormBtn : pf.newSetupBtn}
              </button>
            </>
          )}
          {innerTab === 'inventory' && (
            <button
              type="button"
              onClick={() => setShowAddGearForm((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
            >
              {showAddGearForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAddGearForm ? pf.closeFormBtn : pf.addGearBtn}
            </button>
          )}
          {innerTab === 'checklist' && (
            <button
              type="button"
              onClick={onResetChecklist}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.license.reset}
            </button>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: ON-WATER SETUPS (Linked to Inventory + Live On-Water Changes)  */}
      {/* ===================================================================== */}
      {innerTab === 'setups' && (
        <div className="space-y-4">
          {showSetupForm && (
            <form
              onSubmit={handleSaveSetup}
              className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="kit-name" className="block text-xs font-semibold text-[#47554E]">
                    {pd.setupNameLabel}
                  </label>
                  <input
                    id="kit-name"
                    type="text"
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    placeholder={pd.setupNamePlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="kit-date" className="block text-xs font-semibold text-[#47554E]">
                    {pd.setupDateLabel}
                  </label>
                  <input
                    id="kit-date"
                    type="date"
                    value={setupDate}
                    onChange={(e) => setSetupDate(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="kit-river" className="block text-xs font-semibold text-[#47554E]">
                    {pd.setupRiverLabel}
                  </label>
                  <input
                    id="kit-river"
                    type="text"
                    value={setupRiver}
                    onChange={(e) => setSetupRiver(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
              </div>

              {/* 6 Connected Tackle Fields (Pick from My Tackle OR type manually) */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    {
                      id: 'rod',
                      label: pd.rodLabel,
                      kind: 'stap' as GearKind,
                      value: setupRod,
                      setter: setSetupRod,
                      ph: 'npr. Feeder 3.6m 90g',
                    },
                    {
                      id: 'reel',
                      label: pd.reelLabel,
                      kind: 'masinica' as GearKind,
                      value: setupReel,
                      setter: setSetupReel,
                      ph: 'npr. Shimano 4000',
                    },
                    {
                      id: 'mainLine',
                      label: pd.mainLineLabel,
                      kind: 'osnovni_najlon' as GearKind,
                      value: setupMainLine,
                      setter: setSetupMainLine,
                      ph: 'npr. Najlon 0.25mm',
                    },
                    {
                      id: 'leader',
                      label: pd.leaderLabel,
                      kind: 'predvez' as GearKind,
                      value: setupLeader,
                      setter: setSetupLeader,
                      ph: 'npr. Fluorokarbon 0.18mm',
                    },
                    {
                      id: 'hook',
                      label: pd.hookLabel,
                      kind: 'udica' as GearKind,
                      value: setupHook,
                      setter: setSetupHook,
                      ph: 'npr. Gamakatsu #10',
                    },
                  ] as const
                ).map((field) => {
                  const invOpts = inventoryByKind[field.kind];
                  return (
                    <div key={field.id} className="space-y-1">
                      <label className="block text-xs font-semibold text-[#47554E]">
                        {field.label}
                      </label>
                      {invOpts.length > 0 && (
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) field.setter(e.target.value);
                          }}
                          className="min-h-[36px] w-full rounded-lg border border-[#134E3A]/25 bg-[#EEF2EC] px-2.5 text-[11px] font-semibold text-[#134E3A]"
                        >
                          <option value="">
                            {pf.pickFromInventoryLabel} ({invOpts.length})...
                          </option>
                          {invOpts.map((g) => (
                            <option key={g.id} value={formatGearLabel(g)}>
                              {formatGearLabel(g)}
                            </option>
                          ))}
                        </select>
                      )}
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        placeholder={field.ph}
                        className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                      />
                    </div>
                  );
                })}

                <div className="space-y-1">
                  <label htmlFor="kit-rig" className="block text-xs font-semibold text-[#47554E]">
                    {pd.rigLabel}
                  </label>
                  <select
                    id="kit-rig"
                    value={setupRigSystem}
                    onChange={(e) => setSetupRigSystem(e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  >
                    <option value="">—</option>
                    {pd.rigOptions.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSetupForm(false)}
                  className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E]"
                >
                  {pf.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={setupSaving}
                  className="min-h-[40px] rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  {setupSaving ? t.catchLog.saving : pd.saveDailySetupBtn}
                </button>
              </div>
            </form>
          )}

          {dailySetups.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
              <Wrench className="mx-auto h-7 w-7 text-[#5C6B63]" aria-hidden="true" />
              <p className="text-sm text-[#47554E] max-w-md mx-auto">{pd.noDailySetupsYet}</p>
              <button
                type="button"
                onClick={() => setShowSetupForm(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {pf.newSetupBtn}
              </button>
            </section>
          ) : (
            <div className="space-y-3">
              {dailySetups.map((kit) => {
                const logLines = kit.changeLog
                  ? kit.changeLog.split('\n').filter(Boolean)
                  : [];
                const isChanging = activeChangeKitId === kit.id;

                return (
                  <article
                    key={kit.id}
                    className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs tabular-nums text-[#5C6B63]">
                          {kit.setupDate || '—'} · {kit.river || defaultRiverName}
                        </p>
                        <h3 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                          {kit.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {onUpdateGear && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveChangeKitId(isChanging ? null : kit.id);
                              setChangePart('leader');
                              setChangeNewValue('');
                              setChangeReason('');
                            }}
                            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                              isChanging
                                ? 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]'
                                : 'bg-[#134E3A] text-white hover:bg-[#0F3F2F]'
                            }`}
                          >
                            {isChanging ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                            {pd.addChangeBtn}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteGear(kit.id)}
                          aria-label={kit.name}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Clean 6-cell spec table (hairline dividers, no nested boxes) */}
                    <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 border-t border-[#EEF2EC] pt-3 text-xs sm:grid-cols-3 lg:grid-cols-6">
                      <div>
                        <span className="block text-[11px] text-[#5C6B63]">{pd.rodLabel}</span>
                        <strong className="text-[#141E19]">{kit.rod || '—'}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[#5C6B63]">{pd.reelLabel}</span>
                        <strong className="text-[#141E19]">{kit.reel || '—'}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[#5C6B63]">{pd.mainLineLabel}</span>
                        <strong className="text-[#141E19]">{kit.mainLine || '—'}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[#5C6B63]">{pd.leaderLabel}</span>
                        <strong className="text-[#141E19]">{kit.leader || '—'}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[#5C6B63]">{pd.hookLabel}</span>
                        <strong className="text-[#141E19]">{kit.hook || '—'}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[#5C6B63]">{pd.rigLabel}</span>
                        <strong className="text-[#141E19]">
                          {kit.rigSystem ? translateRigSystem(kit.rigSystem, lang) : '—'}
                        </strong>
                      </div>
                    </div>

                    {/* Structured On-Water Change (updates active setup field + appends audit trail) */}
                    {isChanging && onUpdateGear && (
                      <div className="border-t border-[#134E3A]/20 bg-[#F7F8F5] -mx-4 -mb-1 px-4 py-3.5 sm:-mx-5 sm:px-5 space-y-3 rounded-b-xl">
                        <p className="text-xs font-bold text-[#134E3A]">{pf.onWaterChangeTitle}</p>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#47554E]">
                              {pf.changePartLabel}
                            </label>
                            <select
                              value={changePart}
                              onChange={(e) => {
                                setChangePart(e.target.value as ChangePartKey);
                                setChangeNewValue('');
                              }}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
                            >
                              <option value="leader">{pd.leaderLabel}</option>
                              <option value="hook">{pd.hookLabel}</option>
                              <option value="rigSystem">{pd.rigLabel}</option>
                              <option value="mainLine">{pd.mainLineLabel}</option>
                              <option value="rod">{pd.rodLabel}</option>
                              <option value="reel">{pd.reelLabel}</option>
                              <option value="other">Ostalo</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#47554E]">
                              {pf.changeNewValueLabel}
                            </label>
                            {changePart === 'rigSystem' ? (
                              <select
                                value={changeNewValue}
                                onChange={(e) => setChangeNewValue(e.target.value)}
                                className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                              >
                                <option value="">—</option>
                                {pd.rigOptions.map((o) => (
                                  <option key={o.id} value={o.id}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={changeNewValue}
                                onChange={(e) => setChangeNewValue(e.target.value)}
                                placeholder={pf.changeNewValuePh}
                                className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                              />
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#47554E]">
                              {pf.changeReasonLabel}
                            </label>
                            <input
                              type="text"
                              value={changeReason}
                              onChange={(e) => setChangeReason(e.target.value)}
                              placeholder={pf.changeReasonPh}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveChangeKitId(null)}
                            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                          >
                            {pf.cancelBtn}
                          </button>
                          <button
                            type="button"
                            disabled={changeSaving || !changeNewValue.trim()}
                            onClick={() => void handleApplyOnWaterChange(kit)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {pf.applyChangeBtn}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Change History */}
                    {logLines.length > 0 && (
                      <div className="border-t border-[#EEF2EC] pt-2.5 space-y-1">
                        <p className="text-[11px] font-bold text-[#134E3A]">
                          {pd.changeHistoryLabel} ({logLines.length})
                        </p>
                        <ul className="space-y-1">
                          {logLines.map((ln, idx) => (
                            <li
                              key={idx}
                              className="font-mono text-[11px] tabular-nums text-[#47554E]"
                            >
                              {ln}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: MY TACKLE INVENTORY (Categorized, Editable, On-demand Add)     */}
      {/* ===================================================================== */}
      {innerTab === 'inventory' && (
        <div className="space-y-4">
          {showAddGearForm && (
            <form
              onSubmit={handleAddInventoryGear}
              className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="inv-kind" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.categoryLabel}
                  </label>
                  <select
                    id="inv-kind"
                    value={gearKind}
                    onChange={(e) => setGearKind(e.target.value as GearKind)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                  >
                    {INVENTORY_KINDS.map((k) => (
                      <option key={k} value={k}>
                        {translateGearKind(k, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="inv-name" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.nameLabel}
                  </label>
                  <input
                    id="inv-name"
                    type="text"
                    required
                    value={gearName}
                    onChange={(e) => setGearName(e.target.value)}
                    placeholder={t.catchLog.namePlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="inv-specs" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.specsLabel}
                  </label>
                  <input
                    id="inv-specs"
                    type="text"
                    value={gearSpecs}
                    onChange={(e) => setGearSpecs(e.target.value)}
                    placeholder={t.catchLog.specsPlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="inv-notes" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.notesLabel}
                  </label>
                  <input
                    id="inv-notes"
                    type="text"
                    value={gearNotes}
                    onChange={(e) => setGearNotes(e.target.value)}
                    placeholder={t.catchLog.notesPlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={gearSaving || !gearName.trim()}
                  className="min-h-[40px] rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap"
                >
                  {gearSaving ? t.catchLog.saving : t.catchLog.saveGearBtn}
                </button>
              </div>
            </form>
          )}

          {/* Category Filter Bar */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setGearFilter('all')}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                gearFilter === 'all'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
              }`}
            >
              {pd.filterAllGear} ({inventoryAll.length})
            </button>
            {INVENTORY_KINDS.map((k) => {
              const cnt = inventoryByKind[k].length;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGearFilter(k)}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    gearFilter === k
                      ? 'border-[#134E3A] bg-[#134E3A] text-white'
                      : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  {translateGearKind(k, lang)} ({cnt})
                </button>
              );
            })}
          </div>

          {filteredInventory.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
              <p className="text-sm text-[#5C6B63]">
                {inventoryAll.length === 0 ? t.catchLog.noGearEmpty : pf.inventoryEmptyForCat}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (gearFilter !== 'all') setGearKind(gearFilter);
                  setShowAddGearForm(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {pf.addGearBtn}
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredInventory.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#134E3A]">
                        {translateGearKind(item.kind, lang)}
                        {item.specs ? ` · ${item.specs}` : ''}
                      </p>
                      <h3 className="text-sm font-bold text-[#141E19]">{item.name}</h3>
                      {item.notes && <p className="mt-0.5 text-xs text-[#5C6B63]">{item.notes}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {onUpdateGear && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGearId(item.id);
                            setEditGearName(item.name);
                            setEditGearSpecs(item.specs || '');
                            setEditGearNotes(item.notes || '');
                          }}
                          aria-label={pf.editGearBtn}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#134E3A]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteGear(item.id)}
                        aria-label={item.name}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {editingGearId === item.id && onUpdateGear && (
                    <div className="border-t border-[#EEF2EC] pt-2.5 space-y-2">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={editGearName}
                          onChange={(e) => setEditGearName(e.target.value)}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editGearSpecs}
                          onChange={(e) => setEditGearSpecs(e.target.value)}
                          placeholder={t.catchLog.specsPlaceholder}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={editGearNotes}
                        onChange={(e) => setEditGearNotes(e.target.value)}
                        placeholder={t.catchLog.notesPlaceholder}
                        className="min-h-[36px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={gearSaving || !editGearName.trim()}
                          onClick={() => void handleSaveGearEdit(item.id)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {pf.saveGearEditBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGearId(null)}
                          className="min-h-[34px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                        >
                          {pf.cancelBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: GROUPED PRE-TRIP CHECKLIST WITH 1-CLICK TECHNIQUE TEMPLATES    */}
      {/* ===================================================================== */}
      {innerTab === 'checklist' && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-5">
          {/* Progress Bar & Technique Templates */}
          <div className="space-y-3 border-b border-[#EEF2EC] pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#141E19]">
                  {t.license.checklistTitle}
                </h2>
                <p className="text-xs text-[#5C6B63]">{t.license.checklistSubtitle}</p>
              </div>
              <p className="font-mono text-sm font-bold tabular-nums text-[#134E3A]">
                {checkedCount}/{checklist.length} {pf.packedProgressLabel} · {checklistPct}%
              </p>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2EC]">
              <div
                style={{ width: `${checklistPct}%` }}
                className="h-full rounded-full bg-[#134E3A] transition-all duration-200"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-[#47554E]">{pf.templatesLabel}</span>
              {(['feeder', 'carp', 'spinning', 'float'] as const).map((tplKey) => (
                <button
                  key={tplKey}
                  type="button"
                  disabled={templateBusy}
                  onClick={() => void handleApplyChecklistTemplate(tplKey)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A]/30 bg-[#EEF2EC] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF] disabled:opacity-50 whitespace-nowrap"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  {pf.templates[tplKey].label}
                </button>
              ))}
            </div>

            {templateMsg && (
              <p className="text-xs font-semibold text-[#134E3A]">{templateMsg}</p>
            )}
          </div>

          {/* 4 Categorized Packing Groups */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {(['docs', 'tackle', 'bait', 'camp'] as ChecklistGroupKey[]).map((grp) => {
              const items = groupedChecklist[grp];
              if (items.length === 0) return null;
              const grpDone = items.filter((i) => i.checked).length;
              return (
                <div key={grp} className="space-y-2">
                  <div className="flex items-center justify-between border-b border-[#EEF2EC] pb-1.5">
                    <h3 className="text-xs font-bold text-[#134E3A]">
                      {pf.checklistGroups[grp]}
                    </h3>
                    <span className="font-mono text-[11px] tabular-nums text-[#5C6B63]">
                      {grpDone}/{items.length}
                    </span>
                  </div>

                  <div className="divide-y divide-[#EEF2EC]">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 py-2">
                        <button
                          type="button"
                          onClick={() => void onToggleChecklist(item)}
                          className="flex min-h-[36px] flex-1 items-center gap-2.5 text-left"
                        >
                          {item.checked ? (
                            <CheckSquare className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
                          ) : (
                            <Square className="h-4 w-4 shrink-0 text-[#5C6B63]" aria-hidden="true" />
                          )}
                          <span
                            className={`text-xs ${
                              item.checked ? 'line-through text-[#5C6B63]' : 'font-medium text-[#141E19]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteChecklistItem(item.id)}
                          aria-label={item.label}
                          className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Custom Item */}
          <form onSubmit={handleChecklistSubmit} className="flex gap-2 border-t border-[#EEF2EC] pt-4">
            <input
              type="text"
              value={newCheckLabel}
              onChange={(e) => setNewCheckLabel(e.target.value)}
              placeholder={t.license.addCheckPlaceholder}
              className="min-h-[42px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.license.add}
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
