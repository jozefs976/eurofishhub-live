import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CloudRain,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  Fish,
  Layers,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Tent,
  Trash2,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  CatchEntry,
  ChecklistItem,
  FeedingLog,
  FishingLicense,
  GearItem,
  WeatherSnapshot,
} from '../types/fishing';

export type PreTripCategory = 'rods' | 'baits' | 'docs_weather' | 'camp' | 'other';
export type PreTripStyle =
  | 'commercial'
  | 'competition'
  | 'carp'
  | 'feeder'
  | 'spin'
  | 'float'
  | 'night'
  | 'general'
  | 'other';
export type PreTripSource =
  | 'gear'
  | 'bait_gear'
  | 'bait'
  | 'license'
  | 'weather'
  | 'checklist'
  | 'preset'
  | 'manual';

export interface PreTripItem {
  id: string;
  label: string;
  category: PreTripCategory;
  qty?: string;
  checked: boolean;
  source?: PreTripSource;
  matchKey?: string;
  note?: string;
}

export interface PreTripTemplate {
  id: string;
  name: string;
  style: PreTripStyle;
  targetSpecies?: string;
  items: Array<{
    label: string;
    category: PreTripCategory;
    qty?: string;
    note?: string;
  }>;
  savedAtIso: string;
}

interface PreTripState {
  tripDate: string;
  waterName: string;
  targetSpecies: string;
  style: PreTripStyle;
  customStyleLabel?: string;
  selectedKitId?: string;
  reminderTime: string;
  autoMatchEnabled: boolean;
  notes: string;
  items: PreTripItem[];
  dismissedAutoKeys: string[];
  templates: PreTripTemplate[];
}

interface PreTripChecklistWorkspaceProps {
  gearItems: GearItem[];
  catches: CatchEntry[];
  feedings: FeedingLog[];
  checklist: ChecklistItem[];
  licenses: FishingLicense[];
  weather: WeatherSnapshot | null;
  defaultRiverName: string;
}

const STORAGE_KEY = 'efh_pretrip_checklist_v1';

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function makeItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeTextKey(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

const COMPANION_KINDS = new Set([
  'sator_kamp',
  'rodpod_indikatori',
  'meredov_dusek',
  'stolica_krevet',
  'rasveta_elektronika',
  'camac_prateca',
  'ostala_oprema',
]);

const BAIT_GEAR_KINDS = new Set(['mamac', 'prihrana']);

const STYLE_TO_WATER_CATEGORY: Partial<Record<PreTripStyle, string>> = {
  commercial: 'komercijalna',
  competition: 'takmicenje',
  night: 'nocno',
};

const STYLE_KEYWORDS: Record<PreTripStyle, string[]> = {
  commercial: ['komercijal', 'revir', 'boks', 'jezero', 'saran', 'method', 'boil'],
  competition: ['takmic', 'kup', 'liga', 'sektor', 'fider', 'saran', 'komplet'],
  carp: ['saran', 'carp', 'dubin', 'boil', 'rod', 'spod', 'hair'],
  feeder: ['fider', 'feeder', 'method', 'hranil'],
  spin: ['varal', 'spin', 'dzig', 'jig', 'smud', 'stuk', 'vobler', 'ultralight'],
  float: ['plovak', 'bolonjez', 'match', 'float', 'bela'],
  night: ['noc', 'night', 'som', 'saran'],
  general: [],
  other: [],
};

const QUICK_SPECIES_OPTIONS = [
  'Šaran',
  'Smuđ',
  'Štuka',
  'Som',
  'Deverika',
  'Mrena',
  'Babuška',
  'Bela riba',
  'Pastrmka',
  'Klen',
  'Amur',
];

const SPECIES_SMART_DEFAULTS: Record<
  string,
  { style: PreTripStyle; bait: string; rig: string; rodHint: string }
> = {
  saran: {
    style: 'carp',
    bait: 'Boile (jagoda / scopex) + kuvani kukuruz',
    rig: 'Hair-rig / dlaka, olovo 90-110g, predvez pletenica',
    rodHint: 'Šaranski štapovi 3.6m 3lb + rod-pod',
  },
  amur: {
    style: 'carp',
    bait: 'Kuvani kukuruz / tigrov orah + pop-up',
    rig: 'Podignuti mamac na dlaku, jaka udica #4',
    rodHint: 'Šaranski komplet 3.6m + veliki meredov',
  },
  smud: {
    style: 'spin',
    bait: 'Silikonci / šedovi 8-12cm + vobleri za noć',
    rig: 'Džig glave 10-24g + fluorokarbon predvez 0.30',
    rodHint: 'Varaličarski štap 2.4-2.7m (15-50g)',
  },
  stuka: {
    style: 'spin',
    bait: 'Kašike, vobleri, silikonci 12-16cm',
    rig: 'Čelična ili titanijumska sajlica + jake kopče',
    rodHint: 'Varaličarski štap 2.4m (20-60g) + pean',
  },
  som: {
    style: 'night',
    bait: 'Durdubak / velika glista / keder / pileća džigerica',
    rig: 'Jaki klizni sistem, olovo 120-200g, udica 3/0-5/0',
    rodHint: 'Jaki dubinski štapovi 150-300g + jaka mašinica',
  },
  deverika: {
    style: 'feeder',
    bait: 'Crvići + šećerac + tamna fider prihrana',
    rig: 'Kavezna hranilica 40-70g, predvez 0.14, udica #12-#14',
    rodHint: 'Fider štap 3.6m (60-120g)',
  },
  mrena: {
    style: 'feeder',
    bait: 'Crvići, sir, peleti + teža rečna prihrana',
    rig: 'Rečna hranilica sa kandžama 80-120g, predvez 0.18',
    rodHint: 'Heavy feeder štap 3.9m (120-180g)',
  },
  babuska: {
    style: 'feeder',
    bait: 'Crvići, gliste, mini waftersi + slatka prihrana',
    rig: 'Method hranilica 30-50g, kratak predvez 10cm',
    rodHint: 'Method feeder 3.3-3.6m',
  },
  'bela riba': {
    style: 'float',
    bait: 'Pinki, crvići, hleb + praškasta prihrana',
    rig: 'Plovak 2-5g, fina sačma, predvez 0.10-0.12',
    rodHint: 'Bolonjez / meč štap 4-5m',
  },
  pastrmka: {
    style: 'spin',
    bait: 'Leptiri (meps), mali vobleri 4-6cm',
    rig: 'Ultralight kopča, monofil/fluoro 0.18',
    rodHint: 'UL varaličarski štap 1.9-2.1m',
  },
  klen: {
    style: 'spin',
    bait: 'Mali vobleri (kruškice), leptiri, trešnja/skakavac',
    rig: 'Fina kopča, struna 0.08 + fluoro 0.18',
    rodHint: 'Laki varaličarski štap 2.1-2.4m (3-15g)',
  },
};

const QUICK_BAIT_OPTIONS = [
  'Boile (tonuće + pop-up)',
  'Kuvani kukuruz / šećerac',
  'Crvići i pinki',
  'Gliste / durdubak',
  'Fider prihrana + peleti',
  'Kutija varalica (silikonci + vobleri)',
  'PVA mrežice i dipovi',
  'Tigrov orah i partikle',
];

const QUICK_RIG_OPTIONS = [
  'Hair-rig sistemi, predvezi i olova',
  'Hranilice (kavezne + method) i predvezi',
  'Džig glave, kopče i fluorokarbon / sajlice',
  'Plovci raznih gramaža, sačma i udice',
  'Kutija sa sitnim priborom (udice, virble, makaze)',
  'Rezervne špulne sa najlonom / strunom',
];

const QUICK_CAMP_OPTIONS = [
  'Meredov i čuvarka / dušek za ribu',
  'Stolica na rasklapanje i suncobran / šator',
  'Čeona lampa + rezervne baterije + powerbank',
  'Pijaća voda, termos sa kafom i hrana',
  'Kabanica, vodootporne čizme i suva presvlaka',
  'Sprej protiv komaraca i kese za smeće',
];

const STYLE_PRESETS: Record<
  PreTripStyle,
  {
    sr: string;
    en: string;
    items: Array<{ labelSr: string; labelEn: string; category: PreTripCategory; qty?: string }>;
  }
> = {
  commercial: {
    sr: 'Komercijalna voda',
    en: 'Commercial Water',
    items: [
      { labelSr: 'Dušek / kadica za ribu i antiseptik (obavezno na komercijalama)', labelEn: 'Unhooking mat / cradle & carp care', category: 'camp' },
      { labelSr: 'Šaranski / method meredov sa sitnim okcima', labelEn: 'Fine-mesh carp/method landing net', category: 'camp' },
      { labelSr: 'Boile, waftersi, method peleti i PVA', labelEn: 'Boilies, wafters, pellets & PVA', category: 'baits' },
      { labelSr: 'Udice bez kontrakuke i rezervni sistemi / predvezi', labelEn: 'Barbless hooks & spare rigs', category: 'rods' },
      { labelSr: 'Gotovina / rezervacija boksa i dnevna dozvola revira', labelEn: 'Peg booking / day ticket fee', category: 'docs_weather' },
    ],
  },
  competition: {
    sr: 'Takmičenje (Takmičarski komplet)',
    en: 'Competition (Match Kit)',
    items: [
      { labelSr: 'Takmičarski kompleti štapova + rezervni štap i rezervni vrhovi', labelEn: 'Match rods + spare rod & quiver tips', category: 'rods', qty: '1 set' },
      { labelSr: 'Gotovi predvezi u penalu + rezervne udice i hranilice/olova po pravilniku', labelEn: 'Pre-tied hooklengths & spare feeders/leads', category: 'rods' },
      { labelSr: 'Takmičarska prihrana, živi mamci, sita i kante sa merom', labelEn: 'Competition groundbait, live bait, riddles & measuring buckets', category: 'baits' },
      { labelSr: 'Takmičarska knjižica, lična karta i potvrda kotizacije', labelEn: 'Competition card, ID & entry confirmation', category: 'docs_weather' },
      { labelSr: 'Duple čuvarke / merne vreće po pravilniku kupa', labelEn: 'Regulation keepnets / weigh slings', category: 'camp', qty: '2 kom' },
      { labelSr: 'Marker štap / brojač / štoperica i peškir za ruke', labelEn: 'Marker rod, counter, timer & hand towel', category: 'camp' },
    ],
  },
  carp: {
    sr: 'Šaran / Dubinka',
    en: 'Carp / Ledgering',
    items: [
      { labelSr: 'Rod-pod / držači i indikatori trzaja', labelEn: 'Rod pod / banksticks & bite alarms', category: 'rods', qty: '1 set' },
      { labelSr: 'Rezervni sistemi, predvezi i olova', labelEn: 'Spare rigs, hooklinks & leads', category: 'rods', qty: '1 kutija' },
      { labelSr: 'Boile (tonuće + pop-up)', labelEn: 'Boilies (bottom + pop-up)', category: 'baits', qty: '1-2 kg' },
      { labelSr: 'Kuvani kukuruz / tigrov orah / peleti', labelEn: 'Cooked corn / tiger nuts / pellets', category: 'baits', qty: '1 kg' },
      { labelSr: 'PVA mrežice / kese i dipovi', labelEn: 'PVA mesh / bags & dips', category: 'baits' },
      { labelSr: 'Kobra ili raketa (Spomb) za prihranu', labelEn: 'Throwing stick or Spomb', category: 'baits' },
      { labelSr: 'Šaranski meredov i dušek za ribu (unhooking mat)', labelEn: 'Carp landing net & unhooking mat', category: 'camp' },
      { labelSr: 'Kanta za vodu i antiseptik za ribu', labelEn: 'Water bucket & carp care', category: 'camp' },
    ],
  },
  feeder: {
    sr: 'Fider',
    en: 'Feeder',
    items: [
      { labelSr: 'Hranilice (kavezne + method) raznih težina', labelEn: 'Cage & method feeders (assorted weights)', category: 'rods', qty: '6-8 kom' },
      { labelSr: 'Rezervni fider vrhovi i gotovi predvezi', labelEn: 'Spare quiver tips & tied hooklengths', category: 'rods' },
      { labelSr: 'Prihrana za fider + sita i kanta za mešanje', labelEn: 'Feeder groundbait + riddle & mixing bucket', category: 'baits', qty: '2 kg' },
      { labelSr: 'Crvići / gliste / šećerac / mini waftersi', labelEn: 'Maggots / worms / sweetcorn / mini wafters', category: 'baits' },
      { labelSr: 'Fider stolica sa držačem i tacnom', labelEn: 'Feeder chair with feeder arm & side tray', category: 'camp' },
      { labelSr: 'Meredov sa dugom drškom i čuvarka', labelEn: 'Long-handle landing net & keepnet', category: 'camp' },
    ],
  },
  spin: {
    sr: 'Varaličarenje',
    en: 'Spinning / Lure',
    items: [
      { labelSr: 'Kutija sa varalicama (vobleri, silikonci, glavinjare)', labelEn: 'Lure box (crankbaits, soft plastics, spoons)', category: 'baits', qty: '1-2 kutije' },
      { labelSr: 'Džig glave, kopče i fluorokarbon / čelične sajlice', labelEn: 'Jig heads, snaps & fluorocarbon / wire leaders', category: 'rods' },
      { labelSr: 'Pean / klešta za vađenje udica i otvarač čeljusti', labelEn: 'Unhooking pliers & forceps', category: 'rods' },
      { labelSr: 'Polarizacione naočare', labelEn: 'Polarized sunglasses', category: 'docs_weather' },
      { labelSr: 'Lagani ranac / torbica za pojas i sklopivi meredov', labelEn: 'Light sling pack & folding net', category: 'camp' },
    ],
  },
  float: {
    sr: 'Plovak',
    en: 'Float / Match',
    items: [
      { labelSr: 'Plovci raznih gramaža, sačma i dubinomer', labelEn: 'Floats (assorted), split shot & plummet', category: 'rods' },
      { labelSr: 'Rezervni predvezi i sitne udice', labelEn: 'Spare hooklengths & fine hooks', category: 'rods' },
      { labelSr: 'Crvići, pinki, gliste, kukuruz i hleb', labelEn: 'Maggots, pinkies, worms, corn & bread', category: 'baits' },
      { labelSr: 'Praškasta prihrana + kanta', labelEn: 'Groundbait + mixing bucket', category: 'baits', qty: '1-2 kg' },
      { labelSr: 'Meredov, čuvarka i izvlakač udica', labelEn: 'Landing net, keepnet & disgorger', category: 'camp' },
    ],
  },
  night: {
    sr: 'Noćno pecanje',
    en: 'Night Fishing',
    items: [
      { labelSr: 'Čeona lampa + rezervne baterije / kabl za punjenje', labelEn: 'Headlamp + spare batteries / charging cable', category: 'docs_weather', qty: '2 kom' },
      { labelSr: 'Svetleće ampule (starlight) i kamp rasveta', labelEn: 'Glow sticks & camp lantern', category: 'rods' },
      { labelSr: 'Šator / bivi, vreća za spavanje i topla jakna', labelEn: 'Bivvy / tent, sleeping bag & warm jacket', category: 'camp' },
      { labelSr: 'Powerbank (napunjen 100%)', labelEn: 'Powerbank (100% charged)', category: 'docs_weather' },
      { labelSr: 'Sprej protiv komaraca i krpelja', labelEn: 'Mosquito & tick repellent', category: 'camp' },
      { labelSr: 'Termos sa toplim napitkom i hrana za noć', labelEn: 'Thermos with hot drink & night food', category: 'camp' },
    ],
  },
  general: {
    sr: 'Opšti izlazak',
    en: 'General Trip',
    items: [
      { labelSr: 'Kutija sa sitnim priborom (udice, olova, virble, makaze)', labelEn: 'Tackle box (hooks, weights, swivels, scissors)', category: 'rods' },
      { labelSr: 'Meredov i vaga / metar za merenje ulova', labelEn: 'Landing net & scale / tape measure', category: 'camp' },
      { labelSr: 'Stolica na rasklapanje', labelEn: 'Folding chair', category: 'camp' },
      { labelSr: 'Pijaća voda, užina i kese za smeće', labelEn: 'Drinking water, snacks & trash bags', category: 'camp' },
    ],
  },
  other: {
    sr: 'Ostalo (upiši ručno)',
    en: 'Other (custom)',
    items: [
      { labelSr: 'Kutija sa sitnim priborom (udice, olova, virble, makaze)', labelEn: 'Tackle box (hooks, weights, swivels, scissors)', category: 'rods' },
      { labelSr: 'Pijaća voda, užina i kese za smeće', labelEn: 'Drinking water, snacks & trash bags', category: 'camp' },
    ],
  },
};

const CATEGORY_ORDER: PreTripCategory[] = ['rods', 'baits', 'docs_weather', 'camp', 'other'];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below when Permissions-Policy blocks navigator.clipboard inside iframe
  }
  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(ta);
    return copied;
  } catch {
    return false;
  }
}

function downloadBlobFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const PreTripChecklistWorkspace: React.FC<PreTripChecklistWorkspaceProps> = ({
  gearItems,
  catches,
  feedings,
  checklist,
  licenses,
  weather,
  defaultRiverName,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const [state, setState] = useState<PreTripState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PreTripState>;
        if (parsed && Array.isArray(parsed.items)) {
          return {
            tripDate: parsed.tripDate || getTomorrowIso(),
            waterName: parsed.waterName || defaultRiverName || '',
            targetSpecies: parsed.targetSpecies || '',
            style: parsed.style && STYLE_PRESETS[parsed.style] ? parsed.style : 'commercial',
            customStyleLabel: parsed.customStyleLabel || '',
            selectedKitId: parsed.selectedKitId || '',
            reminderTime: parsed.reminderTime || '20:00',
            autoMatchEnabled: parsed.autoMatchEnabled !== false,
            notes: parsed.notes || '',
            items: parsed.items,
            dismissedAutoKeys: Array.isArray(parsed.dismissedAutoKeys)
              ? parsed.dismissedAutoKeys
              : [],
            templates: Array.isArray(parsed.templates) ? parsed.templates : [],
          };
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return {
      tripDate: getTomorrowIso(),
      waterName: defaultRiverName || '',
      targetSpecies: '',
      style: 'commercial',
      customStyleLabel: '',
      selectedKitId: '',
      reminderTime: '20:00',
      autoMatchEnabled: true,
      notes: '',
      items: [],
      dismissedAutoKeys: [],
      templates: [],
    };
  });

  // OPEN DOPUNA WINDOW: dropdown + free-text slots that auto-fill when anything matches!
  const [fillRod, setFillRod] = useState('');
  const [fillBait, setFillBait] = useState('');
  const [fillRig, setFillRig] = useState('');
  const [fillCamp, setFillCamp] = useState('');
  const [freeAddLabel, setFreeAddLabel] = useState('');
  const [freeAddQty, setFreeAddQty] = useState('');
  const [freeAddCategory, setFreeAddCategory] = useState<PreTripCategory>('other');

  // Per-category open inline draft inputs so every category is always open & ready to type into
  const [catDrafts, setCatDrafts] = useState<Record<PreTripCategory, { label: string; qty: string }>>({
    rods: { label: '', qty: '' },
    baits: { label: '', qty: '' },
    docs_weather: { label: '', qty: '' },
    camp: { label: '', qty: '' },
    other: { label: '', qty: '' },
  });
  const [filterPendingOnly, setFilterPendingOnly] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [showTemplateSave, setShowTemplateSave] = useState(false);
  const [activeExportPanel, setActiveExportPanel] = useState<'share' | 'print' | null>(null);
  const [shareText, setShareText] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [printNotice, setPrintNotice] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  useEffect(() => {
    const handleReload = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PreTripState>;
        if (parsed && Array.isArray(parsed.items)) {
          setState({
            tripDate: parsed.tripDate || getTomorrowIso(),
            waterName: parsed.waterName || defaultRiverName || '',
            targetSpecies: parsed.targetSpecies || '',
            style: parsed.style && STYLE_PRESETS[parsed.style] ? parsed.style : 'commercial',
            customStyleLabel: parsed.customStyleLabel || '',
            selectedKitId: parsed.selectedKitId || '',
            reminderTime: parsed.reminderTime || '20:00',
            autoMatchEnabled: parsed.autoMatchEnabled !== false,
            notes: parsed.notes || '',
            items: parsed.items,
            dismissedAutoKeys: Array.isArray(parsed.dismissedAutoKeys)
              ? parsed.dismissedAutoKeys
              : [],
            templates: Array.isArray(parsed.templates) ? parsed.templates : [],
          });
        }
      } catch {
        // ignore corrupted storage
      }
    };
    window.addEventListener('efh:diary-backup-imported', handleReload);
    return () => window.removeEventListener('efh:diary-backup-imported', handleReload);
  }, [defaultRiverName]);

  // Known rivers/waters from diary + active river for dropdown selection
  const knownWaters = useMemo(() => {
    const set = new Set<string>();
    if (defaultRiverName?.trim()) set.add(defaultRiverName.trim());
    gearItems.forEach((g) => {
      if (g.river?.trim()) set.add(g.river.trim());
    });
    feedings.forEach((f) => {
      if (f.river?.trim()) set.add(f.river.trim());
    });
    catches.forEach((c) => {
      if (c.locationName?.trim()) set.add(c.locationName.trim());
    });
    ['Dunav', 'Sava', 'Tisa', 'Velika Morava', 'Drina', 'Kanal DTD'].forEach((w) => set.add(w));
    return Array.from(set).slice(0, 14);
  }, [defaultRiverName, gearItems, feedings, catches]);

  // Dropdown options for saved rods/gear + proven baits
  const rodOptions = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    for (const g of gearItems) {
      if (COMPANION_KINDS.has(g.kind) || BAIT_GEAR_KINDS.has(g.kind)) continue;
      const label = [g.name, g.rod].filter(Boolean).join(' · ');
      const k = normalizeTextKey(label);
      if (k && !seen.has(k)) {
        seen.add(k);
        list.push(label);
      }
    }
    [
      'Šaranski štapovi 3.6m 3lb + rod-pod',
      'Fider štap 3.6m (60-120g) + mašinica',
      'Varaličarski štap 2.4-2.7m + pletenica',
      'Bolonjez / plovkaroški komplet 5m',
      'Dubinski štapovi za soma 150-300g',
    ].forEach((s) => {
      const k = normalizeTextKey(s);
      if (!seen.has(k)) {
        seen.add(k);
        list.push(s);
      }
    });
    return list;
  }, [gearItems]);

  const savedWaterKits = useMemo(
    () => gearItems.filter((g) => g.kind === 'komplet'),
    [gearItems]
  );

  const savedCompanionGear = useMemo(
    () => gearItems.filter((g) => COMPANION_KINDS.has(g.kind)),
    [gearItems]
  );

  const savedBaitsAndFeed = useMemo(
    () => gearItems.filter((g) => BAIT_GEAR_KINDS.has(g.kind)),
    [gearItems]
  );

  const baitOptions = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    for (const b of savedBaitsAndFeed) {
      const lbl = b.specs ? `${b.name} (${b.specs})` : b.name;
      const k = normalizeTextKey(lbl);
      if (k && !seen.has(k)) {
        seen.add(k);
        list.push(lbl);
      }
    }
    for (const f of feedings) {
      if (f.baitMix?.trim()) {
        const k = normalizeTextKey(f.baitMix);
        if (!seen.has(k)) {
          seen.add(k);
          list.push(f.baitMix.trim());
        }
      }
    }
    for (const c of catches) {
      if (c.baitUsed?.trim()) {
        const k = normalizeTextKey(c.baitUsed);
        if (!seen.has(k)) {
          seen.add(k);
          list.push(c.baitUsed.trim());
        }
      }
    }
    for (const q of QUICK_BAIT_OPTIONS) {
      const k = normalizeTextKey(q);
      if (!seen.has(k)) {
        seen.add(k);
        list.push(q);
      }
    }
    return list;
  }, [savedBaitsAndFeed, feedings, catches]);

  // Helper: Auto-fill matching dopuna windows from Kompleti za vodu + Moja oprema + Mamci i prihrana
  const autoFillMatchingWindows = (
    nextWater: string,
    nextSpecies: string,
    nextStyle: PreTripStyle,
    explicitKitId?: string
  ) => {
    const waterKey = normalizeTextKey(nextWater);
    const spKey = normalizeTextKey(nextSpecies);
    const spDefault = SPECIES_SMART_DEFAULTS[spKey];
    const targetWaterCat = STYLE_TO_WATER_CATEGORY[nextStyle];

    const matchedKit =
      (explicitKitId ? savedWaterKits.find((k) => k.id === explicitKitId) : undefined) ||
      savedWaterKits.find((k) => targetWaterCat && k.waterCategory === targetWaterCat) ||
      savedWaterKits.find((k) => {
        const hay = normalizeTextKey([k.name, k.river, k.rod, k.rigSystem, k.notes].filter(Boolean).join(' '));
        return (
          (waterKey && k.river && normalizeTextKey(k.river).includes(waterKey)) ||
          (spKey && hay.includes(spKey)) ||
          STYLE_KEYWORDS[nextStyle].some((kw) => hay.includes(kw))
        );
      }) ||
      gearItems.find((g) => {
        if (COMPANION_KINDS.has(g.kind) || BAIT_GEAR_KINDS.has(g.kind)) return false;
        const hay = normalizeTextKey([g.name, g.river, g.rod, g.rigSystem, g.notes].filter(Boolean).join(' '));
        return (
          (spKey && hay.includes(spKey)) ||
          (waterKey && g.river && normalizeTextKey(g.river).includes(waterKey)) ||
          STYLE_KEYWORDS[nextStyle].some((kw) => hay.includes(kw))
        );
      });

    if (matchedKit) {
      setFillRod([matchedKit.name, matchedKit.rod, matchedKit.reel].filter(Boolean).join(' · '));
      const rigParts = [matchedKit.mainLine, matchedKit.leader, matchedKit.hook, matchedKit.rigSystem]
        .filter(Boolean)
        .join(' · ');
      if (rigParts) setFillRig(rigParts);
    } else if (spDefault) {
      setFillRod(spDefault.rodHint);
    }

    if (savedCompanionGear.length > 0) {
      setFillCamp(
        savedCompanionGear
          .slice(0, 3)
          .map((g) => g.name)
          .join(', ')
      );
    }

    // Prefer dedicated "Mamci i prihrana" section first for fillBait
    const matchingSavedBaits = savedBaitsAndFeed.filter((b) => {
      const cat = (b.waterCategory || 'sve_vode').trim();
      if (!cat || cat === 'sve_vode') return true;
      if (targetWaterCat && cat === targetWaterCat) return true;
      if (waterKey && normalizeTextKey(cat).includes(waterKey)) return true;
      return false;
    });
    if (matchingSavedBaits.length > 0) {
      setFillBait(
        matchingSavedBaits
          .slice(0, 3)
          .map((b) => (b.specs ? `${b.name} (${b.specs})` : b.name))
          .join(', ')
      );
    } else {
      const matchedCatch = catches.find((c) => {
        if (!c.baitUsed?.trim()) return false;
        const spOk = spKey && normalizeTextKey(c.species || '').includes(spKey);
        const wOk = waterKey && normalizeTextKey(c.locationName || '').includes(waterKey);
        return spOk || wOk;
      });
      const matchedFeed = feedings.find((f) => {
        if (!f.baitMix?.trim()) return false;
        return waterKey && normalizeTextKey(f.river || '').includes(waterKey);
      });
      if (matchedCatch?.baitUsed) {
        setFillBait(matchedCatch.baitUsed.trim());
      } else if (matchedFeed?.baitMix) {
        setFillBait(matchedFeed.baitMix.trim());
      } else if (spDefault) {
        setFillBait(spDefault.bait);
      }
    }

    if (spDefault && !matchedKit?.rigSystem && !matchedKit?.hook) {
      setFillRig(spDefault.rig);
    }
  };

  const handleWaterChange = (val: string) => {
    setState((prev) => ({ ...prev, waterName: val }));
    autoFillMatchingWindows(val, state.targetSpecies, state.style, state.selectedKitId);
  };

  const handleSpeciesChange = (val: string) => {
    const spKey = normalizeTextKey(val);
    const spDefault = SPECIES_SMART_DEFAULTS[spKey];
    const resolvedStyle = spDefault ? spDefault.style : state.style;
    setState((prev) => ({
      ...prev,
      targetSpecies: val,
      style: resolvedStyle,
    }));
    autoFillMatchingWindows(state.waterName, val, resolvedStyle, state.selectedKitId);
  };

  const handleStyleChange = (nextStyle: PreTripStyle) => {
    const targetWaterCat = STYLE_TO_WATER_CATEGORY[nextStyle];
    const matchingKit = savedWaterKits.find(
      (k) => targetWaterCat && k.waterCategory === targetWaterCat
    );
    setState((prev) => ({
      ...prev,
      style: nextStyle,
      selectedKitId: matchingKit ? matchingKit.id : '',
      waterName: matchingKit?.river ? matchingKit.river : prev.waterName,
      autoMatchEnabled: true,
    }));
    autoFillMatchingWindows(
      matchingKit?.river || state.waterName,
      state.targetSpecies,
      nextStyle,
      matchingKit?.id
    );
    setStatusBanner(
      isSr
        ? `Učitan režim „${STYLE_PRESETS[nextStyle].sr}“ — automatski su povučeni podaci iz „Kompleti i oprema“!`
        : `Switched to "${STYLE_PRESETS[nextStyle].en}" — auto-filled from Setups & Gear!`
    );
  };

  const handleSelectSavedKit = (kitId: string) => {
    const kit = savedWaterKits.find((k) => k.id === kitId);
    if (!kit) {
      setState((prev) => ({ ...prev, selectedKitId: '' }));
      return;
    }
    const nextStyle: PreTripStyle =
      kit.waterCategory === 'komercijalna'
        ? 'commercial'
        : kit.waterCategory === 'takmicenje'
          ? 'competition'
          : kit.waterCategory === 'nocno'
            ? 'night'
            : state.style;
    setState((prev) => ({
      ...prev,
      selectedKitId: kit.id,
      style: nextStyle,
      waterName: kit.river || prev.waterName,
      autoMatchEnabled: true,
    }));
    autoFillMatchingWindows(kit.river || state.waterName, state.targetSpecies, nextStyle, kit.id);
    setStatusBanner(
      isSr
        ? `Komplet „${kit.name}“, tvoja prateća oprema i mamci/prihrana su automatski popunili listu — samo štikliraj spakovano!`
        : `Setup "${kit.name}", bankside gear, and baits auto-populated your list!`
    );
  };

  const handleFillRodChange = (val: string) => {
    setFillRod(val);
    const valKey = normalizeTextKey(val);
    const matched = gearItems.find((g) => {
      const lbl = normalizeTextKey([g.name, g.rod].filter(Boolean).join(' · '));
      return lbl === valKey || normalizeTextKey(g.name) === valKey;
    });
    if (matched) {
      if (matched.river) {
        setState((prev) => ({ ...prev, waterName: matched.river || prev.waterName }));
      }
      if (matched.rigSystem) {
        setFillRig(matched.rigSystem);
      }
      if (matched.bait) {
        setFillBait(matched.bait);
      }
    }
  };

  // Weather-smart suggestions
  const weatherSuggestions = useMemo(() => {
    const list: Array<{ label: string; note: string; key: string }> = [];
    if (!weather) return list;
    const labelLow = (weather.weatherLabel || '').toLowerCase();
    const precipMm = weather.precipitationMm ?? 0;
    const hasRain =
      precipMm > 0.2 ||
      labelLow.includes('kiš') ||
      labelLow.includes('rain') ||
      labelLow.includes('pljus') ||
      labelLow.includes('storm') ||
      labelLow.includes('olu');
    if (hasRain) {
      list.push({
        key: 'weather:rain',
        label: isSr
          ? 'Kabanica, vodootporne čizme i suva presvlaka'
          : 'Raincoat, waterproof boots & dry change of clothes',
        note: isSr
          ? `Prognoza: ${weather.weatherLabel}${precipMm > 0 ? ` (${precipMm} mm)` : ''}`
          : `Forecast: ${weather.weatherLabel}`,
      });
    }
    if (weather.windKmh >= 18) {
      list.push({
        key: 'weather:wind',
        label: isSr
          ? 'Vetrovka, teža olova i dodatni držači za vetar'
          : 'Windbreaker, heavier leads & sturdy banksticks',
        note: isSr
          ? `Vetar: ${Math.round(weather.windKmh)} km/h`
          : `Wind: ${Math.round(weather.windKmh)} km/h`,
      });
    }
    if (weather.tempC <= 10) {
      list.push({
        key: 'weather:cold',
        label: isSr
          ? 'Termo odelo, kapa, rukavice i termos'
          : 'Thermal layer, beanie, gloves & thermos',
        note: isSr
          ? `Temperatura: ${Math.round(weather.tempC)}°C`
          : `Temp: ${Math.round(weather.tempC)}°C`,
      });
    } else if (weather.tempC >= 24) {
      list.push({
        key: 'weather:warm',
        label: isSr
          ? 'Kačket, krema za sunce i minimum 2L pijaće vode'
          : 'Cap, sunscreen & at least 2L drinking water',
        note: isSr
          ? `Toplo vreme: ${Math.round(weather.tempC)}°C`
          : `Warm: ${Math.round(weather.tempC)}°C`,
      });
    }
    return list;
  }, [weather, isSr]);

  // Active license summary
  const activeLicense = useMemo(() => {
    if (!licenses || licenses.length === 0) return null;
    return [...licenses].sort((a, b) => (b.validUntil || '').localeCompare(a.validUntil || ''))[0];
  }, [licenses]);

  // Compute live auto-matched items whenever water, targetSpecies, style, or app data changes
  const matchedAutoItems = useMemo(() => {
    const waterKey = normalizeTextKey(state.waterName || defaultRiverName || '');
    const speciesKey = normalizeTextKey(state.targetSpecies || '');
    const styleWords = STYLE_KEYWORDS[state.style] || [];

    const out: Array<Omit<PreTripItem, 'id' | 'checked'>> = [];
    const seenLabels = new Set<string>();

    const addUnique = (entry: Omit<PreTripItem, 'id' | 'checked'>) => {
      const k = normalizeTextKey(entry.label);
      if (!k || seenLabels.has(k)) return;
      seenLabels.add(k);
      out.push(entry);
    };

    // 1A. Auto-pull ALL tackle from matching "Kompleti za vodu" (štapovi, mašinice, najlon, predvez, udice, sistem)
    const targetWaterCat = STYLE_TO_WATER_CATEGORY[state.style];
    const customStyleKey =
      state.style === 'other' && state.customStyleLabel?.trim()
        ? normalizeTextKey(state.customStyleLabel)
        : '';

    const kitsToPull = (() => {
      if (state.selectedKitId) {
        const exact = savedWaterKits.find((k) => k.id === state.selectedKitId);
        if (exact) return [exact];
      }
      const byCat = targetWaterCat
        ? savedWaterKits.filter((k) => k.waterCategory === targetWaterCat)
        : customStyleKey
          ? savedWaterKits.filter((k) =>
              normalizeTextKey([k.waterCategory, k.name, k.river].filter(Boolean).join(' ')).includes(
                customStyleKey
              )
            )
          : [];
      if (byCat.length > 0) return byCat;

      const byScore = savedWaterKits.filter((k) => {
        const hay = normalizeTextKey(
          [k.name, k.river, k.waterCategory, k.rod, k.reel, k.rigSystem, k.notes].filter(Boolean).join(' ')
        );
        return (
          (waterKey && k.river && normalizeTextKey(k.river).includes(waterKey)) ||
          (speciesKey && hay.includes(speciesKey)) ||
          styleWords.some((w) => hay.includes(w))
        );
      });
      return byScore.length > 0 ? byScore : savedWaterKits.slice(0, 2);
    })();

    for (const kit of kitsToPull) {
      if (kit.rod) {
        addUnique({
          label: `${isSr ? 'Štapovi' : 'Rods'}: ${kit.rod}`,
          category: 'rods',
          source: 'gear',
          matchKey: `gear:${kit.id}:rod`,
          note: `${isSr ? 'Komplet' : 'Setup'}: ${kit.name}`,
        });
      }
      if (kit.reel) {
        addUnique({
          label: `${isSr ? 'Mašinice' : 'Reels'}: ${kit.reel}`,
          category: 'rods',
          source: 'gear',
          matchKey: `gear:${kit.id}:reel`,
          note: `${isSr ? 'Komplet' : 'Setup'}: ${kit.name}`,
        });
      }
      const lineRigParts = [kit.mainLine, kit.leader, kit.hook, kit.rigSystem].filter(Boolean);
      if (lineRigParts.length > 0) {
        addUnique({
          label: `${isSr ? 'Najlon / predvez / udice' : 'Line / Leader / Hooks'}: ${lineRigParts.join(' · ')}`,
          category: 'rods',
          source: 'gear',
          matchKey: `gear:${kit.id}:rig`,
          note: `${isSr ? 'Komplet' : 'Setup'}: ${kit.name}`,
        });
      }
      if (!kit.rod && !kit.reel && lineRigParts.length === 0) {
        addUnique({
          label: kit.name,
          category: 'rods',
          source: 'gear',
          matchKey: `gear:${kit.id}`,
          note: kit.river || undefined,
        });
      }
    }

    // 1B. Auto-pull ALL bankside/companion items from "Moja oprema" (šator, rod-pod, meredov, kadica, stolica, lampa...)
    for (const comp of savedCompanionGear) {
      addUnique({
        label: comp.specs ? `${comp.name} (${comp.specs})` : comp.name,
        category: comp.kind === 'rodpod_indikatori' ? 'rods' : 'camp',
        source: 'gear',
        matchKey: `gear:${comp.id}`,
        note: comp.notes || (isSr ? 'Iz Moje opreme (prateća oprema)' : 'From My Bankside Gear'),
      });
    }

    // 1C. Auto-pull ALL matching items from dedicated 3rd section "Mamci i prihrana"
    const baitsToPull = (() => {
      if (savedBaitsAndFeed.length === 0) return [];
      const matched = savedBaitsAndFeed.filter((b) => {
        const tag = (b.waterCategory || 'sve_vode').trim();
        if (!tag || tag === 'sve_vode') return true;
        if (targetWaterCat && tag === targetWaterCat) return true;
        const normTag = normalizeTextKey(tag);
        if (customStyleKey && normTag.includes(customStyleKey)) return true;
        if (waterKey && normTag.includes(waterKey)) return true;
        if (styleWords.some((w) => normTag.includes(w))) return true;
        return false;
      });
      return matched.length > 0 ? matched : savedBaitsAndFeed;
    })();

    for (const baitItem of baitsToPull) {
      addUnique({
        label: baitItem.specs ? `${baitItem.name} (${baitItem.specs})` : baitItem.name,
        category: 'baits',
        source: 'bait_gear',
        matchKey: `bait_gear:${baitItem.id}`,
        note:
          baitItem.notes ||
          (baitItem.rigSystem
            ? `${baitItem.rigSystem} · ${isSr ? 'Iz Mamci i prihrana' : 'From Baits & Groundbait'}`
            : isSr
              ? 'Iz Mamci i prihrana'
              : 'From Baits & Groundbait'),
      });
    }

    // 1D. Also include any legacy individual tackle items if no water kit was created yet
    if (kitsToPull.length === 0) {
      const legacyGear = gearItems.filter(
        (g) => g.kind !== 'komplet' && !COMPANION_KINDS.has(g.kind) && !BAIT_GEAR_KINDS.has(g.kind)
      );
      for (const g of legacyGear.slice(0, 6)) {
        addUnique({
          label: g.specs ? `${g.name} (${g.specs})` : g.name,
          category: 'rods',
          source: 'gear',
          matchKey: `gear:${g.id}`,
          note: isSr ? 'Sačuvana oprema' : 'Saved gear',
        });
      }
    }

    // 2. Auto-match Baits & Feeding mixes from catches + feedings
    const baitCandidates: Array<{
      label: string;
      note: string;
      score: number;
      key: string;
    }> = [];

    for (const f of feedings) {
      const mix = (f.baitMix || '').trim();
      if (!mix) continue;
      const riverMatch = waterKey && normalizeTextKey(f.river || '').includes(waterKey);
      const score = riverMatch ? 3 : 1;
      baitCandidates.push({
        label: mix,
        key: `bait:feed:${normalizeTextKey(mix)}`,
        score,
        note: riverMatch
          ? isSr
            ? `Poklopljena prihrana za ${f.river}`
            : `Matched feeding for ${f.river}`
          : isSr
            ? `Prihrana iz dnevnika (${f.river || 'opšte'})`
            : `Diary feeding (${f.river || 'general'})`,
      });
    }

    for (const c of catches) {
      const bait = (c.baitUsed || '').trim();
      if (!bait) continue;
      const loc = c.locationName || '';
      const riverMatch = waterKey && normalizeTextKey(loc).includes(waterKey);
      const spMatch = speciesKey && normalizeTextKey(c.species || '').includes(speciesKey);
      const score = (riverMatch ? 3 : 0) + (spMatch ? 3 : 0) + 1;
      const reasons: string[] = [];
      if (spMatch) reasons.push(c.species);
      if (riverMatch && loc) reasons.push(loc);
      baitCandidates.push({
        label: bait,
        key: `bait:catch:${normalizeTextKey(bait)}`,
        score,
        note:
          reasons.length > 0
            ? isSr
              ? `Poklopljen mamac (${reasons.join(' · ')})`
              : `Matched bait (${reasons.join(' · ')})`
            : isSr
              ? `Dokazan mamac (${c.species}${loc ? ` · ${loc}` : ''})`
              : `Proven bait (${c.species}${loc ? ` · ${loc}` : ''})`,
      });
    }

    baitCandidates
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .forEach((b) => {
        addUnique({
          label: b.label,
          category: 'baits',
          source: 'bait',
          matchKey: b.key,
          note: b.note,
        });
      });

    // 3. Auto-match License
    if (activeLicense) {
      addUnique({
        label: isSr
          ? `Ribolovačka dozvola (${activeLicense.licenseNumber || activeLicense.holderName})`
          : `Fishing license (${activeLicense.licenseNumber || activeLicense.holderName})`,
        category: 'docs_weather',
        source: 'license',
        matchKey: `license:${activeLicense.id}`,
        note: activeLicense.validUntil
          ? `${isSr ? 'Važi do' : 'Valid until'}: ${activeLicense.validUntil}`
          : undefined,
      });
    } else {
      addUnique({
        label: isSr ? 'Ribolovačka dozvola i lična karta' : 'Fishing license & ID card',
        category: 'docs_weather',
        source: 'license',
        matchKey: 'license:default',
      });
    }

    addUnique({
      label: isSr ? 'Napunjen telefon + powerbank + kabl' : 'Charged phone + powerbank + cable',
      category: 'docs_weather',
      source: 'preset',
      matchKey: 'preset:phone',
    });

    // 4. Auto-match Weather tips
    for (const w of weatherSuggestions) {
      addUnique({
        label: w.label,
        category: 'docs_weather',
        source: 'weather',
        matchKey: w.key,
        note: w.note,
      });
    }

    // 5. Auto-match Style preset items
    const preset = STYLE_PRESETS[state.style] || STYLE_PRESETS.general;
    for (const p of preset.items) {
      const label = isSr ? p.labelSr : p.labelEn;
      addUnique({
        label,
        category: p.category,
        qty: p.qty,
        source: 'preset',
        matchKey: `preset:${state.style}:${normalizeTextKey(p.labelSr)}`,
      });
    }

    // 6. Seamlessly migrate & include any existing legacy checklist items so nothing is lost
    for (const c of checklist) {
      addUnique({
        label: c.label,
        category: 'other',
        source: 'checklist',
        matchKey: `checklist:${c.id}`,
        note: isSr ? 'Preneto iz tvoje sačuvane liste' : 'Migrated from your saved list',
      });
    }

    return out;
  }, [
    state.waterName,
    state.targetSpecies,
    state.style,
    state.customStyleLabel,
    state.selectedKitId,
    defaultRiverName,
    gearItems,
    savedWaterKits,
    savedCompanionGear,
    savedBaitsAndFeed,
    feedings,
    catches,
    activeLicense,
    weatherSuggestions,
    checklist,
    isSr,
  ]);

  // LIVE AUTO-SYNC: preserves ALL manual items strictly (never drops or reorders them)
  useEffect(() => {
    if (!state.autoMatchEnabled) return;
    setState((prev) => {
      const dismissedSet = new Set(prev.dismissedAutoKeys);
      const manualItems = prev.items.filter((i) => !i.source || i.source === 'manual');
      const prevAutoByKey = new Map<string, PreTripItem>();
      for (const item of prev.items) {
        if (item.source && item.source !== 'manual') {
          if (item.matchKey) prevAutoByKey.set(item.matchKey, item);
          prevAutoByKey.set(normalizeTextKey(item.label), item);
        }
      }

      const manualLabelSet = new Set(manualItems.map((m) => normalizeTextKey(m.label)));
      const nextAutoItems: PreTripItem[] = [];
      for (const candidate of matchedAutoItems) {
        const mKey = candidate.matchKey || normalizeTextKey(candidate.label);
        if (dismissedSet.has(mKey)) continue;
        if (manualLabelSet.has(normalizeTextKey(candidate.label))) continue;
        const existingAuto =
          prevAutoByKey.get(mKey) ?? prevAutoByKey.get(normalizeTextKey(candidate.label));
        nextAutoItems.push({
          ...candidate,
          id: existingAuto?.id || makeItemId('auto'),
          checked: existingAuto?.checked ?? false,
        });
      }

      const combined = [...manualItems, ...nextAutoItems];
      if (
        combined.length === prev.items.length &&
        combined.every(
          (item, idx) =>
            item.id === prev.items[idx].id &&
            item.label === prev.items[idx].label &&
            item.category === prev.items[idx].category &&
            item.note === prev.items[idx].note &&
            item.checked === prev.items[idx].checked
        )
      ) {
        return prev;
      }
      return { ...prev, items: combined };
    });
  }, [matchedAutoItems, state.autoMatchEnabled]);

  const categoryMeta: Record<
    PreTripCategory,
    { label: string; placeholder: string; icon: React.ReactNode; badgeClass: string }
  > = {
    rods: {
      label: isSr ? 'Štapovi, mašinice i sistemi' : 'Rods, Reels & Rigs',
      placeholder: isSr
        ? 'Slobodno dopiši štap, mašinicu, olovo, sistem...'
        : 'Type rod, reel, rig, leads...',
      icon: <Wrench className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />,
      badgeClass: 'bg-[#EEF2EC] text-[#134E3A]',
    },
    baits: {
      label: isSr ? 'Mamci i prihrana' : 'Baits & Groundbait',
      placeholder: isSr
        ? 'Slobodno dopiši mamac, boile, kukuruz, prihranu...'
        : 'Type bait, boilies, groundbait...',
      icon: <Fish className="h-4 w-4 text-[#B45309]" aria-hidden="true" />,
      badgeClass: 'bg-[#FEF3C7] text-[#92400E]',
    },
    docs_weather: {
      label: isSr ? 'Dozvola, bezbednost i vreme' : 'License, Safety & Weather',
      placeholder: isSr
        ? 'Slobodno dopiši dokument, lampu, kabanicu, odeću...'
        : 'Type license, lamp, rain gear...',
      icon: <FileCheck2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />,
      badgeClass: 'bg-[#DBEAFE] text-[#1E40AF]',
    },
    camp: {
      label: isSr ? 'Kamp, meredov i obala' : 'Camp, Net & Bankside',
      placeholder: isSr
        ? 'Slobodno dopiši meredov, stolicu, šator, hranu, vodu...'
        : 'Type net, chair, tent, food, water...',
      icon: <Tent className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />,
      badgeClass: 'bg-[#CCFBF1] text-[#115E59]',
    },
    other: {
      label: isSr ? 'Ostalo i lične stavke' : 'Other & Personal',
      placeholder: isSr
        ? 'Slobodno dopiši bilo koju ličnu stavku...'
        : 'Type any personal item...',
      icon: <Layers className="h-4 w-4 text-[#47554E]" aria-hidden="true" />,
      badgeClass: 'bg-[#F1F5F2] text-[#36443D]',
    },
  };

  const sourceBadgeText = (src?: PreTripSource): string | null => {
    if (!src || src === 'manual') return isSr ? 'Ručno' : 'Manual';
    if (src === 'gear') return isSr ? 'Iz opreme' : 'From gear';
    if (src === 'bait_gear') return isSr ? 'Mamci i prihrana' : 'Baits & Feed';
    if (src === 'bait') return isSr ? 'Iz dnevnika' : 'From diary';
    if (src === 'license') return isSr ? 'Dozvola' : 'License';
    if (src === 'weather') return isSr ? 'Po prognozi' : 'Weather';
    if (src === 'checklist') return isSr ? 'Sačuvano' : 'Saved';
    if (src === 'preset') return isSr ? 'Stil' : 'Style';
    return null;
  };

  // Reliable manual add helper — NEVER silently fails or gets overwritten
  const addManualItemsBatch = (
    entries: Array<{ label: string; category: PreTripCategory; qty?: string; note?: string }>
  ) => {
    const cleaned = entries
      .map((e) => ({
        label: e.label.trim().slice(0, 120),
        category: e.category,
        qty: e.qty?.trim() ? e.qty.trim().slice(0, 24) : undefined,
        note: e.note?.trim() ? e.note.trim().slice(0, 160) : undefined,
      }))
      .filter((e) => e.label.length > 0);
    if (cleaned.length === 0) return 0;

    setState((prev) => {
      const nextItems = [...prev.items];
      for (const entry of cleaned) {
        const key = normalizeTextKey(entry.label);
        // Remove any auto item with exact same normalized name so manual item cleanly takes precedence
        const idx = nextItems.findIndex((x) => normalizeTextKey(x.label) === key);
        if (idx >= 0) {
          nextItems[idx] = {
            ...nextItems[idx],
            label: entry.label,
            category: entry.category,
            qty: entry.qty || nextItems[idx].qty,
            note: entry.note || nextItems[idx].note,
            source: 'manual',
          };
        } else {
          nextItems.unshift({
            id: makeItemId('man'),
            label: entry.label,
            qty: entry.qty,
            note: entry.note,
            category: entry.category,
            checked: false,
            source: 'manual',
          });
        }
      }
      return { ...prev, items: nextItems };
    });
    return cleaned.length;
  };

  const handleApplyDopunaWindow = (e: React.FormEvent) => {
    e.preventDefault();
    const toAdd: Array<{ label: string; category: PreTripCategory; qty?: string; note?: string }> = [];
    if (fillRod.trim()) toAdd.push({ label: fillRod, category: 'rods', note: isSr ? 'Dodato iz prozora za dopunu' : 'Added from quick fill' });
    if (fillBait.trim()) toAdd.push({ label: fillBait, category: 'baits', note: isSr ? 'Dodato iz prozora za dopunu' : 'Added from quick fill' });
    if (fillRig.trim()) toAdd.push({ label: fillRig, category: 'rods', note: isSr ? 'Sistem / pribor' : 'Rig / tackle' });
    if (fillCamp.trim()) toAdd.push({ label: fillCamp, category: 'camp', note: isSr ? 'Kamp / obala' : 'Camp / bankside' });

    const count = addManualItemsBatch(toAdd);
    if (count > 0) {
      setFillRod('');
      setFillBait('');
      setFillRig('');
      setFillCamp('');
      setStatusBanner(
        isSr
          ? `Ubačeno ${count} ${count === 1 ? 'stavka' : 'stavke/stavki'} iz prozora za dopunu u tvoju listu!`
          : `Added ${count} item(s) from the quick-fill window to your list!`
      );
    } else {
      setStatusBanner(
        isSr
          ? 'Izaberi iz padajućeg menija ili upiši bar jednu stavku u poljima iznad.'
          : 'Pick from a dropdown or type at least one item above.'
      );
    }
  };

  const handleFreeQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = freeAddLabel.trim();
    if (!clean) {
      setStatusBanner(isSr ? 'Upiši naziv stavke koju želiš da dodaš.' : 'Type an item name first.');
      return;
    }
    addManualItemsBatch([
      {
        label: clean,
        qty: freeAddQty,
        category: freeAddCategory,
      },
    ]);
    setFreeAddLabel('');
    setFreeAddQty('');
    setStatusBanner(
      isSr
        ? `Dodato: „${clean}“ u kategoriju „${categoryMeta[freeAddCategory].label}“.`
        : `Added "${clean}" to "${categoryMeta[freeAddCategory].label}".`
    );
  };

  const handleAddInlineItem = (cat: PreTripCategory, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const draft = catDrafts[cat];
    const clean = draft.label.trim();
    if (!clean) {
      setStatusBanner(
        isSr
          ? `Upiši naziv u polje za „${categoryMeta[cat].label}“ pa klikni Dodaj.`
          : `Type an item in "${categoryMeta[cat].label}" then click Add.`
      );
      return;
    }
    addManualItemsBatch([
      {
        label: clean,
        qty: draft.qty,
        category: cat,
      },
    ]);
    setCatDrafts((prev) => ({
      ...prev,
      [cat]: { label: '', qty: '' },
    }));
    setStatusBanner(
      isSr
        ? `Dodato: „${clean}“ (${categoryMeta[cat].label}).`
        : `Added "${clean}" (${categoryMeta[cat].label}).`
    );
  };

  const handleRebuildFullList = () => {
    setState((prev) => ({
      ...prev,
      autoMatchEnabled: true,
      dismissedAutoKeys: [],
      items: [
        ...prev.items.filter((i) => !i.source || i.source === 'manual'),
        ...matchedAutoItems.map((c) => ({
          ...c,
          id: makeItemId('auto'),
          checked: false,
        })),
      ],
    }));
    setStatusBanner(
      isSr
        ? `Lista je osvežena sa svim poklopljenim podacima (${matchedAutoItems.length} automatskih stavki) uz čuvanje tvojih ručnih unosa.`
        : `List refreshed with all matched items (${matchedAutoItems.length}) while preserving your manual entries.`
    );
  };

  const handleToggleItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleDeleteItem = (item: PreTripItem) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== item.id),
      dismissedAutoKeys:
        item.source && item.source !== 'manual' && item.matchKey
          ? Array.from(new Set([...prev.dismissedAutoKeys, item.matchKey]))
          : prev.dismissedAutoKeys,
    }));
  };

  const handleResetChecks = () => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, checked: false })),
    }));
    setStatusBanner(
      isSr
        ? 'Sve kvačice su poništene i spremne za sledeći izlazak.'
        : 'All checkmarks reset for your next trip.'
    );
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = templateName.trim();
    if (!cleanName || state.items.length === 0) return;
    const nextTemplate: PreTripTemplate = {
      id: makeItemId('tpl'),
      name: cleanName.slice(0, 60),
      style: state.style,
      targetSpecies: state.targetSpecies || undefined,
      items: state.items.map((i) => ({
        label: i.label,
        category: i.category,
        qty: i.qty,
        note: i.note,
      })),
      savedAtIso: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      templates: [nextTemplate, ...prev.templates.slice(0, 9)],
    }));
    setTemplateName('');
    setShowTemplateSave(false);
    setStatusBanner(
      isSr ? `Šablon „${nextTemplate.name}“ je sačuvan.` : `Template "${nextTemplate.name}" saved.`
    );
  };

  const handleLoadTemplate = (tpl: PreTripTemplate) => {
    setState((prev) => ({
      ...prev,
      style: tpl.style,
      targetSpecies: tpl.targetSpecies || prev.targetSpecies,
      autoMatchEnabled: false,
      items: tpl.items.map((i) => ({
        id: makeItemId('tplitem'),
        label: i.label,
        category: i.category,
        qty: i.qty,
        note: i.note,
        checked: false,
        source: 'manual',
      })),
    }));
    setStatusBanner(
      isSr
        ? `Učitan šablon „${tpl.name}“. (Uključi „Automatsko poklapanje“ ako želiš da dodaš i nove podatke.)`
        : `Loaded template "${tpl.name}".`
    );
  };

  const handleDeleteTemplate = (tplId: string) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.filter((t) => t.id !== tplId),
    }));
  };

  const getResolvedStyleLabel = () => {
    if (state.style === 'other' && state.customStyleLabel?.trim()) {
      return state.customStyleLabel.trim();
    }
    return isSr ? STYLE_PRESETS[state.style].sr : STYLE_PRESETS[state.style].en;
  };

  const buildShareText = () => {
    const lines: string[] = [];
    lines.push(
      `🎣 ${isSr ? 'DAN PRE PECANJA — LISTA PAKOVANJA' : 'DAY BEFORE FISHING — PACKING LIST'}`
    );
    lines.push(
      `📅 ${isSr ? 'Datum' : 'Date'}: ${state.tripDate || getTomorrowIso()} | 📍 ${state.waterName || defaultRiverName || (isSr ? 'Nije uneto' : 'Not set')}`
    );
    const resolvedStyleText = getResolvedStyleLabel();
    lines.push(
      `🎯 ${isSr ? 'Tip / Stil' : 'Style'}: ${resolvedStyleText}${
        state.targetSpecies ? ` · ${state.targetSpecies}` : ''
      }`
    );
    if (state.notes.trim()) {
      lines.push(`📝 ${state.notes.trim()}`);
    }
    lines.push('');
    let hasItems = false;
    for (const cat of CATEGORY_ORDER) {
      const catItems = state.items.filter((i) => i.category === cat);
      if (catItems.length === 0) continue;
      hasItems = true;
      lines.push(`— ${categoryMeta[cat].label.toUpperCase()} —`);
      for (const item of catItems) {
        lines.push(
          `${item.checked ? '✅' : '⬜'} ${item.label}${item.qty ? ` (${item.qty})` : ''}`
        );
      }
      lines.push('');
    }
    if (!hasItems) {
      lines.push(isSr ? '(Lista je trenutno prazna)' : '(List is currently empty)');
    }
    return lines.join('\n').trim();
  };

  const buildPrintableHtml = () => {
    const dateStr = state.tripDate || getTomorrowIso();
    const waterStr = state.waterName || defaultRiverName || (isSr ? 'Nije uneto' : 'Not set');
    const styleStr = getResolvedStyleLabel();
    const sectionsHtml = CATEGORY_ORDER.map((cat) => {
      const catItems = state.items.filter((i) => i.category === cat);
      if (catItems.length === 0) return '';
      const rows = catItems
        .map(
          (item) => `
          <li class="item ${item.checked ? 'checked' : ''}">
            <span class="box">${item.checked ? '&#9745;' : '&#9744;'}</span>
            <span class="label">${escapeHtml(item.label)}${
              item.qty ? ` <strong class="qty">(${escapeHtml(item.qty)})</strong>` : ''
            }${item.note ? `<small class="note">${escapeHtml(item.note)}</small>` : ''}</span>
          </li>`
        )
        .join('');
      return `
        <section class="cat">
          <h2>${escapeHtml(categoryMeta[cat].label)} (${catItems.filter((i) => i.checked).length}/${catItems.length})</h2>
          <ul>${rows}</ul>
        </section>`;
    })
      .filter(Boolean)
      .join('');

    return `<!DOCTYPE html>
<html lang="${isSr ? 'sr' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(isSr ? `Dan pre pecanja — ${dateStr}` : `Day Before Fishing — ${dateStr}`)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #141E19; background: #fff; margin: 0; padding: 24px; max-width: 820px; margin-inline: auto; line-height: 1.45; }
    .toolbar { display: flex; gap: 10px; align-items: center; justify-content: space-between; padding: 12px 16px; background: #EEF2EC; border: 1px solid #DDE3DA; border-radius: 12px; margin-bottom: 20px; }
    .toolbar button { background: #134E3A; color: #fff; border: 0; border-radius: 10px; padding: 10px 18px; font-weight: 700; font-size: 14px; cursor: pointer; }
    .header { border-bottom: 2px solid #134E3A; padding-bottom: 14px; margin-bottom: 18px; }
    h1 { margin: 0 0 8px 0; font-size: 22px; color: #134E3A; }
    .meta { display: flex; flex-wrap: wrap; gap: 12px 20px; font-size: 14px; color: #36443D; }
    .notes { margin-top: 10px; padding: 10px 12px; background: #F7F8F5; border-left: 3px solid #134E3A; font-size: 13px; }
    .cat { margin-bottom: 18px; break-inside: avoid; }
    .cat h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #134E3A; border-bottom: 1px solid #DDE3DA; padding-bottom: 4px; margin: 0 0 8px 0; }
    ul { list-style: none; padding: 0; margin: 0; }
    li.item { display: flex; align-items: flex-start; gap: 10px; padding: 5px 0; border-bottom: 1px dashed #E6EBE4; font-size: 14px; }
    li.item.checked .label { color: #5C6B63; text-decoration: line-through; }
    .box { font-size: 17px; line-height: 1.1; color: #134E3A; }
    .qty { color: #134E3A; }
    .note { display: block; font-size: 12px; color: #5C6B63; margin-top: 2px; }
    @media print { .no-print { display: none !important; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <span><strong>${escapeHtml(isSr ? 'EuroFishHub · Lista spremna za štampu' : 'EuroFishHub · Print-Ready Packing List')}</strong></span>
    <button type="button" onclick="window.print()">${escapeHtml(isSr ? 'Štampaj / Sačuvaj kao PDF' : 'Print / Save as PDF')}</button>
  </div>
  <header class="header">
    <h1>${escapeHtml(isSr ? 'Dan pre pecanja — Lista pakovanja' : 'Day Before Fishing — Packing List')}</h1>
    <div class="meta">
      <span><strong>${escapeHtml(isSr ? 'Datum' : 'Date')}:</strong> ${escapeHtml(dateStr)}</span>
      <span><strong>${escapeHtml(isSr ? 'Voda' : 'Water')}:</strong> ${escapeHtml(waterStr)}</span>
      <span><strong>${escapeHtml(isSr ? 'Tip / Stil' : 'Style')}:</strong> ${escapeHtml(styleStr)}</span>
      ${state.targetSpecies ? `<span><strong>${escapeHtml(isSr ? 'Ciljna riba' : 'Target')}:</strong> ${escapeHtml(state.targetSpecies)}</span>` : ''}
      <span><strong>${escapeHtml(isSr ? 'Spakovano' : 'Packed')}:</strong> ${state.items.filter((i) => i.checked).length}/${state.items.length}</span>
    </div>
    ${state.notes.trim() ? `<div class="notes"><strong>${escapeHtml(isSr ? 'Napomena pred polazak' : 'Departure note')}:</strong> ${escapeHtml(state.notes.trim())}</div>` : ''}
  </header>
  ${sectionsHtml || `<p>${escapeHtml(isSr ? 'Lista je trenutno prazna.' : 'Packing list is currently empty.')}</p>`}
</body>
</html>`;
  };

  const handleCopyShareText = async () => {
    const text = buildShareText();
    setShareText(text);
    setActiveExportPanel('share');
    setPrintNotice(null);
    const copied = await copyTextWithFallback(text);
    setCopyState(copied ? 'copied' : 'manual');
    setStatusBanner(
      copied
        ? isSr
          ? 'Lista je kopirana! Možeš je odmah nalepiti u Viber/WhatsApp ili poslati dugmetom ispod.'
          : 'Packing list copied! Paste it into Viber/WhatsApp or share directly below.'
        : isSr
          ? 'Otvoren je prozor sa listom — klikni „Kopiraj tekst“ ili pošalji direktno na Viber / WhatsApp.'
          : 'Share panel opened — copy the text below or send directly to Viber / WhatsApp.'
    );
  };

  const handleCopyAgain = async () => {
    const text = shareText || buildShareText();
    setShareText(text);
    const copied = await copyTextWithFallback(text);
    setCopyState(copied ? 'copied' : 'manual');
    if (copied) {
      setStatusBanner(
        isSr ? 'Tekst liste je kopiran u privremenu memoriju.' : 'Packing list copied to clipboard.'
      );
    }
  };

  const handleNativeShare = async () => {
    const text = shareText || buildShareText();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: isSr ? 'Dan pre pecanja — Lista pakovanja' : 'Day Before Fishing — Packing List',
          text,
        });
      } catch {
        // User canceled native share
      }
    }
  };

  const handleDownloadTxt = () => {
    const text = buildShareText();
    const safeDate = (state.tripDate || getTomorrowIso()).replace(/[^0-9-]/g, '');
    downloadBlobFile(`dan-pre-pecanja-${safeDate}.txt`, text, 'text/plain;charset=utf-8');
    setStatusBanner(
      isSr ? 'Preuzet je .txt fajl sa spiskom za pecanje.' : 'Downloaded .txt packing list.'
    );
  };

  const handleDownloadPrintHtml = () => {
    const html = buildPrintableHtml();
    const safeDate = (state.tripDate || getTomorrowIso()).replace(/[^0-9-]/g, '');
    downloadBlobFile(`dan-pre-pecanja-${safeDate}.html`, html, 'text/html;charset=utf-8');
    setStatusBanner(
      isSr
        ? 'Sačuvan je čist list za štampu (.html) — otvori ga i klikni Štampaj / PDF.'
        : 'Downloaded printable sheet (.html) — open it and click Print / PDF.'
    );
  };

  const handleOpenPrintPanel = () => {
    setActiveExportPanel((prev) => (prev === 'print' ? null : 'print'));
    setPrintNotice(null);
  };

  const handleTriggerBrowserPrint = () => {
    try {
      window.print();
      setPrintNotice(
        isSr
          ? 'Poslat je zahtev za štampu pregledaču. Ako ugrađeni pregled blokira sistemski prozor za štampu, klikni „Sačuvaj listu za štampu (.html)“ pored i otvori fajl — tamo štampa i PDF rade uvek.'
          : 'Print dialog triggered. If this embedded preview blocks system printing, click "Save printable sheet (.html)" next to it and open the file.'
      );
    } catch {
      setPrintNotice(
        isSr
          ? 'Sistemski prozor za štampu je blokiran u pregledu. Klikni „Sačuvaj listu za štampu (.html)“ da preuzmeš čist list spreman za štampu.'
          : 'System print is blocked in preview. Click "Save printable sheet (.html)" to download a clean printable version.'
      );
    }
  };

  const totalCount = state.items.length;
  const checkedCount = state.items.filter((i) => i.checked).length;
  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
  const isAllPacked = totalCount > 0 && checkedCount === totalCount;

  const autoMatchCounts = useMemo(() => {
    const rods = state.items.filter((i) => i.source === 'gear').length;
    const baitGearCnt = state.items.filter((i) => i.source === 'bait_gear').length;
    const baits = state.items.filter((i) => i.source === 'bait').length;
    const weatherCnt = state.items.filter((i) => i.source === 'weather').length;
    const licenseCnt = state.items.filter((i) => i.source === 'license').length;
    return { rods, baitGearCnt, baits, weatherCnt, licenseCnt };
  }, [state.items]);

  return (
    <div className="space-y-5">
      {/* HERO HEADER + OPEN PLANNER FIELDS */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#EEF2EC] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr
                ? 'Dan pre pecanja · Jedinstvena sveobuhvatna lista'
                : 'Day Before Fishing · Unified Packing List'}
            </div>
            <h2 className="font-display text-xl font-bold text-[#141E19] sm:text-2xl">
              {isSr ? 'Dan pre pecanja — pripremi sve bez zaboravljanja' : 'Day Before Fishing — Pack Everything'}
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[#5C6B63] sm:text-sm">
              {isSr
                ? 'Izaberi vodu, ciljnu ribu ili štap — svi prozori i padajući meniji koji se poklapaju se automatski dopunjuju, a u svako polje možeš i potpuno slobodno da dopišeš bilo šta.'
                : 'Pick your water, target fish, or rod — matching dropdowns and slots auto-fill, and you can freely type any custom item into any window.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  autoMatchEnabled: !prev.autoMatchEnabled,
                }))
              }
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                state.autoMatchEnabled
                  ? 'bg-[#134E3A] text-white shadow-sm hover:bg-[#0F3F2F]'
                  : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {state.autoMatchEnabled
                ? isSr
                  ? 'Automatsko poklapanje: UKLJUČENO'
                  : 'Auto-Match: ON'
                : isSr
                  ? 'Automatsko poklapanje: ISKLJUČENO'
                  : 'Auto-Match: OFF'}
            </button>
            <button
              type="button"
              onClick={handleRebuildFullList}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Osveži poklapanja' : 'Refresh Matches'}
            </button>
            <button
              type="button"
              onClick={handleCopyShareText}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                activeExportPanel === 'share'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#F7F8F5]'
              }`}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Kopiraj za Viber/WA' : 'Copy List'}
            </button>
            <button
              type="button"
              onClick={handleOpenPrintPanel}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                activeExportPanel === 'print'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#F7F8F5]'
              }`}
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Štampaj' : 'Print'}
            </button>
          </div>
        </div>

        {/* INLINE SHARE / COPY PANEL FOR VIBER, WHATSAPP, MOBILE & IFRAME */}
        {activeExportPanel === 'share' && (
          <div className="mt-4 rounded-2xl border border-[#134E3A]/30 bg-[#F4F8F5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Share2 className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#141E19]">
                  {isSr ? 'Pošalji ili kopiraj listu za Viber / WhatsApp' : 'Share or Copy Packing List'}
                </h3>
                {copyState === 'copied' && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-2 py-0.5 text-[11px] font-bold text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {isSr ? 'Kopirano!' : 'Copied!'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveExportPanel(null)}
                aria-label={isSr ? 'Zatvori panel za deljenje' : 'Close share panel'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#5C6B63] hover:text-[#141E19]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {copyState === 'manual' && (
              <p className="text-xs font-medium text-[#36443D]">
                {isSr
                  ? 'Klikni u polje ispod (sve će se samo označiti) i pritisni Ctrl+C / Kopiraj, ili pošalji jednim klikom direktno na Viber ili WhatsApp:'
                  : 'Click the box below to select all and copy, or send directly via Viber or WhatsApp:'}
              </p>
            )}

            <textarea
              readOnly
              value={shareText}
              onFocus={(e) => e.currentTarget.select()}
              onClick={(e) => e.currentTarget.select()}
              rows={8}
              aria-label={isSr ? 'Tekst liste za kopiranje' : 'Packing list text to copy'}
              className="w-full rounded-xl border border-[#DDE3DA] bg-white p-3 font-mono text-xs leading-relaxed text-[#141E19] focus:border-[#134E3A] focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAgain}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F3F2F]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copyState === 'copied'
                  ? isSr
                    ? 'Kopiraj ponovo'
                    : 'Copy Again'
                  : isSr
                    ? 'Kopiraj tekst'
                    : 'Copy Text'}
              </button>

              <a
                href={`viber://forward?text=${encodeURIComponent(shareText)}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#7360F2]/40 bg-[#7360F2]/10 px-3.5 py-2 text-xs font-bold text-[#4E3CC9] hover:bg-[#7360F2]/20"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Pošalji na Viber' : 'Send on Viber'}
              </a>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#25D366]/50 bg-[#25D366]/15 px-3.5 py-2 text-xs font-bold text-[#126B35] hover:bg-[#25D366]/25"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Pošalji na WhatsApp' : 'Send on WhatsApp'}
              </a>

              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Podeli (telefon)' : 'Native Share'}
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Sačuvaj kao .txt' : 'Download .txt'}
              </button>
            </div>
          </div>
        )}

        {/* INLINE PRINT PREVIEW & PRINTABLE SHEET DOWNLOAD PANEL */}
        {activeExportPanel === 'print' && (
          <div className="mt-4 rounded-2xl border border-[#134E3A]/35 bg-white p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EBE4] pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#141E19]">
                  {isSr ? 'Pregled za štampu (čist spisak)' : 'Print Preview (Clean Sheet)'}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTriggerBrowserPrint}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Pokreni štampu' : 'Print Now'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPrintHtml}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3.5 py-2 text-xs font-bold text-[#134E3A] hover:bg-[#E1EAE0]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Sačuvaj listu za štampu (.html)' : 'Save Printable Sheet (.html)'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Sačuvaj .txt' : 'Save .txt'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveExportPanel(null)}
                  aria-label={isSr ? 'Zatvori pregled za štampu' : 'Close print preview'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#5C6B63] hover:text-[#141E19]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {printNotice && (
              <div className="rounded-xl border border-[#134E3A]/25 bg-[#F4F8F5] px-3.5 py-2.5 text-xs font-medium text-[#141E19] print:hidden">
                {printNotice}
              </div>
            )}

            {/* CLEAN PRINTABLE SHEET */}
            <div className="rounded-xl border border-[#DDE3DA] bg-[#FCFDFC] p-4 sm:p-5 space-y-4">
              <div className="border-b-2 border-[#134E3A] pb-3">
                <h4 className="text-base font-bold text-[#134E3A]">
                  {isSr ? 'Dan pre pecanja — Lista pakovanja' : 'Day Before Fishing — Packing List'}
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#36443D]">
                  <span>
                    <strong>{isSr ? 'Datum' : 'Date'}:</strong> {state.tripDate || getTomorrowIso()}
                  </span>
                  <span>
                    <strong>{isSr ? 'Voda' : 'Water'}:</strong>{' '}
                    {state.waterName || defaultRiverName || (isSr ? 'Nije uneto' : 'Not set')}
                  </span>
                  <span>
                    <strong>{isSr ? 'Tip / Stil' : 'Style'}:</strong> {getResolvedStyleLabel()}
                  </span>
                  {state.targetSpecies && (
                    <span>
                      <strong>{isSr ? 'Ciljna riba' : 'Target'}:</strong> {state.targetSpecies}
                    </span>
                  )}
                  <span>
                    <strong>{isSr ? 'Spakovano' : 'Packed'}:</strong> {checkedCount}/{totalCount}
                  </span>
                </div>
                {state.notes.trim() && (
                  <p className="mt-2 rounded-lg border-l-2 border-[#134E3A] bg-[#F4F8F5] px-3 py-1.5 text-xs text-[#141E19]">
                    <strong>{isSr ? 'Napomena' : 'Note'}:</strong> {state.notes.trim()}
                  </p>
                )}
              </div>

              {state.items.length === 0 ? (
                <p className="text-xs text-[#5C6B63]">
                  {isSr ? 'Lista je trenutno prazna.' : 'Packing list is currently empty.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {CATEGORY_ORDER.map((cat) => {
                    const catItems = state.items.filter((i) => i.category === cat);
                    if (catItems.length === 0) return null;
                    return (
                      <div key={`print-${cat}`} className="space-y-1.5">
                        <h5 className="border-b border-[#DDE3DA] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                          {categoryMeta[cat].label} ({catItems.filter((i) => i.checked).length}/{catItems.length})
                        </h5>
                        <ul className="space-y-1">
                          {catItems.map((item) => (
                            <li
                              key={`print-item-${item.id}`}
                              className="flex items-start gap-2 text-xs text-[#141E19]"
                            >
                              <span className="mt-0.5 font-bold text-[#134E3A]" aria-hidden="true">
                                {item.checked ? '☑' : '☐'}
                              </span>
                              <span className={item.checked ? 'text-[#5C6B63] line-through' : ''}>
                                {item.label}
                                {item.qty ? <strong className="text-[#134E3A]"> ({item.qty})</strong> : null}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* OPEN PLANNER FIELDS THAT TRIGGER AUTO-MATCH */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E6EBE4] pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="pt-date"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]"
            >
              {isSr ? 'Datum pecanja' : 'Fishing Date'}
            </label>
            <input
              id="pt-date"
              type="date"
              value={state.tripDate}
              onChange={(e) => setState((prev) => ({ ...prev, tripDate: e.target.value }))}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-medium text-[#141E19]"
            />
          </div>

          <div>
            <label
              htmlFor="pt-water"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]"
            >
              {isSr ? 'Voda / reka (padajući + upis)' : 'Water / River'}
            </label>
            <input
              id="pt-water"
              list="pt-known-waters"
              type="text"
              value={state.waterName}
              onChange={(e) => handleWaterChange(e.target.value)}
              placeholder={defaultRiverName || (isSr ? 'Izaberi ili upiši reku/jezero...' : 'Pick or type river/lake...')}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
            />
            <datalist id="pt-known-waters">
              {knownWaters.map((w) => (
                <option key={w} value={w} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="pt-species"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]"
            >
              {isSr ? 'Ciljna riba (dopunjuje prozore)' : 'Target Fish (auto-fills)'}
            </label>
            <input
              id="pt-species"
              list="pt-species-list"
              type="text"
              value={state.targetSpecies}
              onChange={(e) => handleSpeciesChange(e.target.value)}
              placeholder={isSr ? 'npr. Šaran, Smuđ, Deverika...' : 'e.g. Carp, Zander...'}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
            />
            <datalist id="pt-species-list">
              {QUICK_SPECIES_OPTIONS.map((sp) => (
                <option key={sp} value={sp} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="pt-style"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#134E3A]"
            >
              {isSr ? 'Tip pecanja / vode (auto-povlači opremu)' : 'Trip / Water Type (auto-fill)'}
            </label>
            <select
              id="pt-style"
              value={state.style}
              onChange={(e) => handleStyleChange(e.target.value as PreTripStyle)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#134E3A]/40 bg-[#EEF2EC] px-3 py-2 text-sm font-bold text-[#134E3A]"
            >
              {(Object.keys(STYLE_PRESETS) as PreTripStyle[]).map((key) => (
                <option key={key} value={key}>
                  {isSr ? STYLE_PRESETS[key].sr : STYLE_PRESETS[key].en}
                </option>
              ))}
            </select>
            {state.style === 'other' && (
              <input
                type="text"
                maxLength={50}
                value={state.customStyleLabel || ''}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, customStyleLabel: e.target.value }))
                }
                placeholder={isSr ? 'Upiši svoj tip (npr. Kup 72h, Drina mrena...)' : 'Type custom trip type...'}
                className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#134E3A]/45 bg-white px-3 text-xs text-[#141E19]"
              />
            )}
          </div>

          <div>
            <label
              htmlFor="pt-reminder"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]"
            >
              {isSr ? 'Večernja provera (dan pre)' : 'Evening Check Time'}
            </label>
            <input
              id="pt-reminder"
              type="time"
              value={state.reminderTime}
              onChange={(e) => setState((prev) => ({ ...prev, reminderTime: e.target.value }))}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-mono font-semibold text-[#141E19]"
            />
          </div>
        </div>

        {/* DIRECT WATER KIT SELECTOR FROM "KOMPLETI I OPREMA" */}
        {savedWaterKits.length > 0 && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-[#134E3A]/25 bg-[#F4F8F5] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#134E3A]">
              <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isSr
                  ? 'Povuci sačuvani komplet iz „Kompleti i oprema“:'
                  : 'Auto-fill from a saved Water Setup:'}
              </span>
            </div>
            <select
              aria-label={isSr ? 'Izaberi sačuvani komplet za vodu' : 'Pick saved water setup'}
              value={state.selectedKitId || ''}
              onChange={(e) => handleSelectSavedKit(e.target.value)}
              className="min-h-[38px] w-full sm:w-80 rounded-xl border border-[#134E3A]/35 bg-white px-3 text-xs font-bold text-[#141E19]"
            >
              <option value="">
                {isSr
                  ? 'Automatski po tipu vode (' + savedWaterKits.length + ' kompleta)'
                  : `Auto-match by water type (${savedWaterKits.length})`}
              </option>
              {savedWaterKits.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                  {k.river ? ` · ${k.river}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* OPEN DOPUNA WINDOW: AUTO-FILLING DROPDOWNS + FREE CUSTOM ENTRY */}
        <div className="mt-4 rounded-2xl border border-[#134E3A]/25 bg-[#F4F8F5] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#141E19]">
                {isSr
                  ? 'Prozor za slobodno dopunjavanje (padajući meniji + slobodan upis)'
                  : 'Open Quick-Fill Window (Dropdowns + Free Typing)'}
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-[#134E3A]">
              {isSr
                ? 'Izaberi ribu/vodu/štap — ostali prozori se sami dopune!'
                : 'Pick fish/water/rod — matching fields auto-fill!'}
            </span>
          </div>

          <form onSubmit={handleApplyDopunaWindow} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="pt-fill-rod" className="block text-[11px] font-bold text-[#36443D]">
                {isSr ? 'Štap / komplet' : 'Rod / Setup'}
              </label>
              <input
                id="pt-fill-rod"
                list="pt-rod-options"
                type="text"
                value={fillRod}
                onChange={(e) => handleFillRodChange(e.target.value)}
                placeholder={isSr ? 'Izaberi iz opreme ili upiši...' : 'Pick or type rod...'}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              />
              <datalist id="pt-rod-options">
                {rodOptions.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="pt-fill-bait" className="block text-[11px] font-bold text-[#36443D]">
                {isSr ? 'Mamac / prihrana' : 'Bait / Groundbait'}
              </label>
              <input
                id="pt-fill-bait"
                list="pt-bait-options"
                type="text"
                value={fillBait}
                onChange={(e) => setFillBait(e.target.value)}
                placeholder={isSr ? 'Izaberi iz dnevnika ili upiši...' : 'Pick or type bait...'}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              />
              <datalist id="pt-bait-options">
                {baitOptions.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="pt-fill-rig" className="block text-[11px] font-bold text-[#36443D]">
                {isSr ? 'Sistem / najlon / udice' : 'Rig / Line / Hooks'}
              </label>
              <input
                id="pt-fill-rig"
                list="pt-rig-options"
                type="text"
                value={fillRig}
                onChange={(e) => setFillRig(e.target.value)}
                placeholder={isSr ? 'Izaberi sistem ili upiši...' : 'Pick or type rig...'}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              />
              <datalist id="pt-rig-options">
                {QUICK_RIG_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="pt-fill-camp" className="block text-[11px] font-bold text-[#36443D]">
                {isSr ? 'Odeća / kamp / dodatno' : 'Clothes / Camp / Extra'}
              </label>
              <input
                id="pt-fill-camp"
                list="pt-camp-options"
                type="text"
                value={fillCamp}
                onChange={(e) => setFillCamp(e.target.value)}
                placeholder={isSr ? 'Izaberi ili slobodno upiši...' : 'Pick or type extra...'}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              />
              <datalist id="pt-camp-options">
                {QUICK_CAMP_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#5C6B63]">
                {isSr
                  ? 'Klikni dugme da odmah ubaciš popunjena polja u listu ispod:'
                  : 'Click to add all filled slots directly into your list below:'}
              </span>
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0F3F2F] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {isSr ? 'Ubaci dopunu u listu' : 'Add Filled Slots to List'}
              </button>
            </div>
          </form>

          {/* FREE SINGLE-LINE CUSTOM ITEM ADDER (ALWAYS WORKS FOR ANYTHING) */}
          <form
            onSubmit={handleFreeQuickAdd}
            className="flex flex-col gap-2 border-t border-[#DDE3DA] pt-3 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={freeAddLabel}
              onChange={(e) => setFreeAddLabel(e.target.value)}
              placeholder={
                isSr
                  ? 'Slobodno dodaj bilo koju stavku (npr. Termos kafe, čizme, 2kg kukuruza, lekovi...)'
                  : 'Freely add any custom item (e.g. Thermos, boots, corn...)'
              }
              className="min-h-[40px] min-w-0 flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:outline-none focus:ring-2 focus:ring-[#134E3A]/30"
            />
            <input
              type="text"
              value={freeAddQty}
              onChange={(e) => setFreeAddQty(e.target.value)}
              placeholder={isSr ? 'Kol. (opc.)' : 'Qty'}
              className="min-h-[40px] w-full sm:w-24 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
            />
            <select
              value={freeAddCategory}
              onChange={(e) => setFreeAddCategory(e.target.value as PreTripCategory)}
              className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
            >
              {CATEGORY_ORDER.map((c) => (
                <option key={c} value={c}>
                  {categoryMeta[c].label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-4 text-xs font-bold text-white hover:bg-[#115E59] shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isSr ? 'Dodaj' : 'Add'}
            </button>
          </form>
        </div>

        {/* AUTO-MATCH LIVE SUMMARY STRIP */}
        {state.autoMatchEnabled && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] px-3.5 py-2 text-xs text-[#166534]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-bold">
              {isSr ? 'Automatski poklopljeno u listu:' : 'Auto-matched into list:'}
            </span>
            <span>
              {isSr
                ? `${autoMatchCounts.rods} iz kompleta i opreme · ${autoMatchCounts.baitGearCnt} iz Mamci i prihrana · ${autoMatchCounts.baits} iz dnevnika · ${autoMatchCounts.licenseCnt} dozvola · ${autoMatchCounts.weatherCnt} po prognozi`
                : `${autoMatchCounts.rods} from setups/gear · ${autoMatchCounts.baitGearCnt} from Baits & Feed · ${autoMatchCounts.baits} diary baits · ${autoMatchCounts.licenseCnt} license · ${autoMatchCounts.weatherCnt} weather`}
            </span>
          </div>
        )}

        {/* PROGRESS BAR */}
        <div className="mt-4 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isAllPacked ? (
                <CheckCircle2 className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
              ) : (
                <ClipboardCheck className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
              )}
              <span className="text-sm font-bold text-[#141E19]">
                {isAllPacked
                  ? isSr
                    ? 'Sve je spakovano — spreman si za vodu! 🎣'
                    : 'All packed — ready for the water! 🎣'
                  : isSr
                    ? `Spakovano ${checkedCount} od ${totalCount} stavki (${progressPct}%)`
                    : `Packed ${checkedCount} of ${totalCount} items (${progressPct}%)`}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterPendingOnly((v) => !v)}
                className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  filterPendingOnly
                    ? 'bg-[#134E3A] text-white'
                    : 'border border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {filterPendingOnly
                  ? isSr
                    ? `Nespakovano (${totalCount - checkedCount})`
                    : `Unpacked (${totalCount - checkedCount})`
                  : isSr
                    ? 'Samo nespakovano'
                    : 'Unpacked only'}
              </button>
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetChecks}
                  className="min-h-[32px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
                >
                  {isSr ? 'Poništi kvačice' : 'Reset checks'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowTemplateSave((v) => !v)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Sačuvaj šablon' : 'Save template'}
              </button>
            </div>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#DDE3DA]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAllPacked ? 'bg-[#15803D]' : 'bg-[#134E3A]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {statusBanner && (
          <div className="mt-3 rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#166534]">
            {statusBanner}
          </div>
        )}

        {/* SAVE TEMPLATE INLINE FORM */}
        {showTemplateSave && (
          <form
            onSubmit={handleSaveTemplate}
            className="mt-3 flex flex-col gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder={
                isSr ? 'Naziv šablona (npr. Vikend šaran Dunav)' : 'Template name (e.g. Weekend Carp)'
              }
              className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              required
            />
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
            >
              {isSr ? 'Sačuvaj šablon' : 'Save Template'}
            </button>
          </form>
        )}

        {/* SAVED TEMPLATES STRIP */}
        {state.templates.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
              {isSr ? 'Tvoji šabloni:' : 'Your templates:'}
            </span>
            {state.templates.map((tpl) => (
              <div
                key={tpl.id}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1 text-xs font-semibold text-[#141E19]"
              >
                <button
                  type="button"
                  onClick={() => handleLoadTemplate(tpl)}
                  className="hover:text-[#134E3A]"
                >
                  {tpl.name} ({tpl.items.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTemplate(tpl.id)}
                  aria-label={isSr ? 'Obriši šablon' : 'Delete template'}
                  className="ml-1 text-[#5C6B63] hover:text-[#991B1B]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* WEATHER TIP BANNER IF APPLICABLE */}
      {weatherSuggestions.length > 0 && (
        <section className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E40AF]">
            <CloudRain className="h-4 w-4" aria-hidden="true" />
            {isSr
              ? 'Automatski povučeno iz vremenske prognoze'
              : 'Auto-matched from weather forecast'}
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {weatherSuggestions.map((w) => (
              <div
                key={w.key}
                className="rounded-xl border border-[#BFDBFE]/80 bg-white/80 px-3 py-2 text-xs text-[#1E3A8A]"
              >
                <span className="block font-semibold">{w.label}</span>
                <span className="text-[11px] opacity-80">{w.note}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ALL 5 CATEGORIES ALWAYS OPEN WITH INLINE QUICK-ADD FIELDS */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {CATEGORY_ORDER.map((cat) => {
          const allInCat = state.items.filter((i) => i.category === cat);
          const visibleInCat = filterPendingOnly
            ? allInCat.filter((i) => !i.checked)
            : allInCat;
          const doneInCat = allInCat.filter((i) => i.checked).length;
          const draft = catDrafts[cat];

          return (
            <section
              key={cat}
              className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#E6EBE4] pb-3">
                  <div className="flex items-center gap-2">
                    {categoryMeta[cat].icon}
                    <h3 className="text-sm font-bold text-[#141E19]">{categoryMeta[cat].label}</h3>
                  </div>
                  <span
                    className={`rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold ${categoryMeta[cat].badgeClass}`}
                  >
                    {doneInCat}/{allInCat.length}
                  </span>
                </div>

                {allInCat.length === 0 ? (
                  <p className="py-4 text-xs text-[#5C6B63]">
                    {isSr
                      ? 'Slobodno dopiši ispod šta nosiš u ovoj kategoriji.'
                      : 'Freely type below what you are packing in this category.'}
                  </p>
                ) : visibleInCat.length === 0 ? (
                  <p className="py-4 text-center text-xs font-medium text-[#15803D]">
                    {isSr
                      ? 'Sve u ovoj kategoriji je spakovano!'
                      : 'Everything in this category is packed!'}
                  </p>
                ) : (
                  <ul className="mt-2.5 divide-y divide-[#EEF2EC]">
                    {visibleInCat.map((item) => {
                      const badge = sourceBadgeText(item.source);
                      return (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-2.5 py-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleItem(item.id)}
                            className="flex flex-1 items-start gap-2.5 text-left"
                          >
                            <span
                              className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                item.checked
                                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                                  : 'border-[#C5D1C8] bg-white text-transparent'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block text-sm font-medium leading-snug ${
                                  item.checked
                                    ? 'text-[#84948B] line-through'
                                    : 'text-[#141E19]'
                                }`}
                              >
                                {item.label}
                                {item.qty && (
                                  <span className="ml-1.5 rounded bg-[#EEF2EC] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#134E3A]">
                                    {item.qty}
                                  </span>
                                )}
                                {badge && (
                                  <span className="ml-1.5 rounded border border-[#DDE3DA] bg-[#F7F8F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#47554E]">
                                    {badge}
                                  </span>
                                )}
                              </span>
                              {item.note && (
                                <span className="mt-0.5 block text-[11px] text-[#5C6B63]">
                                  {item.note}
                                </span>
                              )}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item)}
                            aria-label={isSr ? 'Ukloni stavku' : 'Remove item'}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* OPEN INLINE INPUT DIRECTLY INSIDE EACH CATEGORY */}
              <form
                onSubmit={(e) => handleAddInlineItem(cat, e)}
                className="mt-3 flex items-center gap-1.5 border-t border-[#EEF2EC] pt-3"
              >
                <input
                  type="text"
                  value={draft.label}
                  onChange={(e) =>
                    setCatDrafts((prev) => ({
                      ...prev,
                      [cat]: { ...prev[cat], label: e.target.value },
                    }))
                  }
                  placeholder={categoryMeta[cat].placeholder}
                  className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#134E3A]/30"
                />
                <input
                  type="text"
                  value={draft.qty}
                  onChange={(e) =>
                    setCatDrafts((prev) => ({
                      ...prev,
                      [cat]: { ...prev[cat], qty: e.target.value },
                    }))
                  }
                  placeholder={isSr ? 'Kol.' : 'Qty'}
                  className="min-h-[38px] w-16 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-xs text-[#141E19]"
                />
                <button
                  type="submit"
                  aria-label={isSr ? 'Dodaj stavku' : 'Add item'}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSr ? 'Dodaj' : 'Add'}</span>
                </button>
              </form>
            </section>
          );
        })}
      </div>

      {/* EVENING NOTES */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 shadow-sm">
        <label
          htmlFor="pt-notes"
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C6B63]"
        >
          <Compass className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
          {isSr
            ? 'Beleška za polazak (vreme polaska, gorivo, dogovor sa drugarima)'
            : 'Departure Notes (time, fuel, meeting point)'}
        </label>
        <textarea
          id="pt-notes"
          rows={2}
          value={state.notes}
          onChange={(e) => setState((prev) => ({ ...prev, notes: e.target.value }))}
          placeholder={
            isSr
              ? 'npr. Polazak u 04:30, kupiti crviće u prodavnici usput, poneti kafu...'
              : 'e.g. Leave at 04:30, pick up maggots on the way...'
          }
          className="mt-2 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
        />
      </section>
    </div>
  );
};
