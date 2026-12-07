import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  Fish,
  Pencil,
  Plus,
  Tent,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseDText, translateRigSystem } from '../i18n/phaseDTranslations';
import { getPhaseFText } from '../i18n/phaseFTranslations';
import { translateGearKind } from '../i18n/translations';
import {
  ChecklistItem,
  DefaultGearWaterCategory,
  GearItem,
  GearKind,
  GearWaterCategory,
} from '../types/fishing';

interface GearAndChecklistWorkspaceProps {
  gearItems: GearItem[];
  defaultRiverName: string;
  checklist?: ChecklistItem[];
  onSaveGear: (item: Omit<GearItem, 'id'>) => Promise<void>;
  onUpdateGear?: (id: string, patch: Partial<Omit<GearItem, 'id'>>) => Promise<void>;
  onDeleteGear: (id: string) => void | Promise<void>;
  onToggleChecklist?: (item: ChecklistItem) => Promise<void>;
  onAddChecklistItem?: (label: string) => Promise<void>;
  onDeleteChecklistItem?: (id: string) => void;
  onResetChecklist?: () => Promise<void>;
}

// Section 2: Companion / bankside gear ONLY (no rods/reels, no baits/groundbait)
export const COMPANION_GEAR_KINDS: GearKind[] = [
  'sator_kamp',
  'rodpod_indikatori',
  'meredov_dusek',
  'stolica_krevet',
  'rasveta_elektronika',
  'camac_prateca',
  'ostala_oprema',
];

// Section 3: Dedicated Baits & Groundbait ONLY
export const BAIT_GEAR_KINDS: GearKind[] = ['mamac', 'prihrana'];

// Legacy individual tackle items (rods/reels/lines/hooks created before Kompleti za vodu split)
const LEGACY_TACKLE_KINDS: GearKind[] = [
  'stap',
  'masinica',
  'osnovni_najlon',
  'predvez',
  'udica',
  'sistem',
];

const WATER_CATEGORY_OPTIONS: Array<{ value: DefaultGearWaterCategory; sr: string; en: string }> = [
  { value: 'komercijalna', sr: 'Komercijalna voda', en: 'Commercial water' },
  { value: 'takmicenje', sr: 'Takmičenje (Takmičarski komplet)', en: 'Competition setup' },
  { value: 'reka', sr: 'Reka / tekuća voda', en: 'River' },
  { value: 'jezero', sr: 'Jezero / stajaća voda', en: 'Lake / Stillwater' },
  { value: 'nocno', sr: 'Noćno pecanje', en: 'Night fishing' },
  { value: 'ostalo', sr: 'Ostalo (upiši ručno)', en: 'Other (custom)' },
];

const BAIT_WATER_TAG_OPTIONS: Array<{ value: DefaultGearWaterCategory; sr: string; en: string }> = [
  { value: 'sve_vode', sr: 'Za sve vode', en: 'All waters' },
  { value: 'komercijalna', sr: 'Komercijalna voda', en: 'Commercial water' },
  { value: 'takmicenje', sr: 'Takmičenje', en: 'Competition' },
  { value: 'reka', sr: 'Reka / tekuća voda', en: 'River' },
  { value: 'jezero', sr: 'Jezero / stajaća voda', en: 'Lake / Stillwater' },
  { value: 'nocno', sr: 'Noćno pecanje', en: 'Night fishing' },
  { value: 'ostalo', sr: 'Ostalo (upiši ručno)', en: 'Other (custom)' },
];

const STANDARD_WATER_CAT_SET = new Set<string>([
  'sve_vode',
  'komercijalna',
  'takmicenje',
  'reka',
  'jezero',
  'nocno',
  'ostalo',
]);

interface QuickCompanionPreset {
  id: string;
  kind: GearKind;
  customCategory?: string;
  nameSr: string;
  nameEn: string;
  specs?: string;
}

interface QuickBaitPreset {
  id: string;
  kind: 'mamac' | 'prihrana';
  customCategory?: string;
  nameSr: string;
  nameEn: string;
}

interface CompanionCategoryOption {
  id: string;
  kind: GearKind;
  customLabel?: string;
}

interface BaitCategoryOption {
  id: string;
  baseKind: 'mamac' | 'prihrana';
  customLabel?: string;
}

const STORAGE_QUICK_COMPANION_KEY = 'efh_quick_companion_presets_v1';
const STORAGE_QUICK_BAIT_KEY = 'efh_quick_bait_presets_v1';
const STORAGE_COMPANION_CATEGORIES_KEY = 'efh_companion_categories_v1';
const STORAGE_BAIT_CATEGORIES_KEY = 'efh_bait_categories_v1';

const DEFAULT_COMPANION_CATEGORIES: CompanionCategoryOption[] = COMPANION_GEAR_KINDS.map((k) => ({
  id: k,
  kind: k,
}));

const DEFAULT_BAIT_CATEGORIES: BaitCategoryOption[] = [
  { id: 'mamac', baseKind: 'mamac' },
  { id: 'prihrana', baseKind: 'prihrana' },
];

const DEFAULT_QUICK_COMPANION_PRESETS: QuickCompanionPreset[] = [
  { id: 'c1', kind: 'sator_kamp', nameSr: 'Šator / bivi', nameEn: 'Tent / Bivvy' },
  { id: 'c2', kind: 'rodpod_indikatori', nameSr: 'Rod-pod + indikatori trzaja', nameEn: 'Rod-pod + bite alarms' },
  { id: 'c3', kind: 'meredov_dusek', nameSr: 'Meredov', nameEn: 'Landing net' },
  { id: 'c4', kind: 'meredov_dusek', nameSr: 'Dušek / kadica za ribu + antiseptik', nameEn: 'Unhooking mat / cradle + carp care' },
  { id: 'c5', kind: 'meredov_dusek', nameSr: 'Čuvarka / merne vreće', nameEn: 'Keepnet / weigh slings' },
  { id: 'c6', kind: 'stolica_krevet', nameSr: 'Ribolovačka stolica / krevet', nameEn: 'Fishing chair / bedchair' },
  { id: 'c7', kind: 'rasveta_elektronika', nameSr: 'Čeona lampa + powerbank', nameEn: 'Headlamp + powerbank' },
  { id: 'c8', kind: 'camac_prateca', nameSr: 'Kante za prihranu + sito + Spomb/kobra', nameEn: 'Buckets + riddle + Spomb/stick' },
];

const DEFAULT_QUICK_BAIT_PRESETS: QuickBaitPreset[] = [
  { id: 'b1', kind: 'mamac', nameSr: 'Boile (tonuće)', nameEn: 'Bottom boilies' },
  { id: 'b2', kind: 'mamac', nameSr: 'Pop-up / Waftersi', nameEn: 'Pop-ups / Wafters' },
  { id: 'b3', kind: 'mamac', nameSr: 'Kuvani kukuruz / šećerac', nameEn: 'Cooked corn / sweetcorn' },
  { id: 'b4', kind: 'mamac', nameSr: 'Živi mamci (crvići / gliste)', nameEn: 'Live bait (maggots / worms)' },
  { id: 'b5', kind: 'prihrana', nameSr: 'Peleti', nameEn: 'Pellets' },
  { id: 'b6', kind: 'prihrana', nameSr: 'Primama / Method mix', nameEn: 'Groundbait / Method mix' },
  { id: 'b7', kind: 'prihrana', nameSr: 'Partikl / tigrov orah', nameEn: 'Particles / tiger nuts' },
  { id: 'b8', kind: 'mamac', nameSr: 'Dipovi / boosteri', nameEn: 'Dips / boosters' },
  { id: 'b9', kind: 'prihrana', nameSr: 'PVA mrežice / kese', nameEn: 'PVA mesh / bags' },
  { id: 'b10', kind: 'mamac', nameSr: 'Varalice (silikonci / vobleri)', nameEn: 'Lures (soft plastics / crankbaits)' },
];

function loadSavedPresets<T>(storageKey: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as T[];
  } catch {
    // ignore storage errors
  }
  return fallback;
}

type ChangePartKey = 'leader' | 'hook' | 'rigSystem' | 'mainLine' | 'rod' | 'reel' | 'other';
type BaitTypeChoice = 'mamac' | 'prihrana' | 'ostalo';

function normalizeKey(s: string): string {
  return s.trim().toLowerCase();
}

export function getWaterCategoryLabel(cat: GearWaterCategory | undefined, isSr: boolean): string {
  if (!cat) return isSr ? 'Komplet za vodu' : 'Water setup';
  if (cat === 'sve_vode') return isSr ? 'Za sve vode' : 'All waters';
  const found = WATER_CATEGORY_OPTIONS.find((o) => o.value === cat);
  if (found) {
    if (found.value === 'ostalo') return isSr ? 'Ostalo' : 'Other';
    return isSr ? found.sr : found.en;
  }
  // Custom user-entered water category via "Ostalo"
  return cat;
}

export const GearAndChecklistWorkspace: React.FC<GearAndChecklistWorkspaceProps> = ({
  gearItems,
  defaultRiverName,
  onSaveGear,
  onUpdateGear,
  onDeleteGear,
}) => {
  const { t, lang, locale } = useI18n();
  const pd = getPhaseDText(lang);
  const pf = getPhaseFText(lang);
  const isSr = lang === 'sr';

  const [innerTab, setInnerTab] = useState<'setups' | 'inventory' | 'baits'>('setups');

  // --- TAB 1: KOMPLETI ZA VODU (štapovi, mašinice, najlon, predvez, udice, sistem — BEZ mamaca) ---
  const [setupCatFilter, setSetupCatFilter] = useState<'all' | string>('all');
  const [showSetupForm, setShowSetupForm] = useState(false);
  const [setupWaterCategory, setSetupWaterCategory] = useState<DefaultGearWaterCategory>('komercijalna');
  const [setupCustomWaterCategory, setSetupCustomWaterCategory] = useState('');
  const [setupDate, setSetupDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [setupRiver, setSetupRiver] = useState(defaultRiverName);
  const [setupName, setSetupName] = useState('');
  const [setupRod, setSetupRod] = useState('');
  const [setupReel, setSetupReel] = useState('');
  const [setupMainLine, setSetupMainLine] = useState('');
  const [setupLeader, setSetupLeader] = useState('');
  const [setupHook, setSetupHook] = useState('');
  const [setupRigSystem, setSetupRigSystem] = useState('');
  const [setupCustomRigSystem, setSetupCustomRigSystem] = useState('');
  const [setupNotes, setSetupNotes] = useState('');
  const [setupSaving, setSetupSaving] = useState(false);

  // On-water change panel per setup card
  const [activeChangeKitId, setActiveChangeKitId] = useState<string | null>(null);
  const [changePart, setChangePart] = useState<ChangePartKey>('leader');
  const [changeCustomPartName, setChangeCustomPartName] = useState('');
  const [changeNewValue, setChangeNewValue] = useState('');
  const [changeCustomRigValue, setChangeCustomRigValue] = useState('');
  const [changeReason, setChangeReason] = useState('');
  const [changeSaving, setChangeSaving] = useState(false);

  // --- TAB 2: MOJA OPREMA (šator, rod-pod, meredov, kadica, čuvarka, stolica, lampa — BEZ štapova i mamaca) ---
  const [companionCategories, setCompanionCategories] = useState<CompanionCategoryOption[]>(() =>
    loadSavedPresets(STORAGE_COMPANION_CATEGORIES_KEY, DEFAULT_COMPANION_CATEGORIES)
  );
  const [newCompanionCategoryInput, setNewCompanionCategoryInput] = useState('');
  const [gearFilter, setGearFilter] = useState<'all' | string>('all');
  const [showAddGearForm, setShowAddGearForm] = useState(false);
  const [gearCatId, setGearCatId] = useState<string>(
    () => loadSavedPresets(STORAGE_COMPANION_CATEGORIES_KEY, DEFAULT_COMPANION_CATEGORIES)[0]?.id || '__ostalo__'
  );
  const [gearCustomKindLabel, setGearCustomKindLabel] = useState('');
  const [gearName, setGearName] = useState('');
  const [gearSpecs, setGearSpecs] = useState('');
  const [gearNotes, setGearNotes] = useState('');
  const [gearSaving, setGearSaving] = useState(false);
  const [togglingPresetKey, setTogglingPresetKey] = useState<string | null>(null);
  const [editingGearId, setEditingGearId] = useState<string | null>(null);
  const [editGearName, setEditGearName] = useState('');
  const [editGearSpecs, setEditGearSpecs] = useState('');
  const [editGearNotes, setEditGearNotes] = useState('');
  const [editGearCustomKind, setEditGearCustomKind] = useState('');

  // --- TAB 3: MAMCI I PRIHRANA (zasebna 3. celina — 1-klik toggle + ručni unos + prilagodljive kategorije) ---
  const [baitCategories, setBaitCategories] = useState<BaitCategoryOption[]>(() =>
    loadSavedPresets(STORAGE_BAIT_CATEGORIES_KEY, DEFAULT_BAIT_CATEGORIES)
  );
  const [newBaitCategoryInput, setNewBaitCategoryInput] = useState('');
  const [baitKindFilter, setBaitKindFilter] = useState<'all' | string>('all');
  const [baitWaterFilter, setBaitWaterFilter] = useState<'all' | string>('all');
  const [showAddBaitForm, setShowAddBaitForm] = useState(false);
  const [baitCatId, setBaitCatId] = useState<string>(
    () => loadSavedPresets(STORAGE_BAIT_CATEGORIES_KEY, DEFAULT_BAIT_CATEGORIES)[0]?.id || 'ostalo'
  );
  const [baitCustomTypeLabel, setBaitCustomTypeLabel] = useState('');
  const [baitName, setBaitName] = useState('');
  const [baitWaterTag, setBaitWaterTag] = useState<DefaultGearWaterCategory>('sve_vode');
  const [baitCustomWaterTag, setBaitCustomWaterTag] = useState('');
  const [baitSpecs, setBaitSpecs] = useState('');
  const [baitNotes, setBaitNotes] = useState('');
  const [baitSaving, setBaitSaving] = useState(false);
  const [editingBaitId, setEditingBaitId] = useState<string | null>(null);
  const [editBaitName, setEditBaitName] = useState('');
  const [editBaitSpecs, setEditBaitSpecs] = useState('');
  const [editBaitNotes, setEditBaitNotes] = useState('');
  const [editBaitWaterTag, setEditBaitWaterTag] = useState<DefaultGearWaterCategory>('sve_vode');
  const [editBaitCustomWaterTag, setEditBaitCustomWaterTag] = useState('');
  const [editBaitCustomType, setEditBaitCustomType] = useState('');

  // Customizable persistent quick-toggle palettes (both Moja oprema & Mamci i prihrana)
  const [companionPresets, setCompanionPresets] = useState<QuickCompanionPreset[]>(() =>
    loadSavedPresets(STORAGE_QUICK_COMPANION_KEY, DEFAULT_QUICK_COMPANION_PRESETS)
  );
  const [newCompanionPresetLabel, setNewCompanionPresetLabel] = useState('');
  const [newCompanionPresetCatId, setNewCompanionPresetCatId] = useState<string>(
    () => loadSavedPresets(STORAGE_COMPANION_CATEGORIES_KEY, DEFAULT_COMPANION_CATEGORIES)[0]?.id || 'ostala_oprema'
  );

  const [baitPresets, setBaitPresets] = useState<QuickBaitPreset[]>(() =>
    loadSavedPresets(STORAGE_QUICK_BAIT_KEY, DEFAULT_QUICK_BAIT_PRESETS)
  );
  const [newBaitPresetLabel, setNewBaitPresetLabel] = useState('');
  const [newBaitPresetCatId, setNewBaitPresetCatId] = useState<string>(
    () => loadSavedPresets(STORAGE_BAIT_CATEGORIES_KEY, DEFAULT_BAIT_CATEGORIES)[0]?.id || 'mamac'
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUICK_COMPANION_KEY, JSON.stringify(companionPresets));
    } catch {
      // ignore storage errors
    }
  }, [companionPresets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUICK_BAIT_KEY, JSON.stringify(baitPresets));
    } catch {
      // ignore storage errors
    }
  }, [baitPresets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPANION_CATEGORIES_KEY, JSON.stringify(companionCategories));
    } catch {
      // ignore storage errors
    }
  }, [companionCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BAIT_CATEGORIES_KEY, JSON.stringify(baitCategories));
    } catch {
      // ignore storage errors
    }
  }, [baitCategories]);

  // Keep selected companion category valid if user deletes it
  useEffect(() => {
    if (gearFilter !== 'all' && !companionCategories.some((c) => c.id === gearFilter)) {
      setGearFilter('all');
    }
    if (gearCatId !== '__ostalo__' && !companionCategories.some((c) => c.id === gearCatId)) {
      setGearCatId(companionCategories[0]?.id || '__ostalo__');
    }
    if (
      newCompanionPresetCatId !== 'ostala_oprema' &&
      !companionCategories.some((c) => c.id === newCompanionPresetCatId)
    ) {
      setNewCompanionPresetCatId(companionCategories[0]?.id || 'ostala_oprema');
    }
  }, [companionCategories, gearFilter, gearCatId, newCompanionPresetCatId]);

  // Keep selected bait category valid if user deletes it
  useEffect(() => {
    if (baitKindFilter !== 'all' && !baitCategories.some((c) => c.id === baitKindFilter)) {
      setBaitKindFilter('all');
    }
    if (baitCatId !== 'ostalo' && !baitCategories.some((c) => c.id === baitCatId)) {
      setBaitCatId(baitCategories[0]?.id || 'ostalo');
    }
    if (
      newBaitPresetCatId !== 'mamac' &&
      !baitCategories.some((c) => c.id === newBaitPresetCatId)
    ) {
      setNewBaitPresetCatId(baitCategories[0]?.id || 'mamac');
    }
  }, [baitCategories, baitKindFilter, baitCatId, newBaitPresetCatId]);

  useEffect(() => {
    setSetupRiver(defaultRiverName);
  }, [defaultRiverName]);

  // --- Derived Lists ---
  const dailySetups = useMemo(
    () =>
      gearItems
        .filter((g) => g.kind === 'komplet')
        .sort((a, b) => (b.setupDate || '').localeCompare(a.setupDate || '')),
    [gearItems]
  );

  const setupCustomCategories = useMemo(() => {
    const custom: string[] = [];
    const seen = new Set<string>();
    dailySetups.forEach((k) => {
      const cat = (k.waterCategory || '').trim();
      if (cat && !STANDARD_WATER_CAT_SET.has(cat) && !seen.has(cat)) {
        seen.add(cat);
        custom.push(cat);
      }
    });
    return custom;
  }, [dailySetups]);

  const filteredSetups = useMemo(() => {
    if (setupCatFilter === 'all') return dailySetups;
    return dailySetups.filter((k) => (k.waterCategory || 'ostalo') === setupCatFilter);
  }, [dailySetups, setupCatFilter]);

  const companionGear = useMemo(
    () => gearItems.filter((g) => COMPANION_GEAR_KINDS.includes(g.kind)),
    [gearItems]
  );

  const baitGear = useMemo(
    () => gearItems.filter((g) => BAIT_GEAR_KINDS.includes(g.kind)),
    [gearItems]
  );

  const legacyTackleGear = useMemo(
    () => gearItems.filter((g) => LEGACY_TACKLE_KINDS.includes(g.kind)),
    [gearItems]
  );

  const getCompanionCategoryLabel = (cat: CompanionCategoryOption): string =>
    cat.customLabel ? cat.customLabel : translateGearKind(cat.kind, lang);

  const matchesCompanionCategory = (item: GearItem, cat: CompanionCategoryOption): boolean => {
    if (cat.customLabel) {
      return (
        item.kind === 'ostala_oprema' &&
        normalizeKey(item.waterCategory || '') === normalizeKey(cat.customLabel)
      );
    }
    if (cat.kind === 'ostala_oprema') {
      return item.kind === 'ostala_oprema' && !(item.waterCategory || '').trim();
    }
    return item.kind === cat.kind;
  };

  const getBaitCategoryLabel = (cat: BaitCategoryOption): string => {
    if (cat.customLabel) return cat.customLabel;
    return cat.baseKind === 'prihrana'
      ? isSr
        ? 'Prihrana'
        : 'Groundbait'
      : isSr
        ? 'Mamci'
        : 'Baits';
  };

  const matchesBaitCategory = (item: GearItem, cat: BaitCategoryOption): boolean => {
    if (cat.customLabel) {
      return normalizeKey(item.rigSystem || '') === normalizeKey(cat.customLabel);
    }
    return item.kind === cat.baseKind && !(item.rigSystem || '').trim();
  };

  const companionCountByCatId = useMemo(() => {
    const map: Record<string, number> = {};
    companionCategories.forEach((cat) => {
      map[cat.id] = companionGear.filter((item) => matchesCompanionCategory(item, cat)).length;
    });
    return map;
  }, [companionGear, companionCategories]);

  const filteredCompanionGear = useMemo(() => {
    if (gearFilter === 'all') return companionGear;
    const activeCat = companionCategories.find((c) => c.id === gearFilter);
    if (!activeCat) return companionGear;
    return companionGear.filter((item) => matchesCompanionCategory(item, activeCat));
  }, [companionGear, gearFilter, companionCategories]);

  const baitWaterTagsPresent = useMemo(() => {
    const tags: string[] = [];
    const seen = new Set<string>();
    baitGear.forEach((b) => {
      const cat = (b.waterCategory || 'sve_vode').trim();
      if (cat && cat !== 'sve_vode' && !seen.has(cat)) {
        seen.add(cat);
        tags.push(cat);
      }
    });
    return tags;
  }, [baitGear]);

  const filteredBaitGear = useMemo(() => {
    const activeBaitCat =
      baitKindFilter === 'all' ? null : baitCategories.find((c) => c.id === baitKindFilter) || null;
    return baitGear.filter((b) => {
      if (activeBaitCat && !matchesBaitCategory(b, activeBaitCat)) return false;
      if (baitWaterFilter !== 'all') {
        const tag = (b.waterCategory || 'sve_vode').trim();
        if (tag !== baitWaterFilter) return false;
      }
      return true;
    });
  }, [baitGear, baitKindFilter, baitCategories, baitWaterFilter]);

  // --- Handlers: Tab 1 (Kompleti za vodu) ---
  const handleCloneLastSetup = () => {
    const last = dailySetups[0];
    if (!last) return;
    const lastCat = (last.waterCategory || 'komercijalna').trim();
    if (STANDARD_WATER_CAT_SET.has(lastCat) && lastCat !== 'sve_vode') {
      setSetupWaterCategory(lastCat as DefaultGearWaterCategory);
      setSetupCustomWaterCategory('');
    } else {
      setSetupWaterCategory('ostalo');
      setSetupCustomWaterCategory(lastCat);
    }
    setSetupDate(new Date().toISOString().slice(0, 10));
    setSetupRiver(defaultRiverName || last.river || '');
    setSetupName(last.name);
    setSetupRod(last.rod || '');
    setSetupReel(last.reel || '');
    setSetupMainLine(last.mainLine || '');
    setSetupLeader(last.leader || '');
    setSetupHook(last.hook || '');
    const rigIds = new Set(pd.rigOptions.map((o) => o.id));
    if (last.rigSystem && !rigIds.has(last.rigSystem)) {
      setSetupRigSystem('Ostalo');
      setSetupCustomRigSystem(last.rigSystem);
    } else {
      setSetupRigSystem(last.rigSystem || '');
      setSetupCustomRigSystem('');
    }
    setSetupNotes(last.notes || '');
    setShowSetupForm(true);
  };

  const handleSaveSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedWaterCategory =
      setupWaterCategory === 'ostalo' && setupCustomWaterCategory.trim()
        ? setupCustomWaterCategory.trim().slice(0, 40)
        : setupWaterCategory;
    const catLabel = getWaterCategoryLabel(resolvedWaterCategory, isSr);
    const resolvedName =
      setupName.trim() || `${catLabel} · ${setupRiver.trim() || defaultRiverName}`;
    const resolvedRig =
      setupRigSystem === 'Ostalo'
        ? (setupCustomRigSystem.trim() || (isSr ? 'Ostalo' : 'Other')).slice(0, 80)
        : setupRigSystem.trim().slice(0, 80);

    setSetupSaving(true);
    try {
      await onSaveGear({
        kind: 'komplet',
        name: resolvedName.slice(0, 100),
        waterCategory: resolvedWaterCategory,
        catchesCount: 0,
        setupDate: setupDate.slice(0, 40),
        river: (setupRiver.trim() || defaultRiverName).slice(0, 80),
        rod: setupRod.trim().slice(0, 100) || undefined,
        reel: setupReel.trim().slice(0, 100) || undefined,
        mainLine: setupMainLine.trim().slice(0, 100) || undefined,
        leader: setupLeader.trim().slice(0, 100) || undefined,
        hook: setupHook.trim().slice(0, 80) || undefined,
        rigSystem: resolvedRig || undefined,
        notes: setupNotes.trim().slice(0, 300) || undefined,
      });
      setSetupName('');
      setSetupCustomWaterCategory('');
      setSetupRod('');
      setSetupReel('');
      setSetupMainLine('');
      setSetupLeader('');
      setSetupHook('');
      setSetupRigSystem('');
      setSetupCustomRigSystem('');
      setSetupNotes('');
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
    other: isSr ? 'Ostalo' : 'Other',
  };

  const handleApplyOnWaterChange = async (kit: GearItem) => {
    const effectiveNewVal =
      changePart === 'rigSystem' && changeNewValue === 'Ostalo'
        ? changeCustomRigValue.trim()
        : changeNewValue.trim();
    if (!onUpdateGear || !effectiveNewVal) return;

    setChangeSaving(true);
    try {
      const nowTime = new Date().toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
      });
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
        changePart === 'rigSystem' && changeNewValue !== 'Ostalo'
          ? translateRigSystem(effectiveNewVal, lang)
          : effectiveNewVal;
      const partLabel =
        changePart === 'other' && changeCustomPartName.trim()
          ? changeCustomPartName.trim().slice(0, 40)
          : partLabelMap[changePart];
      const reasonSuffix = changeReason.trim() ? ` (${changeReason.trim()})` : '';
      const line = `${nowTime} · ${partLabel}: ${prevVal ? `${prevVal} -> ` : ''}${displayNew}${reasonSuffix}`;
      const combined = kit.changeLog ? `${line}\n${kit.changeLog}` : line;

      const patch: Partial<Omit<GearItem, 'id'>> = {
        changeLog: combined.slice(0, 1200),
      };
      if (changePart === 'leader') patch.leader = effectiveNewVal.slice(0, 100);
      if (changePart === 'hook') patch.hook = effectiveNewVal.slice(0, 80);
      if (changePart === 'rigSystem') patch.rigSystem = effectiveNewVal.slice(0, 80);
      if (changePart === 'mainLine') patch.mainLine = effectiveNewVal.slice(0, 100);
      if (changePart === 'rod') patch.rod = effectiveNewVal.slice(0, 100);
      if (changePart === 'reel') patch.reel = effectiveNewVal.slice(0, 100);

      await onUpdateGear(kit.id, patch);
      setChangeNewValue('');
      setChangeCustomRigValue('');
      setChangeCustomPartName('');
      setChangeReason('');
      setActiveChangeKitId(null);
    } finally {
      setChangeSaving(false);
    }
  };

  // --- Handlers: Tab 2 (Moja oprema — 1-click toggle + customizable categories + manual) ---
  const handleAddCompanionCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCompanionCategoryInput.trim().slice(0, 40);
    if (!clean) return;
    const norm = normalizeKey(clean);
    const existing = companionCategories.find(
      (c) => normalizeKey(getCompanionCategoryLabel(c)) === norm
    );
    if (existing) {
      setGearFilter(existing.id);
      setNewCompanionCategoryInput('');
      return;
    }
    const nextCat: CompanionCategoryOption = {
      id: `custom:${Date.now().toString(36)}`,
      kind: 'ostala_oprema',
      customLabel: clean,
    };
    setCompanionCategories((prev) => [...prev, nextCat]);
    setGearCatId(nextCat.id);
    setNewCompanionCategoryInput('');
  };

  const handleRemoveCompanionCategory = (catId: string) => {
    setCompanionCategories((prev) => prev.filter((c) => c.id !== catId));
  };

  const handleAddCompanionGear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gearName.trim()) return;
    const chosenCat = companionCategories.find((c) => c.id === gearCatId);
    const resolvedKind: GearKind = chosenCat ? chosenCat.kind : 'ostala_oprema';
    const resolvedWaterCategory = chosenCat?.customLabel
      ? chosenCat.customLabel.slice(0, 40)
      : (gearCatId === '__ostalo__' || resolvedKind === 'ostala_oprema') &&
          gearCustomKindLabel.trim()
        ? gearCustomKindLabel.trim().slice(0, 40)
        : undefined;

    setGearSaving(true);
    try {
      await onSaveGear({
        kind: resolvedKind,
        name: gearName.trim().slice(0, 100),
        specs: gearSpecs.trim().slice(0, 120) || undefined,
        waterCategory: resolvedWaterCategory,
        catchesCount: 0,
        notes: gearNotes.trim().slice(0, 300) || undefined,
      });
      setGearName('');
      setGearSpecs('');
      setGearNotes('');
      setGearCustomKindLabel('');
      setShowAddGearForm(false);
    } finally {
      setGearSaving(false);
    }
  };

  const handleToggleQuickCompanion = async (preset: QuickCompanionPreset) => {
    const label = isSr ? preset.nameSr : preset.nameEn;
    const toggleKey = `comp:${preset.id}`;
    if (togglingPresetKey === toggleKey) return;
    setTogglingPresetKey(toggleKey);
    try {
      const existing = companionGear.find(
        (g) =>
          normalizeKey(g.name) === normalizeKey(preset.nameSr) ||
          normalizeKey(g.name) === normalizeKey(preset.nameEn)
      );
      if (existing) {
        await onDeleteGear(existing.id);
      } else {
        await onSaveGear({
          kind: preset.kind,
          name: label.slice(0, 100),
          specs: preset.specs,
          waterCategory: preset.customCategory ? preset.customCategory.slice(0, 40) : undefined,
          catchesCount: 0,
        });
      }
    } finally {
      setTogglingPresetKey(null);
    }
  };

  const handleAddCustomCompanionPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCompanionPresetLabel.trim().slice(0, 80);
    if (!clean) return;
    const chosenCat = companionCategories.find((c) => c.id === newCompanionPresetCatId);
    const existsInPalette = companionPresets.some(
      (p) => normalizeKey(p.nameSr) === normalizeKey(clean) || normalizeKey(p.nameEn) === normalizeKey(clean)
    );
    if (!existsInPalette) {
      setCompanionPresets((prev) => [
        ...prev,
        {
          id: `custom-c-${Date.now().toString(36)}`,
          kind: chosenCat ? chosenCat.kind : 'ostala_oprema',
          customCategory: chosenCat?.customLabel,
          nameSr: clean,
          nameEn: clean,
        },
      ]);
    }
    setNewCompanionPresetLabel('');
  };

  const handleRemoveCompanionPreset = (presetId: string) => {
    setCompanionPresets((prev) => prev.filter((p) => p.id !== presetId));
  };

  const handleSaveGearEdit = async (item: GearItem) => {
    if (!onUpdateGear || !editGearName.trim()) return;
    setGearSaving(true);
    try {
      const patch: Partial<Omit<GearItem, 'id'>> = {
        name: editGearName.trim().slice(0, 100),
        specs: editGearSpecs.trim().slice(0, 120),
        notes: editGearNotes.trim().slice(0, 300),
      };
      if (item.kind === 'ostala_oprema') {
        patch.waterCategory = editGearCustomKind.trim().slice(0, 40);
      }
      await onUpdateGear(item.id, patch);
      setEditingGearId(null);
    } finally {
      setGearSaving(false);
    }
  };

  // --- Handlers: Tab 3 (Mamci i prihrana — 1-click toggle + customizable palette + customizable categories) ---
  const handleAddBaitCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newBaitCategoryInput.trim().slice(0, 40);
    if (!clean) return;
    const norm = normalizeKey(clean);
    const existing = baitCategories.find((c) => normalizeKey(getBaitCategoryLabel(c)) === norm);
    if (existing) {
      setBaitKindFilter(existing.id);
      setNewBaitCategoryInput('');
      return;
    }
    const nextCat: BaitCategoryOption = {
      id: `custom-bait:${Date.now().toString(36)}`,
      baseKind: 'mamac',
      customLabel: clean,
    };
    setBaitCategories((prev) => [...prev, nextCat]);
    setBaitCatId(nextCat.id);
    setNewBaitCategoryInput('');
  };

  const handleRemoveBaitCategory = (catId: string) => {
    setBaitCategories((prev) => prev.filter((c) => c.id !== catId));
  };

  const handleToggleQuickBait = async (preset: QuickBaitPreset) => {
    const label = isSr ? preset.nameSr : preset.nameEn;
    const toggleKey = `bait:${preset.id}`;
    if (togglingPresetKey === toggleKey) return;
    setTogglingPresetKey(toggleKey);
    try {
      const existing = baitGear.find(
        (g) =>
          normalizeKey(g.name) === normalizeKey(preset.nameSr) ||
          normalizeKey(g.name) === normalizeKey(preset.nameEn)
      );
      if (existing) {
        await onDeleteGear(existing.id);
      } else {
        await onSaveGear({
          kind: preset.kind,
          name: label.slice(0, 100),
          waterCategory: 'sve_vode',
          rigSystem: preset.customCategory ? preset.customCategory.slice(0, 80) : undefined,
          catchesCount: 0,
        });
      }
    } finally {
      setTogglingPresetKey(null);
    }
  };

  const handleAddCustomBaitPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newBaitPresetLabel.trim().slice(0, 80);
    if (!clean) return;
    const chosenCat = baitCategories.find((c) => c.id === newBaitPresetCatId);
    const existsInPalette = baitPresets.some(
      (p) => normalizeKey(p.nameSr) === normalizeKey(clean) || normalizeKey(p.nameEn) === normalizeKey(clean)
    );
    if (!existsInPalette) {
      setBaitPresets((prev) => [
        ...prev,
        {
          id: `custom-b-${Date.now().toString(36)}`,
          kind: chosenCat ? chosenCat.baseKind : 'mamac',
          customCategory: chosenCat?.customLabel,
          nameSr: clean,
          nameEn: clean,
        },
      ]);
    }
    setNewBaitPresetLabel('');
  };

  const handleRemoveBaitPreset = (presetId: string) => {
    setBaitPresets((prev) => prev.filter((p) => p.id !== presetId));
  };

  const handleAddBaitGear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baitName.trim()) return;
    const chosenCat = baitCategories.find((c) => c.id === baitCatId);
    const resolvedKind: 'mamac' | 'prihrana' = chosenCat ? chosenCat.baseKind : 'mamac';
    const resolvedCustomType = chosenCat?.customLabel
      ? chosenCat.customLabel.slice(0, 80)
      : baitCatId === 'ostalo' && baitCustomTypeLabel.trim()
        ? baitCustomTypeLabel.trim().slice(0, 80)
        : undefined;
    const resolvedWaterTag =
      baitWaterTag === 'ostalo' && baitCustomWaterTag.trim()
        ? baitCustomWaterTag.trim().slice(0, 40)
        : baitWaterTag;

    setBaitSaving(true);
    try {
      await onSaveGear({
        kind: resolvedKind,
        name: baitName.trim().slice(0, 100),
        specs: baitSpecs.trim().slice(0, 120) || undefined,
        waterCategory: resolvedWaterTag,
        rigSystem: resolvedCustomType,
        catchesCount: 0,
        notes: baitNotes.trim().slice(0, 300) || undefined,
      });
      setBaitName('');
      setBaitSpecs('');
      setBaitNotes('');
      setBaitCustomTypeLabel('');
      setBaitCustomWaterTag('');
      setBaitWaterTag('sve_vode');
      setShowAddBaitForm(false);
    } finally {
      setBaitSaving(false);
    }
  };

  const handleSaveBaitEdit = async (id: string) => {
    if (!onUpdateGear || !editBaitName.trim()) return;
    const resolvedWaterTag =
      editBaitWaterTag === 'ostalo' && editBaitCustomWaterTag.trim()
        ? editBaitCustomWaterTag.trim().slice(0, 40)
        : editBaitWaterTag;
    setBaitSaving(true);
    try {
      await onUpdateGear(id, {
        name: editBaitName.trim().slice(0, 100),
        specs: editBaitSpecs.trim().slice(0, 120),
        notes: editBaitNotes.trim().slice(0, 300),
        waterCategory: resolvedWaterTag,
        rigSystem: editBaitCustomType.trim().slice(0, 80),
      });
      setEditingBaitId(null);
    } finally {
      setBaitSaving(false);
    }
  };

  const getCompanionDisplayCategory = (item: GearItem): string => {
    if (item.kind === 'ostala_oprema' && item.waterCategory?.trim()) {
      return item.waterCategory.trim();
    }
    return translateGearKind(item.kind, lang);
  };

  const getBaitDisplayType = (item: GearItem): string => {
    if (item.rigSystem?.trim()) return item.rigSystem.trim();
    return translateGearKind(item.kind, lang);
  };

  return (
    <div className="space-y-5">
      {/* Clean 3-tab Sub-navigation inside Kompleti i oprema */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDE3DA] bg-white p-3">
        <div className="flex flex-wrap gap-1 rounded-xl bg-[#F7F8F5] p-1">
          {(
            [
              {
                key: 'setups',
                label: isSr ? 'Kompleti za vodu' : pf.subTabSetups,
                icon: Wrench,
                count: dailySetups.length,
              },
              {
                key: 'inventory',
                label: isSr ? 'Moja oprema' : 'My Bankside Gear',
                icon: Tent,
                count: companionGear.length,
              },
              {
                key: 'baits',
                label: isSr ? 'Mamci i prihrana' : 'Baits & Groundbait',
                icon: Fish,
                count: baitGear.length,
              },
            ] as const
          ).map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => setInnerTab(key)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3 text-xs font-bold text-[#134E3A] hover:bg-[#E1E9DF] whitespace-nowrap cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {pf.cloneLastSetupBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSetupForm((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap cursor-pointer"
              >
                {showSetupForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {showSetupForm ? pf.closeFormBtn : isSr ? 'Novi komplet za vodu' : pf.newSetupBtn}
              </button>
            </>
          )}
          {innerTab === 'inventory' && (
            <button
              type="button"
              onClick={() => setShowAddGearForm((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap cursor-pointer"
            >
              {showAddGearForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAddGearForm ? pf.closeFormBtn : isSr ? 'Dodaj prateću opremu' : pf.addGearBtn}
            </button>
          )}
          {innerTab === 'baits' && (
            <button
              type="button"
              onClick={() => setShowAddBaitForm((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap cursor-pointer"
            >
              {showAddBaitForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAddBaitForm ? pf.closeFormBtn : isSr ? 'Dodaj mamac / prihranu' : 'Add Bait / Groundbait'}
            </button>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: KOMPLETI ZA VODU (isključivo štapovi, mašinice, najloni, udice) */}
      {/* ===================================================================== */}
      {innerTab === 'setups' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#134E3A]/20 bg-[#F4F8F5] px-4 py-3 text-xs text-[#36443D]">
            {isSr ? (
              <>
                <strong>1. Kompleti za vodu:</strong> Ovde slažeš isključivo pribor — štapove,
                mašinice, najlone, predveze, udice i sisteme za svaku vrstu vode (
                <em>Komercijalna</em>, <em>Takmičenje</em>, <em>Reka</em>, <em>Jezero</em> ili{' '}
                <em>Ostalo</em> po tvom izboru). Prateću kamp opremu i mamce držiš zasebno u druga
                dva taba, a <strong>„Dan pre pecanja“</strong> automatski spoji sve tri celine!
              </>
            ) : (
              <>
                <strong>1. Water Setups:</strong> Store fishing tackle only — rods, reels, lines,
                leaders, hooks, and rigs per water type. Bankside gear and baits live in their own
                tabs and auto-populate together in <strong>Day Before Fishing</strong>.
              </>
            )}
          </div>

          {/* Setup Category Filter Bar */}
          {dailySetups.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSetupCatFilter('all')}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  setupCatFilter === 'all'
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                }`}
              >
                {isSr ? 'Svi kompleti' : 'All setups'} ({dailySetups.length})
              </button>
              {WATER_CATEGORY_OPTIONS.map((opt) => {
                const cnt = dailySetups.filter((k) => (k.waterCategory || 'ostalo') === opt.value).length;
                if (cnt === 0) return null;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSetupCatFilter(opt.value)}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      setupCatFilter === opt.value
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                    }`}
                  >
                    {opt.value === 'ostalo'
                      ? isSr
                        ? 'Ostalo'
                        : 'Other'
                      : isSr
                        ? opt.sr
                        : opt.en}{' '}
                    ({cnt})
                  </button>
                );
              })}
              {setupCustomCategories.map((customCat) => {
                const cnt = dailySetups.filter((k) => k.waterCategory === customCat).length;
                return (
                  <button
                    key={customCat}
                    type="button"
                    onClick={() => setSetupCatFilter(customCat)}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      setupCatFilter === customCat
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                    }`}
                  >
                    {customCat} ({cnt})
                  </button>
                );
              })}
            </div>
          )}

          {showSetupForm && (
            <form
              onSubmit={handleSaveSetup}
              className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="kit-water-cat" className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Tip vode / namena *' : 'Water / Trip Type *'}
                  </label>
                  <select
                    id="kit-water-cat"
                    value={setupWaterCategory}
                    onChange={(e) => setSetupWaterCategory(e.target.value as DefaultGearWaterCategory)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3 text-xs font-bold text-[#134E3A]"
                  >
                    {WATER_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isSr ? opt.sr : opt.en}
                      </option>
                    ))}
                  </select>
                  {setupWaterCategory === 'ostalo' && (
                    <input
                      type="text"
                      maxLength={40}
                      value={setupCustomWaterCategory}
                      onChange={(e) => setSetupCustomWaterCategory(e.target.value)}
                      placeholder={isSr ? 'Upiši svoj tip vode (npr. Kanal DTD, Kup 72h)...' : 'Type custom water type...'}
                      className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#134E3A]/45 bg-white px-3 text-xs text-[#141E19]"
                    />
                  )}
                </div>
                <div>
                  <label htmlFor="kit-name" className="block text-xs font-semibold text-[#47554E]">
                    {pd.setupNameLabel}
                  </label>
                  <input
                    id="kit-name"
                    type="text"
                    maxLength={100}
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    placeholder={isSr ? 'npr. Komercijala šaran 3.6m / Takmičarski fider' : pd.setupNamePlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="kit-river" className="block text-xs font-semibold text-[#47554E]">
                    {pd.setupRiverLabel}
                  </label>
                  <input
                    id="kit-river"
                    type="text"
                    maxLength={80}
                    value={setupRiver}
                    onChange={(e) => setSetupRiver(e.target.value)}
                    placeholder={isSr ? 'npr. Jezero Zlatni Šaran, Dunav...' : 'e.g. Lake, Danube...'}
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
              </div>

              {/* Pure Tackle Fields inside Kompleti za vodu (NO baits/groundbait here) */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">{pd.rodLabel}</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={setupRod}
                    onChange={(e) => setSetupRod(e.target.value)}
                    placeholder="npr. 3x Šaranski 3.6m 3lb / Feeder 3.6m 90g"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">{pd.reelLabel}</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={setupReel}
                    onChange={(e) => setSetupReel(e.target.value)}
                    placeholder="npr. Shimano Ultegra 14000 / Daiwa 4000"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">{pd.mainLineLabel}</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={setupMainLine}
                    onChange={(e) => setSetupMainLine(e.target.value)}
                    placeholder="npr. Najlon 0.28mm + shock leader"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">{pd.leaderLabel}</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={setupLeader}
                    onChange={(e) => setSetupLeader(e.target.value)}
                    placeholder="npr. Fluorokarbon 0.18mm / pletenica 20lb"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">{pd.hookLabel}</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={setupHook}
                    onChange={(e) => setSetupHook(e.target.value)}
                    placeholder="npr. Gamakatsu #6 / #10 bez kontrakuke"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="kit-rig" className="block text-xs font-semibold text-[#47554E]">
                    {pd.rigLabel}
                  </label>
                  <select
                    id="kit-rig"
                    value={setupRigSystem}
                    onChange={(e) => setSetupRigSystem(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  >
                    <option value="">—</option>
                    {pd.rigOptions.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  {setupRigSystem === 'Ostalo' && (
                    <input
                      type="text"
                      maxLength={80}
                      value={setupCustomRigSystem}
                      onChange={(e) => setSetupCustomRigSystem(e.target.value)}
                      placeholder={isSr ? 'Upiši svoj sistem / montažu (npr. Ronny rig, Chod rig)...' : 'Type custom rig system...'}
                      className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#134E3A]/45 bg-white px-3 text-xs text-[#141E19]"
                    />
                  )}
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Dodatna napomena (opc.)' : 'Notes (opt.)'}
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={setupNotes}
                    onChange={(e) => setSetupNotes(e.target.value)}
                    placeholder={isSr ? 'npr. Olovo 90g, daljina 75m, rezervni vrh 2oz' : 'e.g. 90g lead, 75m clip'}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSetupForm(false)}
                  className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E] cursor-pointer"
                >
                  {pf.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={setupSaving}
                  className="min-h-[40px] rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 cursor-pointer"
                >
                  {setupSaving ? t.catchLog.saving : pd.saveDailySetupBtn}
                </button>
              </div>
            </form>
          )}

          {filteredSetups.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
              <Wrench className="mx-auto h-7 w-7 text-[#5C6B63]" aria-hidden="true" />
              <p className="text-sm text-[#47554E] max-w-md mx-auto">
                {isSr
                  ? 'Još nema sačuvanih kompleta za vodu. Kreiraj npr. komplet za Komercijalnu vodu ili Takmičarski komplet — pa će ga „Dan pre pecanja“ automatski povući jednim klikom!'
                  : pd.noDailySetupsYet}
              </p>
              <button
                type="button"
                onClick={() => setShowSetupForm(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {isSr ? 'Kreiraj prvi komplet za vodu' : pf.newSetupBtn}
              </button>
            </section>
          ) : (
            <div className="space-y-3">
              {filteredSetups.map((kit) => {
                const logLines = kit.changeLog
                  ? kit.changeLog.split('\n').filter(Boolean)
                  : [];
                const isChanging = activeChangeKitId === kit.id;
                const canApplyChange =
                  changePart === 'rigSystem' && changeNewValue === 'Ostalo'
                    ? Boolean(changeCustomRigValue.trim())
                    : Boolean(changeNewValue.trim());

                return (
                  <article
                    key={kit.id}
                    className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[11px] font-bold text-[#134E3A]">
                            {getWaterCategoryLabel(kit.waterCategory, isSr)}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-[#5C6B63]">
                            {kit.setupDate || '—'} · {kit.river || defaultRiverName}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-[#141E19]">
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
                              setChangeCustomPartName('');
                              setChangeNewValue('');
                              setChangeCustomRigValue('');
                              setChangeReason('');
                            }}
                            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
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
                          onClick={() => void onDeleteGear(kit.id)}
                          aria-label={kit.name}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Spec table */}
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

                    {kit.notes && (
                      <div className="border-t border-[#EEF2EC] pt-2.5 text-xs text-[#47554E]">
                        <strong className="text-[#141E19]">{isSr ? 'Napomena:' : 'Note:'}</strong>{' '}
                        {kit.notes}
                      </div>
                    )}

                    {/* On-Water Change */}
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
                                setChangeCustomRigValue('');
                                setChangeCustomPartName('');
                              }}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
                            >
                              <option value="leader">{pd.leaderLabel}</option>
                              <option value="hook">{pd.hookLabel}</option>
                              <option value="rigSystem">{pd.rigLabel}</option>
                              <option value="mainLine">{pd.mainLineLabel}</option>
                              <option value="rod">{pd.rodLabel}</option>
                              <option value="reel">{pd.reelLabel}</option>
                              <option value="other">{isSr ? 'Ostalo (upiši ručno)' : 'Other (custom)'}</option>
                            </select>
                            {changePart === 'other' && (
                              <input
                                type="text"
                                maxLength={40}
                                value={changeCustomPartName}
                                onChange={(e) => setChangeCustomPartName(e.target.value)}
                                placeholder={isSr ? 'Koji deo? (npr. Olovo, Hranilica, Vrh)' : 'Custom part name...'}
                                className="mt-1.5 min-h-[36px] w-full rounded-lg border border-[#134E3A]/45 bg-white px-2.5 text-xs text-[#141E19]"
                              />
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#47554E]">
                              {pf.changeNewValueLabel}
                            </label>
                            {changePart === 'rigSystem' ? (
                              <>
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
                                {changeNewValue === 'Ostalo' && (
                                  <input
                                    type="text"
                                    maxLength={80}
                                    value={changeCustomRigValue}
                                    onChange={(e) => setChangeCustomRigValue(e.target.value)}
                                    placeholder={isSr ? 'Upiši svoj sistem / montažu...' : 'Type custom rig...'}
                                    className="mt-1.5 min-h-[36px] w-full rounded-lg border border-[#134E3A]/45 bg-white px-2.5 text-xs text-[#141E19]"
                                  />
                                )}
                              </>
                            ) : (
                              <input
                                type="text"
                                maxLength={100}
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
                              maxLength={120}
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
                            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] cursor-pointer"
                          >
                            {pf.cancelBtn}
                          </button>
                          <button
                            type="button"
                            disabled={changeSaving || !canApplyChange}
                            onClick={() => void handleApplyOnWaterChange(kit)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 cursor-pointer"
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
      {/* TAB 2: MOJA OPREMA — Šator, rod-pod, meredov, kadica, stolica, lampa  */}
      {/* ===================================================================== */}
      {innerTab === 'inventory' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#134E3A]/20 bg-[#F4F8F5] px-4 py-3 text-xs text-[#36443D]">
            {isSr ? (
              <>
                <strong>2. Moja oprema (kamp i prateća):</strong> Ovde čuvaš šator, rod-pod,
                signalizatore, meredov, kadicu/dušek, čuvarku, stolicu, lampu, sonar i ostalu opremu
                za obalu (bez štapova i bez mamaca). Sve odavde se automatski ubacuje u{' '}
                <strong>„Dan pre pecanja“</strong>!
              </>
            ) : (
              <>
                <strong>2. My Bankside & Camp Gear:</strong> Store tents, rod-pods, alarms, landing
                nets, mats, chairs, lamps, and sonar here (rods belong in Water Setups, baits in
                Baits & Groundbait).
              </>
            )}
          </div>

          {/* Customizable 1-Click Toggle Companion Presets */}
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Brzo ubaci prateću opremu:' : 'Quick-select bankside gear:'}
                </p>
                <p className="text-[11px] text-[#134E3A]">
                  {isSr
                    ? '1. klik štiklira · 2. klik odštiklira · × briše ponuđeno dugme da napraviš svoju listu'
                    : '1st click adds · 2nd click removes · × deletes a preset button'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {companionPresets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCompanionPresets([])}
                    className="min-h-[28px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    {isSr ? 'Obriši sve ponuđene' : 'Clear all'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompanionPresets(DEFAULT_QUICK_COMPANION_PRESETS)}
                  className="min-h-[28px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#47554E] hover:bg-[#EEF2EC] cursor-pointer"
                >
                  {isSr ? 'Vrati podrazumevane' : 'Restore defaults'}
                </button>
              </div>
            </div>

            {companionPresets.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2.5 text-xs text-[#5C6B63]">
                {isSr
                  ? 'Brza lista je prazna — dodaj ispod svoja brza dugmad za prateću opremu koju nosiš.'
                  : 'Quick list is empty — add your own bankside gear buttons below.'}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {companionPresets.map((preset) => {
                  const label = isSr ? preset.nameSr : preset.nameEn;
                  const toggleKey = `comp:${preset.id}`;
                  const exists = companionGear.some(
                    (g) =>
                      normalizeKey(g.name) === normalizeKey(preset.nameSr) ||
                      normalizeKey(g.name) === normalizeKey(preset.nameEn)
                  );
                  const busy = togglingPresetKey === toggleKey;
                  return (
                    <div
                      key={preset.id}
                      className={`inline-flex items-stretch overflow-hidden rounded-lg border transition-colors ${
                        exists
                          ? 'border-[#16A34A] bg-[#ECFDF5] text-[#166534]'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:border-[#134E3A]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={exists}
                        disabled={busy}
                        onClick={() => void handleToggleQuickCompanion(preset)}
                        title={
                          exists
                            ? isSr
                              ? 'Klikni ponovo da odštikliraš i ukloniš'
                              : 'Click again to uncheck and remove'
                            : isSr
                              ? 'Klikni da štikliraš i ubaciš u Moju opremu'
                              : 'Click to check and add'
                        }
                        className="inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {exists ? (
                          <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                        )}
                        <span>{label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCompanionPreset(preset.id)}
                        title={isSr ? 'Obriši ovo brzo dugme iz liste' : 'Delete this quick button'}
                        aria-label={isSr ? `Obriši dugme ${label}` : `Delete ${label}`}
                        className={`inline-flex items-center justify-center border-l px-1.5 cursor-pointer transition-colors ${
                          exists
                            ? 'border-[#16A34A]/30 text-[#166534]/70 hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                            : 'border-[#DDE3DA] text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                        }`}
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add your own permanent quick button */}
            <form
              onSubmit={handleAddCustomCompanionPreset}
              className="flex flex-col gap-2 border-t border-[#EEF2EC] pt-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                maxLength={80}
                value={newCompanionPresetLabel}
                onChange={(e) => setNewCompanionPresetLabel(e.target.value)}
                placeholder={
                  isSr
                    ? 'Dodaj svoje brzo dugme (npr. Čamac za prihranu, Kuhalo, Suncobran...)'
                    : 'Add your own quick button (e.g. Bait boat, Stove...)'
                }
                className="min-h-[36px] min-w-0 flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:bg-white"
              />
              <select
                aria-label={isSr ? 'Kategorija brzog dugmeta' : 'Quick button category'}
                value={newCompanionPresetCatId}
                onChange={(e) => setNewCompanionPresetCatId(e.target.value)}
                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19]"
              >
                {companionCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCompanionCategoryLabel(cat)}
                  </option>
                ))}
                {companionCategories.length === 0 && (
                  <option value="ostala_oprema">{isSr ? 'Ostala prateća oprema' : 'Other gear'}</option>
                )}
              </select>
              <button
                type="submit"
                disabled={!newCompanionPresetLabel.trim()}
                className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Dodaj u brzu listu' : 'Add quick button'}
              </button>
            </form>
          </div>

          {showAddGearForm && (
            <form
              onSubmit={handleAddCompanionGear}
              className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="inv-kind" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.categoryLabel}
                  </label>
                  <select
                    id="inv-kind"
                    value={gearCatId}
                    onChange={(e) => setGearCatId(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                  >
                    {companionCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.id === 'ostala_oprema'
                          ? isSr
                            ? 'Ostalo (upiši ručno)'
                            : 'Other (custom)'
                          : getCompanionCategoryLabel(cat)}
                      </option>
                    ))}
                    {!companionCategories.some((c) => c.id === 'ostala_oprema') && (
                      <option value="__ostalo__">{isSr ? 'Ostalo (upiši ručno)' : 'Other (custom)'}</option>
                    )}
                  </select>
                  {(gearCatId === 'ostala_oprema' || gearCatId === '__ostalo__') && (
                    <input
                      type="text"
                      maxLength={40}
                      value={gearCustomKindLabel}
                      onChange={(e) => setGearCustomKindLabel(e.target.value)}
                      placeholder={isSr ? 'Upiši svoju vrstu (npr. Kuhalo, Kanta, Držač)...' : 'Type custom gear type...'}
                      className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#134E3A]/45 bg-white px-3 text-xs text-[#141E19]"
                    />
                  )}
                </div>
                <div>
                  <label htmlFor="inv-name" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.nameLabel}
                  </label>
                  <input
                    id="inv-name"
                    type="text"
                    maxLength={100}
                    required
                    value={gearName}
                    onChange={(e) => setGearName(e.target.value)}
                    placeholder={isSr ? 'npr. Šator Fox EOS 2-man, Rod-pod Prologic...' : 'e.g. Tent, Rod-pod...'}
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
                    maxLength={120}
                    value={gearSpecs}
                    onChange={(e) => setGearSpecs(e.target.value)}
                    placeholder={isSr ? 'npr. 3+1 bežični / 42 inch / 120cm' : t.catchLog.specsPlaceholder}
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
                    maxLength={300}
                    value={gearNotes}
                    onChange={(e) => setGearNotes(e.target.value)}
                    placeholder={t.catchLog.notesPlaceholder}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={gearSaving || !gearName.trim()}
                  className="min-h-[40px] rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  {gearSaving ? t.catchLog.saving : t.catchLog.saveGearBtn}
                </button>
              </div>
            </form>
          )}

          {/* Customizable Category Filter Bar (deletable & addable like Expenses) */}
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Kategorije moje opreme (tvoja lista):' : 'My gear categories (customizable):'}
                </p>
                <p className="text-[11px] text-[#5C6B63]">
                  {isSr
                    ? 'Klikni kategoriju za filter · × briše ponuđenu kategoriju (sačuvana oprema ostaje pod Sve)'
                    : 'Click to filter · × removes category (saved gear remains under All)'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {companionCategories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompanionCategories([]);
                      setGearFilter('all');
                    }}
                    className="min-h-[28px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    {isSr ? 'Obriši sve kategorije' : 'Clear all'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompanionCategories(DEFAULT_COMPANION_CATEGORIES)}
                  className="min-h-[28px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#47554E] hover:bg-[#EEF2EC] cursor-pointer"
                >
                  {isSr ? 'Vrati podrazumevane' : 'Restore defaults'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setGearFilter('all')}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  gearFilter === 'all'
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {pd.filterAllGear} ({companionGear.length})
              </button>
              {companionCategories.map((cat) => {
                const cnt = companionCountByCatId[cat.id] || 0;
                const active = gearFilter === cat.id;
                const label = getCompanionCategoryLabel(cat);
                return (
                  <div
                    key={cat.id}
                    className={`inline-flex items-stretch overflow-hidden rounded-lg border transition-colors ${
                      active
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:border-[#134E3A]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setGearFilter(cat.id)}
                      className="min-h-[34px] px-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {label} ({cnt})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveCompanionCategory(cat.id)}
                      title={isSr ? 'Obriši ovu kategoriju iz liste' : 'Remove category'}
                      aria-label={isSr ? `Obriši kategoriju ${label}` : `Remove category ${label}`}
                      className={`inline-flex items-center justify-center border-l px-1.5 cursor-pointer transition-colors ${
                        active
                          ? 'border-white/25 text-white/80 hover:bg-[#991B1B] hover:text-white'
                          : 'border-[#DDE3DA] text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                      }`}
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleAddCompanionCategory}
              className="flex flex-col gap-2 border-t border-[#EEF2EC] pt-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                maxLength={40}
                value={newCompanionCategoryInput}
                onChange={(e) => setNewCompanionCategoryInput(e.target.value)}
                placeholder={
                  isSr
                    ? 'Dodaj svoju kategoriju opreme (npr. Kuvanje i hrana, Odeća i obuća, Kolica...) '
                    : 'Add custom gear category (e.g. Cooking, Clothing, Barrow...)'
                }
                className="min-h-[34px] min-w-0 flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:bg-white"
              />
              <button
                type="submit"
                disabled={!newCompanionCategoryInput.trim()}
                className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Dodaj kategoriju' : 'Add category'}
              </button>
            </form>
          </div>

          {filteredCompanionGear.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
              <Briefcase className="mx-auto h-7 w-7 text-[#5C6B63]" aria-hidden="true" />
              <p className="text-sm text-[#5C6B63]">
                {companionGear.length === 0
                  ? isSr
                    ? 'Još nemaš unetu prateću opremu (šator, rod-pod, meredov, stolicu…). Štikliraj bilo koju stavku iznad jednim klikom ili dodaj ručno.'
                    : 'No bankside gear added yet. Toggle quick-add chips above or add manually.'
                  : pf.inventoryEmptyForCat}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (gearFilter !== 'all') setGearCatId(gearFilter);
                  setShowAddGearForm(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {isSr ? 'Dodaj prateću opremu' : pf.addGearBtn}
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredCompanionGear.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#134E3A]">
                        {getCompanionDisplayCategory(item)}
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
                            setEditGearCustomKind(item.waterCategory || '');
                          }}
                          aria-label={pf.editGearBtn}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#134E3A] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void onDeleteGear(item.id)}
                        aria-label={item.name}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B] cursor-pointer"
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
                          maxLength={100}
                          value={editGearName}
                          onChange={(e) => setEditGearName(e.target.value)}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          maxLength={120}
                          value={editGearSpecs}
                          onChange={(e) => setEditGearSpecs(e.target.value)}
                          placeholder={t.catchLog.specsPlaceholder}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                        />
                      </div>
                      {item.kind === 'ostala_oprema' && (
                        <input
                          type="text"
                          maxLength={40}
                          value={editGearCustomKind}
                          onChange={(e) => setEditGearCustomKind(e.target.value)}
                          placeholder={isSr ? 'Vrsta opreme (Ostalo)...' : 'Custom category...'}
                          className="min-h-[36px] w-full rounded-lg border border-[#134E3A]/40 bg-white px-2.5 text-xs"
                        />
                      )}
                      <input
                        type="text"
                        maxLength={300}
                        value={editGearNotes}
                        onChange={(e) => setEditGearNotes(e.target.value)}
                        placeholder={t.catchLog.notesPlaceholder}
                        className="min-h-[36px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={gearSaving || !editGearName.trim()}
                          onClick={() => void handleSaveGearEdit(item)}
                          className="min-h-[34px] rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white cursor-pointer"
                        >
                          {t.catchLog.saveGearBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGearId(null)}
                          className="min-h-[34px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] cursor-pointer"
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

          {/* Legacy individual tackle entries preserved safely if any existed before split */}
          {legacyTackleGear.length > 0 && (
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2">
              <p className="text-xs font-bold text-[#47554E]">
                {isSr
                  ? `Ranije upisan pojedinačni pribor (${legacyTackleGear.length}) — nove štapove, mašinice i udice sada slaži u „Kompleti za vodu“`
                  : `Earlier individual tackle items (${legacyTackleGear.length})`}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {legacyTackleGear.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#134E3A]">
                        {translateGearKind(item.kind, lang)}:
                      </span>{' '}
                      <span className="font-medium text-[#141E19]">{item.name}</span>
                      {item.specs && <span className="text-[#5C6B63]"> ({item.specs})</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteGear(item.id)}
                      aria-label={item.name}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: MAMCI I PRIHRANA — potpuno zasebna celina za početnike i pro   */}
      {/* ===================================================================== */}
      {innerTab === 'baits' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#B45309]/25 bg-[#FFFBEB] px-4 py-3 text-xs text-[#78350F]">
            {isSr ? (
              <>
                <strong>3. Mamci i prihrana:</strong> Zasebna lista tvojih mamaca, boila, peleta,
                primame, živih mamaca i PVA. Početniku je dovoljno da poklika brze stavke ispod, a
                profesionalac može da doda tačnu aromu, gramažu i namenu po vodi — pa{' '}
                <strong>„Dan pre pecanja“</strong> automatski povuče tačno ono što nosiš!
              </>
            ) : (
              <>
                <strong>3. Baits & Groundbait:</strong> Dedicated list for boilies, pellets,
                groundbait, live bait, dips, and PVA. Toggle quick picks below or add detailed
                water-specific mixes — <strong>Day Before Fishing</strong> pulls them automatically.
              </>
            )}
          </div>

          {/* Customizable 1-Click Toggle Bait & Groundbait Presets */}
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Brzo ubaci mamce i prihranu:' : 'Quick-select baits & groundbait:'}
                </p>
                <p className="text-[11px] text-[#134E3A]">
                  {isSr
                    ? '1. klik štiklira · 2. klik odštiklira · × briše ponuđeno dugme da napraviš svoju listu'
                    : '1st click adds · 2nd click removes · × deletes a preset button'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {baitPresets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBaitPresets([])}
                    className="min-h-[28px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    {isSr ? 'Obriši sve ponuđene' : 'Clear all'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBaitPresets(DEFAULT_QUICK_BAIT_PRESETS)}
                  className="min-h-[28px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#47554E] hover:bg-[#EEF2EC] cursor-pointer"
                >
                  {isSr ? 'Vrati podrazumevane' : 'Restore defaults'}
                </button>
              </div>
            </div>

            {baitPresets.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2.5 text-xs text-[#5C6B63]">
                {isSr
                  ? 'Brza lista mamaca je prazna — upiši ispod svoje mamce i prihrane pa ih štikliraj jednim klikom pred svako pecanje.'
                  : 'Quick bait list is empty — add your personal baits & mixes below.'}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {baitPresets.map((preset) => {
                  const label = isSr ? preset.nameSr : preset.nameEn;
                  const toggleKey = `bait:${preset.id}`;
                  const exists = baitGear.some(
                    (g) =>
                      normalizeKey(g.name) === normalizeKey(preset.nameSr) ||
                      normalizeKey(g.name) === normalizeKey(preset.nameEn)
                  );
                  const busy = togglingPresetKey === toggleKey;
                  return (
                    <div
                      key={preset.id}
                      className={`inline-flex items-stretch overflow-hidden rounded-lg border transition-colors ${
                        exists
                          ? 'border-[#16A34A] bg-[#ECFDF5] text-[#166534]'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:border-[#B45309]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={exists}
                        disabled={busy}
                        onClick={() => void handleToggleQuickBait(preset)}
                        title={
                          exists
                            ? isSr
                              ? 'Klikni ponovo da odštikliraš i ukloniš'
                              : 'Click again to uncheck and remove'
                            : isSr
                              ? 'Klikni da štikliraš i ubaciš u Mamce i prihranu'
                              : 'Click to check and add'
                        }
                        className="inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {exists ? (
                          <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                        )}
                        <span>{label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveBaitPreset(preset.id)}
                        title={isSr ? 'Obriši ovo brzo dugme iz liste' : 'Delete this quick button'}
                        aria-label={isSr ? `Obriši dugme ${label}` : `Delete ${label}`}
                        className={`inline-flex items-center justify-center border-l px-1.5 cursor-pointer transition-colors ${
                          exists
                            ? 'border-[#16A34A]/30 text-[#166534]/70 hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                            : 'border-[#DDE3DA] text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                        }`}
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add your own permanent quick bait / groundbait button */}
            <form
              onSubmit={handleAddCustomBaitPreset}
              className="flex flex-col gap-2 border-t border-[#EEF2EC] pt-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                maxLength={80}
                value={newBaitPresetLabel}
                onChange={(e) => setNewBaitPresetLabel(e.target.value)}
                placeholder={
                  isSr
                    ? 'Dodaj svoj brzi mamac / prihranu (npr. Boila Krill 18mm, Wafters Ananas, Peleti 2mm...)'
                    : 'Add your own quick bait / mix (e.g. Krill Boilies 18mm, 2mm Pellets...)'
                }
                className="min-h-[36px] min-w-0 flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:bg-white"
              />
              <select
                aria-label={isSr ? 'Vrsta brzog dugmeta' : 'Quick bait type'}
                value={newBaitPresetCatId}
                onChange={(e) => setNewBaitPresetCatId(e.target.value)}
                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19]"
              >
                {baitCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getBaitCategoryLabel(cat)}
                  </option>
                ))}
                {baitCategories.length === 0 && (
                  <option value="mamac">{isSr ? 'Mamac' : 'Bait'}</option>
                )}
              </select>
              <button
                type="submit"
                disabled={!newBaitPresetLabel.trim()}
                className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Dodaj u brzu listu' : 'Add quick button'}
              </button>
            </form>
          </div>

          {showAddBaitForm && (
            <form
              onSubmit={handleAddBaitGear}
              className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="bait-kind" className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Vrsta / kategorija *' : 'Category *'}
                  </label>
                  <select
                    id="bait-kind"
                    value={baitCatId}
                    onChange={(e) => setBaitCatId(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                  >
                    {baitCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getBaitCategoryLabel(cat)}
                      </option>
                    ))}
                    <option value="ostalo">{isSr ? 'Ostalo (upiši ručno)' : 'Other (custom)'}</option>
                  </select>
                  {baitCatId === 'ostalo' && (
                    <input
                      type="text"
                      maxLength={80}
                      value={baitCustomTypeLabel}
                      onChange={(e) => setBaitCustomTypeLabel(e.target.value)}
                      placeholder={isSr ? 'Upiši vrstu (npr. Dip, Spomb mix, PVA)...' : 'Type custom bait category...'}
                      className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#134E3A]/45 bg-white px-3 text-xs text-[#141E19]"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="bait-name" className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Naziv mamca / prihrane *' : 'Bait / Groundbait Name *'}
                  </label>
                  <input
                    id="bait-name"
                    type="text"
                    maxLength={100}
                    required
                    value={baitName}
                    onChange={(e) => setBaitName(e.target.value)}
                    placeholder={isSr ? 'npr. Boile jagoda 16mm, Method mix krill...' : 'e.g. Strawberry boilies 16mm...'}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>

                <div>
                  <label htmlFor="bait-water-tag" className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Za koju vodu (opc.)' : 'Water Tag (opt.)'}
                  </label>
                  <select
                    id="bait-water-tag"
                    value={baitWaterTag}
                    onChange={(e) => setBaitWaterTag(e.target.value as DefaultGearWaterCategory)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                  >
                    {BAIT_WATER_TAG_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isSr ? opt.sr : opt.en}
                      </option>
                    ))}
                  </select>
                  {baitWaterTag === 'ostalo' && (
                    <input
                      type="text"
                      maxLength={40}
                      value={baitCustomWaterTag}
                      onChange={(e) => setBaitCustomWaterTag(e.target.value)}
                      placeholder={isSr ? 'Upiši za koju vodu (npr. Dunav, Kup)...' : 'Type water / trip name...'}
                      className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#134E3A]/45 bg-white px-3 text-xs text-[#141E19]"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="bait-specs" className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Količina / aroma / dimenzija' : 'Qty / Flavor / Size'}
                  </label>
                  <input
                    id="bait-specs"
                    type="text"
                    maxLength={120}
                    value={baitSpecs}
                    onChange={(e) => setBaitSpecs(e.target.value)}
                    placeholder={isSr ? 'npr. 1 kg · 16mm · scopex / krill' : 'e.g. 1 kg · 16mm · krill'}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="bait-notes" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.notesLabel}
                  </label>
                  <input
                    id="bait-notes"
                    type="text"
                    maxLength={300}
                    value={baitNotes}
                    onChange={(e) => setBaitNotes(e.target.value)}
                    placeholder={isSr ? 'npr. Radi najbolje u proleće i hladnijoj vodi' : 'e.g. Best in spring / cold water'}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={baitSaving || !baitName.trim()}
                  className="min-h-[40px] rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  {baitSaving ? t.catchLog.saving : isSr ? 'Sačuvaj mamac / prihranu' : 'Save Bait'}
                </button>
              </div>
            </form>
          )}

          {/* Customizable Category Filter Bar for Mamci i prihrana */}
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Kategorije mamaca i prihrane (tvoja lista):' : 'Bait & groundbait categories (customizable):'}
                </p>
                <p className="text-[11px] text-[#5C6B63]">
                  {isSr
                    ? 'Klikni kategoriju za filter · × briše ponuđenu kategoriju · dodaj svoje (npr. Boile, Peleti, PVA, Dipovi)'
                    : 'Click to filter · × removes category · add your own (e.g. Boilies, Pellets, PVA, Dips)'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {baitCategories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBaitCategories([]);
                      setBaitKindFilter('all');
                    }}
                    className="min-h-[28px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    {isSr ? 'Obriši sve kategorije' : 'Clear all'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBaitCategories(DEFAULT_BAIT_CATEGORIES)}
                  className="min-h-[28px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#47554E] hover:bg-[#EEF2EC] cursor-pointer"
                >
                  {isSr ? 'Vrati podrazumevane' : 'Restore defaults'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBaitKindFilter('all')}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  baitKindFilter === 'all'
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {isSr ? 'Sve' : 'All'} ({baitGear.length})
              </button>
              {baitCategories.map((cat) => {
                const cnt = baitGear.filter((b) => matchesBaitCategory(b, cat)).length;
                const active = baitKindFilter === cat.id;
                const label = getBaitCategoryLabel(cat);
                return (
                  <div
                    key={cat.id}
                    className={`inline-flex items-stretch overflow-hidden rounded-lg border transition-colors ${
                      active
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:border-[#134E3A]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setBaitKindFilter(cat.id)}
                      className="min-h-[34px] px-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {label} ({cnt})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveBaitCategory(cat.id)}
                      title={isSr ? 'Obriši ovu kategoriju iz liste' : 'Remove category'}
                      aria-label={isSr ? `Obriši kategoriju ${label}` : `Remove category ${label}`}
                      className={`inline-flex items-center justify-center border-l px-1.5 cursor-pointer transition-colors ${
                        active
                          ? 'border-white/25 text-white/80 hover:bg-[#991B1B] hover:text-white'
                          : 'border-[#DDE3DA] text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                      }`}
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}

              {baitWaterTagsPresent.length > 0 && (
                <>
                  <span className="mx-1 text-xs text-[#94A39B]">|</span>
                  <button
                    type="button"
                    onClick={() => setBaitWaterFilter('all')}
                    className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      baitWaterFilter === 'all'
                        ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                        : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                    }`}
                  >
                    {isSr ? 'Sve vode' : 'All waters'}
                  </button>
                  {baitWaterTagsPresent.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setBaitWaterFilter(tag)}
                      className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        baitWaterFilter === tag
                          ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                          : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                      }`}
                    >
                      {getWaterCategoryLabel(tag, isSr)}
                    </button>
                  ))}
                </>
              )}
            </div>

            <form
              onSubmit={handleAddBaitCategory}
              className="flex flex-col gap-2 border-t border-[#EEF2EC] pt-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                maxLength={40}
                value={newBaitCategoryInput}
                onChange={(e) => setNewBaitCategoryInput(e.target.value)}
                placeholder={
                  isSr
                    ? 'Dodaj svoju kategoriju (npr. Boile, Peleti, Waftersi, PVA, Dipovi...)'
                    : 'Add custom category (e.g. Boilies, Pellets, Wafters, PVA, Dips...)'
                }
                className="min-h-[34px] min-w-0 flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:bg-white"
              />
              <button
                type="submit"
                disabled={!newBaitCategoryInput.trim()}
                className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Dodaj kategoriju' : 'Add category'}
              </button>
            </form>
          </div>

          {filteredBaitGear.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
              <Fish className="mx-auto h-7 w-7 text-[#B45309]" aria-hidden="true" />
              <p className="text-sm text-[#5C6B63]">
                {baitGear.length === 0
                  ? isSr
                    ? 'Još nemaš unete mamce ni prihranu. Štikliraj bilo koju brzu stavku iznad jednim klikom ili upiši ručno svoje boile, pelete i primamu.'
                    : 'No baits or groundbait added yet. Toggle quick chips above or add manually.'
                  : isSr
                    ? 'Nema stavki za izabrani filter.'
                    : 'No items match this filter.'}
              </p>
              <button
                type="button"
                onClick={() => setShowAddBaitForm(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {isSr ? 'Dodaj mamac / prihranu' : 'Add Bait / Groundbait'}
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredBaitGear.map((item) => {
                const waterLabel = getWaterCategoryLabel(item.waterCategory || 'sve_vode', isSr);
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              item.kind === 'prihrana'
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-[#EEF2EC] text-[#134E3A]'
                            }`}
                          >
                            {getBaitDisplayType(item)}
                          </span>
                          <span className="rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#47554E]">
                            {waterLabel}
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-bold text-[#141E19]">{item.name}</h3>
                        {item.specs && (
                          <p className="text-xs font-medium text-[#134E3A]">{item.specs}</p>
                        )}
                        {item.notes && (
                          <p className="mt-0.5 text-xs text-[#5C6B63]">{item.notes}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {onUpdateGear && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBaitId(item.id);
                              setEditBaitName(item.name);
                              setEditBaitSpecs(item.specs || '');
                              setEditBaitNotes(item.notes || '');
                              setEditBaitCustomType(item.rigSystem || '');
                              const rawTag = (item.waterCategory || 'sve_vode').trim();
                              if (STANDARD_WATER_CAT_SET.has(rawTag)) {
                                setEditBaitWaterTag(rawTag as DefaultGearWaterCategory);
                                setEditBaitCustomWaterTag('');
                              } else {
                                setEditBaitWaterTag('ostalo');
                                setEditBaitCustomWaterTag(rawTag);
                              }
                            }}
                            aria-label={pf.editGearBtn}
                            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#134E3A] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onDeleteGear(item.id)}
                          aria-label={item.name}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {editingBaitId === item.id && onUpdateGear && (
                      <div className="border-t border-[#EEF2EC] pt-2.5 space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={100}
                            value={editBaitName}
                            onChange={(e) => setEditBaitName(e.target.value)}
                            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                          />
                          <input
                            type="text"
                            maxLength={120}
                            value={editBaitSpecs}
                            onChange={(e) => setEditBaitSpecs(e.target.value)}
                            placeholder={isSr ? 'Količina / aroma / dimenzija' : 'Qty / flavor / size'}
                            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <select
                            value={editBaitWaterTag}
                            onChange={(e) =>
                              setEditBaitWaterTag(e.target.value as DefaultGearWaterCategory)
                            }
                            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold"
                          >
                            {BAIT_WATER_TAG_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {isSr ? opt.sr : opt.en}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            maxLength={80}
                            value={editBaitCustomType}
                            onChange={(e) => setEditBaitCustomType(e.target.value)}
                            placeholder={isSr ? 'Prilagođena vrsta (opc.)' : 'Custom type (opt.)'}
                            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                          />
                        </div>
                        {editBaitWaterTag === 'ostalo' && (
                          <input
                            type="text"
                            maxLength={40}
                            value={editBaitCustomWaterTag}
                            onChange={(e) => setEditBaitCustomWaterTag(e.target.value)}
                            placeholder={isSr ? 'Upiši za koju vodu...' : 'Custom water tag...'}
                            className="min-h-[36px] w-full rounded-lg border border-[#134E3A]/40 bg-white px-2.5 text-xs"
                          />
                        )}
                        <input
                          type="text"
                          maxLength={300}
                          value={editBaitNotes}
                          onChange={(e) => setEditBaitNotes(e.target.value)}
                          placeholder={t.catchLog.notesPlaceholder}
                          className="min-h-[36px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={baitSaving || !editBaitName.trim()}
                            onClick={() => void handleSaveBaitEdit(item.id)}
                            className="min-h-[34px] rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white cursor-pointer"
                          >
                            {t.catchLog.saveGearBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingBaitId(null)}
                            className="min-h-[34px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] cursor-pointer"
                          >
                            {pf.cancelBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
