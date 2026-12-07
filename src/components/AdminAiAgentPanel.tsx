import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Crown,
  Eye,
  HeartHandshake,
  History,
  Image as ImageIcon,
  Loader2,
  Megaphone,
  Palette,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { auth } from '../firebase';
import {
  AiAgentAuditLogEntry,
  AiAgentPermissionKey,
  AppSiteSettings,
  HonoraryBadgeTier,
  SponsorBanner,
  UserProfileRecord,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

export type AdminAiActionType =
  // 1. approve_accounts
  | 'approve_member'
  | 'reject_member'
  | 'approve_warden'
  | 'reject_warden'
  | 'approve_commercial_water'
  | 'reject_commercial_water'
  | 'approve_youtuber'
  | 'reject_youtuber'
  // 2. approve_classifieds
  | 'approve_classified'
  | 'reject_classified'
  // 3. approve_competitions
  | 'approve_competition'
  | 'reject_competition'
  // 4. approve_associations
  | 'approve_association'
  | 'reject_association'
  | 'approve_federation'
  | 'reject_federation'
  | 'approve_commercial_org'
  | 'reject_commercial_org'
  // 5. site_care
  | 'set_maintenance_banner'
  | 'set_app_tier_mode'
  | 'set_auto_signup_prompt'
  | 'save_standing_orders'
  | 'approve_camera'
  | 'reject_camera'
  // 6. vip_orders
  | 'set_member_tier'
  | 'ban_member'
  | 'unban_member'
  | 'delete_member'
  // 7. sponsors_patrons
  | 'set_honorary_badge'
  | 'approve_shop'
  | 'reject_shop'
  | 'save_patron_orders'
  // 8. creative_branding
  | 'set_patron_welcome'
  | 'set_site_slogan'
  | 'generate_site_logo'
  | 'create_sponsor_banner'
  | 'remove_sponsor_banner'
  | 'save_focus_orders';

export interface AdminAiProposedAction {
  type: AdminAiActionType;
  targetId: string;
  targetLabel: string;
  value: string;
  reason: string;
  previewDataUrl?: string;
}

interface ActionWithState extends AdminAiProposedAction {
  execStatus: 'pending' | 'running' | 'executed' | 'rejected' | 'failed';
  execNote?: string;
  previewLoading?: boolean;
  previewError?: string;
}

// Visual, branding, and banner actions MUST ALWAYS wait for 1-click Admin confirmation
const ALWAYS_CONFIRM_ACTIONS = new Set<AdminAiActionType>([
  'set_patron_welcome',
  'set_site_slogan',
  'generate_site_logo',
  'create_sponsor_banner',
  'remove_sponsor_banner',
]);

export function parseSponsorBannerActionValue(rawValue: string): {
  title: string;
  subtitle: string;
  targetUrl: string;
  placement: 'global' | 'commercial_waters';
  countryTag: string;
  visualPrompt: string;
} {
  const parts = String(rawValue || '')
    .split('||')
    .map((p) => p.trim());
  const rawPlacement = (parts[3] || 'global').toLowerCase();
  const placement: 'global' | 'commercial_waters' =
    rawPlacement === 'commercial_waters' || rawPlacement.includes('commercial') || rawPlacement.includes('komerc')
      ? 'commercial_waters'
      : 'global';
  const rawUrl = (parts[2] || '').trim();
  const targetUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl.slice(0, 300) : '';
  return {
    title: (parts[0] || 'Zvanični Partner EuroFishHub').slice(0, 100),
    subtitle: (parts[1] || 'Podrška evropskoj ribolovačkoj zajednici').slice(0, 160),
    targetUrl,
    placement,
    countryTag: (parts[4] || 'ALL').toUpperCase().slice(0, 10),
    visualPrompt: (parts[5] || parts[0] || 'Modern fishing sponsor banner').slice(0, 800),
  };
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  ts: string;
  model?: string;
  actions?: ActionWithState[];
}

export const ALL_AI_AGENT_PERMISSIONS: Array<{
  key: AiAgentPermissionKey;
  title: string;
  desc: string;
}> = [
  {
    key: 'approve_accounts',
    title: 'Odobravanje SVIH naloga',
    desc: 'Partnerski nalozi, Ribočuvari, Komercijalne vode i YouTuberi (obični Ribolovci ulaze odmah).',
  },
  {
    key: 'approve_classifieds',
    title: 'Odobravanje malih oglasa',
    desc: 'Odobravanje ili odbijanje oglasa ribolovačke opreme na čekanju.',
  },
  {
    key: 'approve_competitions',
    title: 'Odobravanje takmičenja',
    desc: 'Odobravanje ili odbijanje prijava takmičenja i kupova.',
  },
  {
    key: 'approve_associations',
    title: 'Odobravanje udruženja',
    desc: 'Udruženja ribolovaca, Nacionalni savezi i Komercijalni organizatori.',
  },
  {
    key: 'site_care',
    title: 'Briga o sajtu',
    desc: 'DEMO/Premium režim, baner održavanja, prozor registracije, javne kamere i stalna pravila.',
  },
  {
    key: 'vip_orders',
    title: 'Naredbe za VIP i Premium status',
    desc: 'Dodela Trajnog VIP-a, Premium 1 god, Osnovnog statusa, zabrana i brisanje člana po imenu/emailu.',
  },
  {
    key: 'sponsors_patrons',
    title: 'Sponzori, Prijatelji sajta i VIP Pokrovitelji',
    desc: 'Počasni bedževi (Sponzor, Prijatelj sajta, VIP Pokrovitelj), odobravanje radnji i posebna pravila.',
  },
  {
    key: 'creative_branding',
    title: 'Kreativa, Baneri & Brending sajta',
    desc: 'Traka dobrodošlice generalnog pokrovitelja, slogan i AI logo sajta, popunjavanje praznih banera i reklame sponzora (uvek uz 1-klik potvrdu).',
  },
];

export const HONORARY_BADGE_META: Record<
  Exclude<HonoraryBadgeTier, 'none'>,
  { label: string; shortLabel: string; className: string; desc: string }
> = {
  vip_patron: {
    label: 'VIP Pokrovitelj',
    shortLabel: 'VIP Pokrovitelj',
    className: 'border-amber-400/70 bg-amber-50 text-amber-900',
    desc: 'Najviši počasni status za glavne pokrovitelje i donatore platforme.',
  },
  sponsor: {
    label: 'Zvanični Sponzor',
    shortLabel: 'Sponzor',
    className: 'border-emerald-400/70 bg-emerald-50 text-emerald-900',
    desc: 'Sponzori, ribolovačke radnje i partneri koji podržavaju zajednicu.',
  },
  site_friend: {
    label: 'Prijatelj sajta',
    shortLabel: 'Prijatelj sajta',
    className: 'border-sky-400/70 bg-sky-50 text-sky-900',
    desc: 'Počasni prijatelji i ambasadori EuroFishHub zajednice.',
  },
};

interface AdminAiAgentPanelProps {
  siteContext: string;
  memberDirectory: string;
  pendingQueue: string;
  userProfiles: UserProfileRecord[];
  appSiteSettings: AppSiteSettings;
  auditLogs: AiAgentAuditLogEntry[];
  sponsorBanners?: SponsorBanner[];
  defaultSiteLogoUrl?: string;
  onUpdateAppSiteSettings: (patch: Partial<AppSiteSettings>) => Promise<void>;
  onExecuteAction: (
    action: AdminAiProposedAction,
    mode: 'confirm' | 'auto'
  ) => Promise<{ ok: boolean; message: string }>;
  onRejectAction: (action: AdminAiProposedAction) => Promise<void>;
  onAssignHonoraryBadge: (
    userId: string,
    badge: HonoraryBadgeTier,
    note?: string
  ) => Promise<void>;
  onToggleSponsorBanner?: (id: string, isActive: boolean) => Promise<void>;
  onDeleteSponsorBanner?: (id: string) => Promise<void>;
}

const STORAGE_KEY = 'efh_admin_ai_agent_chat_v3';

function describeAction(act: AdminAiProposedAction): { badge: string; tone: string; summary: string } {
  switch (act.type) {
    case 'approve_member':
      return { badge: 'Odobri nalog', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri nalog: ${act.targetLabel}` };
    case 'reject_member':
      return { badge: 'Odbij nalog', tone: 'bg-rose-100 text-rose-800', summary: `Odbij nalog: ${act.targetLabel}` };
    case 'approve_warden':
      return { badge: 'Odobri ribočuvara', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri ribočuvara: ${act.targetLabel}` };
    case 'reject_warden':
      return { badge: 'Odbij ribočuvara', tone: 'bg-rose-100 text-rose-800', summary: `Odbij ribočuvara: ${act.targetLabel}` };
    case 'approve_commercial_water':
      return { badge: 'Odobri komerc. vodu', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri komercijalnu vodu: ${act.targetLabel}` };
    case 'reject_commercial_water':
      return { badge: 'Odbij komerc. vodu', tone: 'bg-rose-100 text-rose-800', summary: `Odbij komercijalnu vodu: ${act.targetLabel}` };
    case 'approve_youtuber':
      return { badge: 'Odobri YouTubera', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri YouTube kanal: ${act.targetLabel}` };
    case 'reject_youtuber':
      return { badge: 'Odbij YouTubera', tone: 'bg-rose-100 text-rose-800', summary: `Odbij YouTube kanal: ${act.targetLabel}` };
    case 'approve_classified':
      return { badge: 'Odobri mali oglas', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri oglas: ${act.targetLabel}` };
    case 'reject_classified':
      return { badge: 'Odbij mali oglas', tone: 'bg-rose-100 text-rose-800', summary: `Odbij oglas: ${act.targetLabel}` };
    case 'approve_competition':
      return { badge: 'Odobri takmičenje', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri takmičenje: ${act.targetLabel}` };
    case 'reject_competition':
      return { badge: 'Odbij takmičenje', tone: 'bg-rose-100 text-rose-800', summary: `Odbij takmičenje: ${act.targetLabel}` };
    case 'approve_association':
      return { badge: 'Odobri udruženje', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri udruženje: ${act.targetLabel}` };
    case 'reject_association':
      return { badge: 'Odbij udruženje', tone: 'bg-rose-100 text-rose-800', summary: `Odbij udruženje: ${act.targetLabel}` };
    case 'approve_federation':
      return { badge: 'Odobri savez', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri nacionalni savez: ${act.targetLabel}` };
    case 'reject_federation':
      return { badge: 'Odbij savez', tone: 'bg-rose-100 text-rose-800', summary: `Odbij nacionalni savez: ${act.targetLabel}` };
    case 'approve_commercial_org':
      return { badge: 'Odobri organizatora', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri komercijalnog organizatora: ${act.targetLabel}` };
    case 'reject_commercial_org':
      return { badge: 'Odbij organizatora', tone: 'bg-rose-100 text-rose-800', summary: `Odbij komercijalnog organizatora: ${act.targetLabel}` };
    case 'approve_camera':
      return { badge: 'Odobri kameru', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri javnu kameru: ${act.targetLabel}` };
    case 'reject_camera':
      return { badge: 'Odbij kameru', tone: 'bg-rose-100 text-rose-800', summary: `Odbij javnu kameru: ${act.targetLabel}` };
    case 'set_member_tier': {
      const lbl =
        act.value === 'vip'
          ? 'Trajni VIP'
          : act.value === 'premium_1y'
            ? 'Premium 1 god'
            : 'Osnovni (ukloni VIP/Premium)';
      return {
        badge: `VIP/Premium: ${lbl}`,
        tone: 'bg-amber-100 text-amber-900',
        summary: `${act.targetLabel} → ${lbl}`,
      };
    }
    case 'ban_member':
      return { badge: 'Zabrani člana', tone: 'bg-rose-100 text-rose-800', summary: `Zabrani pristup: ${act.targetLabel}` };
    case 'unban_member':
      return { badge: 'Ukloni zabranu', tone: 'bg-emerald-100 text-emerald-800', summary: `Vrati pristup: ${act.targetLabel}` };
    case 'delete_member':
      return { badge: 'Obriši člana', tone: 'bg-rose-100 text-rose-900', summary: `Trajno obriši nalog: ${act.targetLabel}` };
    case 'set_honorary_badge': {
      const bLbl =
        act.value === 'vip_patron'
          ? 'VIP Pokrovitelj'
          : act.value === 'sponsor'
            ? 'Zvanični Sponzor'
            : act.value === 'site_friend'
              ? 'Prijatelj sajta'
              : 'Ukloni bedž';
      return {
        badge: `Bedž: ${bLbl}`,
        tone: 'bg-sky-100 text-sky-900',
        summary: `${act.targetLabel} → ${bLbl}${act.reason ? ` (${act.reason})` : ''}`,
      };
    }
    case 'approve_shop':
      return { badge: 'Odobri radnju/sponzora', tone: 'bg-emerald-100 text-emerald-800', summary: `Odobri ribolovačku radnju: ${act.targetLabel}` };
    case 'reject_shop':
      return { badge: 'Odbij radnju/sponzora', tone: 'bg-rose-100 text-rose-800', summary: `Odbij ribolovačku radnju: ${act.targetLabel}` };
    case 'set_maintenance_banner':
      return {
        badge: 'Baner sajta',
        tone: 'bg-indigo-100 text-indigo-800',
        summary: act.value ? `Postavi baner: "${act.value}"` : 'Ukloni baner održavanja',
      };
    case 'set_app_tier_mode':
      return {
        badge: 'Režim sajta',
        tone: 'bg-indigo-100 text-indigo-800',
        summary: `Prebaci sajt u ${act.value === 'premium' ? 'PREMIUM' : 'DEMO'} režim`,
      };
    case 'set_auto_signup_prompt':
      return {
        badge: 'Prozor registracije',
        tone: 'bg-indigo-100 text-indigo-800',
        summary: act.value === 'true' ? 'Uključi automatski prozor „Napravi nalog“' : 'Isključi automatski prozor „Napravi nalog“',
      };
    case 'save_standing_orders':
      return {
        badge: 'Stalna naredba',
        tone: 'bg-sky-100 text-sky-900',
        summary: 'Sačuvaj opšte/VIP stalno uputstvo AI Agenta',
      };
    case 'save_patron_orders':
      return {
        badge: 'Pravilo za pokrovitelje',
        tone: 'bg-amber-100 text-amber-900',
        summary: 'Sačuvaj stalno uputstvo za Sponzore, Prijatelje i VIP Pokrovitelje',
      };
    case 'set_patron_welcome':
      return {
        badge: 'Traka pokrovitelja',
        tone: 'bg-amber-100 text-amber-900',
        summary: act.targetLabel
          ? `Traka na vrhu sajta: "${act.targetLabel}"${act.value ? ` — ${act.value}` : ''}`
          : 'Ukloni traku dobrodošlice generalnog pokrovitelja',
      };
    case 'set_site_slogan':
      return {
        badge: 'Slogan sajta',
        tone: 'bg-teal-100 text-teal-900',
        summary: act.value ? `Postavi slogan sajta: "${act.value}"` : 'Ukloni prilagođeni slogan sajta',
      };
    case 'generate_site_logo':
      return {
        badge: 'AI Logo sajta',
        tone: 'bg-purple-100 text-purple-900',
        summary: `Novi AI logo sajta: ${act.targetLabel || 'EuroFishHub emblem'}`,
      };
    case 'create_sponsor_banner': {
      const parsed = parseSponsorBannerActionValue(act.value);
      return {
        badge: 'AI Reklamni baner',
        tone: 'bg-emerald-100 text-emerald-900',
        summary: `${act.targetLabel || 'EuroFishHub'} — „${parsed.title}“ (pozicija: ${parsed.placement}, država: ${parsed.countryTag})`,
      };
    }
    case 'remove_sponsor_banner':
      return {
        badge: 'Ukloni baner',
        tone: 'bg-rose-100 text-rose-800',
        summary: `Ukloni baner: ${act.targetLabel || act.targetId}`,
      };
    case 'save_focus_orders':
      return {
        badge: 'Naredba: Obrati pažnju',
        tone: 'bg-sky-100 text-sky-900',
        summary: 'Sačuvaj pisane naredbe „Obrati pažnju na...“',
      };
    default:
      return { badge: act.type, tone: 'bg-slate-100 text-slate-800', summary: act.targetLabel || act.value };
  }
}

const QUICK_PROMPTS = [
  'Pregledaj sve na čekanju i odobri samo dozvoljene kategorije',
  'Dodeli Trajni VIP status članu (napiši ime ili email)',
  'Dodeli bedž VIP Pokrovitelj članu (napiši ime ili email)',
  'Popuni prazne banere na sajtu sa 3 atraktivna promo banera dok ne stignu sponzori',
  'Osmisli traku dobrodošlice za generalnog pokrovitelja i slogan sajta',
  'Napravi izveštaj po mojim pisanim naredbama „Obrati pažnju na...“',
];

export const AdminAiAgentPanel: React.FC<AdminAiAgentPanelProps> = ({
  siteContext,
  memberDirectory,
  pendingQueue,
  userProfiles,
  appSiteSettings,
  auditLogs,
  sponsorBanners = [],
  defaultSiteLogoUrl = '',
  onUpdateAppSiteSettings,
  onExecuteAction,
  onRejectAction,
  onAssignHonoraryBadge,
  onToggleSponsorBanner,
  onDeleteSponsorBanner,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage read errors
    }
    return [];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingPerm, setSavingPerm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permMenuOpen, setPermMenuOpen] = useState(false);
  const [activeSubPanel, setActiveSubPanel] = useState<'none' | 'vip_orders' | 'patrons' | 'creative' | 'audit'>('none');

  // Standing orders drafts
  const [standingOrdersDraft, setStandingOrdersDraft] = useState(appSiteSettings.aiAgentStandingOrders || '');
  const [patronOrdersDraft, setPatronOrdersDraft] = useState(appSiteSettings.aiAgentPatronOrders || '');
  const [focusOrdersDraft, setFocusOrdersDraft] = useState(appSiteSettings.aiAgentFocusOrders || '');
  const [ordersSavedNotice, setOrdersSavedNotice] = useState<string | null>(null);

  // Creative Studio drafts
  const [patronWelcomeTextDraft, setPatronWelcomeTextDraft] = useState(appSiteSettings.patronWelcomeText || '');
  const [patronWelcomeSloganDraft, setPatronWelcomeSloganDraft] = useState(appSiteSettings.patronWelcomeSlogan || '');
  const [patronWelcomeUrlDraft, setPatronWelcomeUrlDraft] = useState(appSiteSettings.patronWelcomeUrl || '');
  const [siteSloganDraft, setSiteSloganDraft] = useState(appSiteSettings.siteCustomSlogan || '');
  const [logoPromptDraft, setLogoPromptDraft] = useState('');
  const [generatingLogoDirect, setGeneratingLogoDirect] = useState(false);
  const [directLogoPreview, setDirectLogoPreview] = useState<string | null>(null);

  // Direct quick honorary badge form inside Sponsors/Friends/VIP Patrons block
  const [patronSearch, setPatronSearch] = useState('');
  const [selectedPatronUid, setSelectedPatronUid] = useState('');
  const [selectedPatronBadge, setSelectedPatronBadge] = useState<HonoraryBadgeTier>('vip_patron');
  const [patronBadgeNote, setPatronBadgeNote] = useState('');
  const [savingPatronBadge, setSavingPatronBadge] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);

  const agentEnabled = Boolean(appSiteSettings.aiAgentEnabled);
  const agentMode: 'confirm' | 'auto' = appSiteSettings.aiAgentMode === 'auto' ? 'auto' : 'confirm';
  const activePermissions = useMemo<AiAgentPermissionKey[]>(
    () => (Array.isArray(appSiteSettings.aiAgentPermissions) ? appSiteSettings.aiAgentPermissions : []),
    [appSiteSettings.aiAgentPermissions]
  );
  const permSet = useMemo(() => new Set<AiAgentPermissionKey>(activePermissions), [activePermissions]);

  useEffect(() => {
    setStandingOrdersDraft(appSiteSettings.aiAgentStandingOrders || '');
  }, [appSiteSettings.aiAgentStandingOrders]);

  useEffect(() => {
    setPatronOrdersDraft(appSiteSettings.aiAgentPatronOrders || '');
  }, [appSiteSettings.aiAgentPatronOrders]);

  useEffect(() => {
    setFocusOrdersDraft(appSiteSettings.aiAgentFocusOrders || '');
  }, [appSiteSettings.aiAgentFocusOrders]);

  useEffect(() => {
    setPatronWelcomeTextDraft(appSiteSettings.patronWelcomeText || '');
  }, [appSiteSettings.patronWelcomeText]);

  useEffect(() => {
    setPatronWelcomeSloganDraft(appSiteSettings.patronWelcomeSlogan || '');
  }, [appSiteSettings.patronWelcomeSlogan]);

  useEffect(() => {
    setPatronWelcomeUrlDraft(appSiteSettings.patronWelcomeUrl || '');
  }, [appSiteSettings.patronWelcomeUrl]);

  useEffect(() => {
    setSiteSloganDraft(appSiteSettings.siteCustomSlogan || '');
  }, [appSiteSettings.siteCustomSlogan]);

  const activeBannersSummary = useMemo(() => {
    if (!sponsorBanners.length) return 'NONE (svi reklamni baneri su trenutno prazni)';
    return sponsorBanners
      .slice(0, 25)
      .map(
        (b) =>
          `${b.id} | ${b.brandName} | ${b.title} | placement=${b.placement} | active=${b.isActive ? 'YES' : 'NO'} | views=${b.impressionsCount || 0} | clicks=${b.clicksCount || 0}`
      )
      .join('\n');
  }, [sponsorBanners]);

  useEffect(() => {
    try {
      // Strip heavy base64 previews from localStorage chat history to stay cleanly within browser quota
      const compact = messages.slice(-32).map((m) => ({
        ...m,
        actions: m.actions?.map((a) => ({
          ...a,
          previewDataUrl:
            a.previewDataUrl && a.previewDataUrl.length < 32000 ? a.previewDataUrl : undefined,
        })),
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const badgedMembers = useMemo(
    () =>
      userProfiles.filter(
        (u) => u.honoraryBadge && u.honoraryBadge !== 'none'
      ),
    [userProfiles]
  );

  const filteredMemberOptions = useMemo(() => {
    const q = patronSearch.trim().toLowerCase();
    return userProfiles
      .filter((u) => {
        if (!q) return true;
        return (
          (u.displayName || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.pendingOrgName || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 40);
  }, [userProfiles, patronSearch]);

  const updatePerm = async (patch: Partial<AppSiteSettings>): Promise<boolean> => {
    setSavingPerm(true);
    setError(null);
    try {
      await onUpdateAppSiteSettings(patch);
      return true;
    } catch (e: unknown) {
      const raw = e instanceof Error ? e.message : 'Greška pri čuvanju ovlašćenja AI Agenta.';
      const lower = raw.toLowerCase();
      if (lower.includes('permission') || lower.includes('dozvol') || lower.includes('app_settings')) {
        setError(
          'Nije moguće sačuvati podešavanja u app_settings/global zbog Firestore dozvola. Proveri da li su najnovija Firestore pravila objavljena i da si ulogovan kao administrator (jozefs76@gmail.com).'
        );
      } else {
        setError(raw);
      }
      return false;
    } finally {
      setSavingPerm(false);
    }
  };

  const togglePermissionKey = async (key: AiAgentPermissionKey) => {
    const next = new Set(activePermissions);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    await updatePerm({ aiAgentPermissions: Array.from(next) });
  };

  const setAllPermissions = async (enableAll: boolean) => {
    const next: AiAgentPermissionKey[] = enableAll
      ? ALL_AI_AGENT_PERMISSIONS.map((p) => p.key)
      : [];
    await updatePerm({
      aiAgentPermissions: next,
      ...(enableAll ? { aiAgentEnabled: true } : {}),
    });
  };

  const handleSaveOrders = async (kind: 'general' | 'patrons' | 'focus') => {
    const ok = await updatePerm(
      kind === 'general'
        ? { aiAgentStandingOrders: standingOrdersDraft.trim() }
        : kind === 'patrons'
          ? { aiAgentPatronOrders: patronOrdersDraft.trim() }
          : { aiAgentFocusOrders: focusOrdersDraft.trim() }
    );
    if (!ok) return;
    setOrdersSavedNotice(
      kind === 'general'
        ? 'Opšte i VIP stalne naredbe su sačuvane.'
        : kind === 'patrons'
          ? 'Stalne naredbe za Sponzore, Prijatelje sajta i VIP Pokrovitelje su sačuvane.'
          : 'Pisane naredbe „Obrati pažnju na...“ su sačuvane.'
    );
    window.setTimeout(() => setOrdersSavedNotice(null), 3200);
  };

  const fetchAiVisual = async (params: {
    kind: 'logo' | 'banner';
    prompt: string;
    brandName?: string;
    title?: string;
    subtitle?: string;
  }): Promise<string> => {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) throw new Error('Niste prijavljeni kao Admin.');
    const res = await fetch('/api/ai/admin-generate-visual', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ ...params, lang: 'sr' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.dataUrl) {
      throw new Error(data?.error || 'Generisanje vizuala nije uspelo.');
    }
    return String(data.dataUrl);
  };

  const generatePreviewForAction = async (msgId: string, actIdx: number, act: AdminAiProposedAction) => {
    if (act.type !== 'generate_site_logo' && act.type !== 'create_sponsor_banner') return;
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.actions) return m;
        const copy = [...m.actions];
        if (!copy[actIdx]) return m;
        copy[actIdx] = { ...copy[actIdx], previewLoading: true, previewError: undefined };
        return { ...m, actions: copy };
      })
    );
    try {
      let dataUrl = '';
      if (act.type === 'generate_site_logo') {
        dataUrl = await fetchAiVisual({
          kind: 'logo',
          brandName: 'EuroFishHub',
          title: act.targetLabel || 'Ribolovački Duh',
          prompt: act.value || act.targetLabel,
        });
      } else {
        const parsed = parseSponsorBannerActionValue(act.value);
        dataUrl = await fetchAiVisual({
          kind: 'banner',
          brandName: act.targetLabel || 'EuroFishHub',
          title: parsed.title,
          subtitle: parsed.subtitle,
          prompt: parsed.visualPrompt,
        });
      }
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId || !m.actions) return m;
          const copy = [...m.actions];
          if (!copy[actIdx]) return m;
          copy[actIdx] = { ...copy[actIdx], previewDataUrl: dataUrl, previewLoading: false };
          return { ...m, actions: copy };
        })
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Greška pri generisanju pregleda.';
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId || !m.actions) return m;
          const copy = [...m.actions];
          if (!copy[actIdx]) return m;
          copy[actIdx] = { ...copy[actIdx], previewLoading: false, previewError: msg };
          return { ...m, actions: copy };
        })
      );
    }
  };

  const handleDirectGenerateLogo = async () => {
    setGeneratingLogoDirect(true);
    setError(null);
    try {
      const url = await fetchAiVisual({
        kind: 'logo',
        brandName: 'EuroFishHub',
        title: siteSloganDraft.trim() || 'RIBOLOVAČKI DUH',
        prompt:
          logoPromptDraft.trim() ||
          'Moderan ribolovački emblem za EuroFishHub sa zlatnim šaranom, smaragdnim rečnim talasima i čistim okruglim grbom',
      });
      setDirectLogoPreview(url);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Greška pri generisanju AI logotipa.');
    } finally {
      setGeneratingLogoDirect(false);
    }
  };

  const handleUploadCustomLogo = async (file: File | null) => {
    if (!file) return;
    setError(null);
    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
      if (file.size > 260_000) {
        setError('SVG logo fajl mora biti manji od 250 KB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const res = typeof reader.result === 'string' ? reader.result : '';
        if (res.startsWith('data:image/')) {
          setDirectLogoPreview(res);
        }
      };
      reader.readAsDataURL(file);
      return;
    }
    try {
      const compressed = await compressImageFile(file, 512, 0.85, 220000);
      if (compressed.startsWith('data:image/')) {
        setDirectLogoPreview(compressed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nije uspelo učitavanje logotipa.');
    }
  };

  const handleDirectAssignPatronBadge = async () => {
    if (!selectedPatronUid) {
      setError('Izaberi člana kome dodeljuješ počasni bedž.');
      return;
    }
    setSavingPatronBadge(true);
    setError(null);
    try {
      await onAssignHonoraryBadge(
        selectedPatronUid,
        selectedPatronBadge,
        patronBadgeNote.trim()
      );
      setPatronBadgeNote('');
      setOrdersSavedNotice('Počasni bedž je uspešno ažuriran.');
      window.setTimeout(() => setOrdersSavedNotice(null), 3000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Greška pri dodeli bedža.');
    } finally {
      setSavingPatronBadge(false);
    }
  };

  const runSingleAction = async (msgId: string, actIndex: number, mode: 'confirm' | 'auto') => {
    let targetAction: AdminAiProposedAction | null = null;
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.actions) return m;
        const copy = [...m.actions];
        if (!copy[actIndex] || copy[actIndex].execStatus !== 'pending') return m;
        targetAction = copy[actIndex];
        copy[actIndex] = { ...copy[actIndex], execStatus: 'running' };
        return { ...m, actions: copy };
      })
    );
    if (!targetAction) return;
    try {
      const res = await onExecuteAction(targetAction, mode);
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId || !m.actions) return m;
          const copy = [...m.actions];
          if (!copy[actIndex]) return m;
          copy[actIndex] = {
            ...copy[actIndex],
            execStatus: res.ok ? 'executed' : 'failed',
            execNote: res.message,
          };
          return { ...m, actions: copy };
        })
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Greška pri izvršavanju akcije.';
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId || !m.actions) return m;
          const copy = [...m.actions];
          if (!copy[actIndex]) return m;
          copy[actIndex] = { ...copy[actIndex], execStatus: 'failed', execNote: msg };
          return { ...m, actions: copy };
        })
      );
    }
  };

  const rejectSingleAction = async (msgId: string, actIndex: number) => {
    let targetAction: AdminAiProposedAction | null = null;
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.actions) return m;
        const copy = [...m.actions];
        if (!copy[actIndex] || copy[actIndex].execStatus !== 'pending') return m;
        targetAction = copy[actIndex];
        copy[actIndex] = { ...copy[actIndex], execStatus: 'rejected', execNote: 'Odbio Admin' };
        return { ...m, actions: copy };
      })
    );
    if (targetAction) {
      await onRejectAction(targetAction).catch(() => {});
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;
    setError(null);

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      ts: new Date().toLocaleTimeString('sr-Latn-RS', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) {
        throw new Error('Prijavite se kao Admin nalog da biste koristili AI Agenta.');
      }

      const res = await fetch('/api/ai/admin-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          question: trimmed,
          lang: 'sr',
          siteContext,
          memberDirectory,
          pendingQueue,
          standingOrders: appSiteSettings.aiAgentStandingOrders || '',
          patronOrders: appSiteSettings.aiAgentPatronOrders || '',
          focusOrders: appSiteSettings.aiAgentFocusOrders || '',
          activeBanners: activeBannersSummary,
          permissions: {
            enabled: agentEnabled,
            mode: agentMode,
            list: activePermissions,
          },
          history: messages.slice(-16).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : {};
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(
            'API ruta /api/ai/admin-agent nije pronađena na ovom hostingu. Objavi najnoviji paket sajta (sa /api folderom) i proveri GEMINI_API_KEY u podešavanjima servera.'
          );
        }
        throw new Error(data?.error || `AI Agent trenutno nije dostupan (HTTP ${res.status}).`);
      }

      const rawActions: AdminAiProposedAction[] = Array.isArray(data?.actions) ? data.actions : [];
      const actionsWithState: ActionWithState[] = rawActions.map((a) => ({
        ...a,
        execStatus: 'pending',
        previewLoading: a.type === 'generate_site_logo' || a.type === 'create_sponsor_banner',
      }));

      const replyId = `m_${Date.now()}`;
      const replyMsg: ChatMessage = {
        id: replyId,
        role: 'model',
        text: String(data?.answer || 'Nema odgovora.'),
        model: data?.model ? String(data.model) : undefined,
        ts: new Date().toLocaleTimeString('sr-Latn-RS', { hour: '2-digit', minute: '2-digit' }),
        actions: actionsWithState.length > 0 ? actionsWithState : undefined,
      };
      setMessages((prev) => [...prev, replyMsg]);

      // Automatically generate live visual previews for AI logo and sponsor/promo banner actions
      actionsWithState.forEach((act, idx) => {
        if (act.type === 'generate_site_logo' || act.type === 'create_sponsor_banner') {
          void generatePreviewForAction(replyId, idx, act);
        }
      });

      if (agentEnabled && agentMode === 'auto' && actionsWithState.length > 0) {
        for (let idx = 0; idx < actionsWithState.length; idx += 1) {
          const act = actionsWithState[idx];
          // CRITICAL: Visual/branding/banner actions ALWAYS wait for 1-click Admin confirmation
          if (ALWAYS_CONFIRM_ACTIONS.has(act.type)) continue;
          try {
            const execRes = await onExecuteAction(act, 'auto');
            setMessages((prev) =>
              prev.map((m) => {
                if (m.id !== replyId || !m.actions) return m;
                const copy = [...m.actions];
                if (!copy[idx]) return m;
                copy[idx] = {
                  ...copy[idx],
                  execStatus: execRes.ok ? 'executed' : 'failed',
                  execNote: execRes.message,
                };
                return { ...m, actions: copy };
              })
            );
          } catch (e: unknown) {
            const errMsg = e instanceof Error ? e.message : 'Greška pri automatskom izvršavanju.';
            setMessages((prev) =>
              prev.map((m) => {
                if (m.id !== replyId || !m.actions) return m;
                const copy = [...m.actions];
                if (!copy[idx]) return m;
                copy[idx] = { ...copy[idx], execStatus: 'failed', execNote: errMsg };
                return { ...m, actions: copy };
              })
            );
          }
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Greška u komunikaciji sa AI Agentom.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header + Master Pause + Mode */}
      <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-emerald-50 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Admin AI Agent — Centar ovlašćenja
              </h3>
              <p className="text-[11px] font-medium text-slate-600">
                Štikliraj tačno šta sme da odobrava · VIP naredbe · Sponzori, Prijatelji i VIP Pokrovitelji
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={savingPerm}
              onClick={() => updatePerm({ aiAgentEnabled: !agentEnabled })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                agentEnabled
                  ? 'border border-rose-300 bg-rose-600 text-white hover:bg-rose-700'
                  : 'border border-emerald-400 bg-emerald-600 text-white hover:bg-emerald-700'
              } disabled:opacity-50`}
            >
              {agentEnabled ? (
                <>
                  <PauseCircle className="h-4 w-4" />
                  Pauziraj sva ovlašćenja
                </>
              ) : (
                <>
                  <PlayCircle className="h-4 w-4" />
                  Aktiviraj ovlašćenja
                </>
              )}
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  localStorage.removeItem(STORAGE_KEY);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Očisti chat
              </button>
            )}
          </div>
        </div>

        {/* Dropdown Checklist Menu for the 7 Granular Permissions */}
        <div className="mt-3 rounded-xl border border-indigo-200 bg-white">
          <button
            type="button"
            onClick={() => setPermMenuOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition hover:bg-indigo-50/50"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className={`h-4 w-4 shrink-0 ${
                  agentEnabled && activePermissions.length > 0
                    ? 'text-emerald-600'
                    : 'text-slate-400'
                }`}
              />
              <div>
                <div className="text-xs font-extrabold text-slate-900">
                  Padajući meni — Šta AI Agent sme da odobrava i radi
                </div>
                <div className="text-[10px] font-semibold text-slate-500">
                  {agentEnabled
                    ? `Aktivno: ${activePermissions.length} od ${ALL_AI_AGENT_PERMISSIONS.length} ovlašćenja`
                    : `PAUZIRANO (štiklirano ${activePermissions.length}/${ALL_AI_AGENT_PERMISSIONS.length}, ali blokirano dok ne klikneš „Aktiviraj“)`}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                  agentEnabled && activePermissions.length > 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {activePermissions.length}/{ALL_AI_AGENT_PERMISSIONS.length}
              </span>
              {permMenuOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              )}
            </div>
          </button>

          {permMenuOpen && (
            <div className="border-t border-slate-100 bg-slate-50/60 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <span className="text-[11px] font-bold text-slate-600">
                  Štikliraj stavke koje AI Agent sme da izvršava (neštiklirane su strogo zabranjene):
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={savingPerm}
                    onClick={() => setAllPermissions(true)}
                    className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    Štikliraj sve
                  </button>
                  <button
                    type="button"
                    disabled={savingPerm}
                    onClick={() => setAllPermissions(false)}
                    className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-extrabold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    Ukloni sve
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {ALL_AI_AGENT_PERMISSIONS.map((perm) => {
                  const checked = permSet.has(perm.key);
                  return (
                    <label
                      key={perm.key}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 transition ${
                        checked
                          ? 'border-emerald-300 bg-emerald-50/80'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      } ${savingPerm ? 'opacity-60' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={savingPerm}
                        onChange={() => togglePermissionKey(perm.key)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-slate-900">
                          {perm.title}
                        </div>
                        <div className="text-[10px] leading-snug text-slate-600">
                          {perm.desc}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Execution Mode + Sub-panel toggles */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white/90 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-slate-700">Režim izvršavanja:</span>
            <button
              type="button"
              disabled={savingPerm}
              onClick={() => updatePerm({ aiAgentMode: 'confirm' })}
              className={`rounded-md px-2.5 py-1 text-[11px] font-extrabold transition ${
                agentMode === 'confirm'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Traži potvrdu (1 klik)
            </button>
            <button
              type="button"
              disabled={savingPerm}
              onClick={() => updatePerm({ aiAgentMode: 'auto' })}
              className={`rounded-md px-2.5 py-1 text-[11px] font-extrabold transition ${
                agentMode === 'auto'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Izvršavaj automatski
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setActiveSubPanel((p) => (p === 'vip_orders' ? 'none' : 'vip_orders'))
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                activeSubPanel === 'vip_orders'
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              VIP &amp; opšte naredbe
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveSubPanel((p) => (p === 'patrons' ? 'none' : 'patrons'))
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                activeSubPanel === 'patrons'
                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                  : 'border-amber-200 bg-amber-50/50 text-amber-900 hover:bg-amber-50'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Sponzori, Prijatelji &amp; VIP Pokrovitelji ({badgedMembers.length})
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveSubPanel((p) => (p === 'creative' ? 'none' : 'creative'))
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                activeSubPanel === 'creative'
                  ? 'border-purple-400 bg-purple-50 text-purple-900'
                  : 'border-purple-200 bg-purple-50/60 text-purple-900 hover:bg-purple-50'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Kreativa, Baneri &amp; Logo ({sponsorBanners.length})
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveSubPanel((p) => (p === 'audit' ? 'none' : 'audit'))
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                activeSubPanel === 'audit'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Dnevnik ({auditLogs.length})
            </button>
          </div>
        </div>

        {/* Save confirmation banner */}
        {ordersSavedNotice && (
          <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {ordersSavedNotice}
          </div>
        )}

        {/* Sub-panel 1: VIP & General Standing Orders */}
        {activeSubPanel === 'vip_orders' && (
          <div className="mt-2.5 rounded-xl border border-indigo-200 bg-white p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900">
                <Crown className="h-4 w-4 text-amber-500" />
                Stalne naredbe za VIP statuse i brigu o sajtu
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                Važi dok ne izmeniš
              </span>
            </div>
            <textarea
              rows={3}
              value={standingOrdersDraft}
              onChange={(e) => setStandingOrdersDraft(e.target.value)}
              placeholder="Npr.: Svim proverenim predsednicima udruženja i aktivnim saradnicima koje ti navedem dodeli Trajni VIP; odbijaj spam male oglase bez slike i cene; vodi računa da baner održavanja bude kratak..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-500">
                Glavni Admin (jozefs76@gmail.com) je trajno zaštićen od zabrane, skidanja VIP-a i brisanja.
              </span>
              <button
                type="button"
                disabled={savingPerm}
                onClick={() => handleSaveOrders('general')}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Sačuvaj naredbe
              </button>
            </div>
          </div>
        )}

        {/* Sub-panel 2: Dedicated Sponsors, Site Friends & VIP Patrons Management */}
        {activeSubPanel === 'patrons' && (
          <div className="mt-2.5 rounded-xl border border-amber-300 bg-gradient-to-br from-amber-50/60 via-white to-sky-50/40 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-amber-700" />
                <div>
                  <h4 className="text-xs font-black text-slate-900">
                    Sponzori, Prijatelji sajta i VIP Pokrovitelji
                  </h4>
                  <p className="text-[10px] text-slate-600">
                    Dodeli vidljive počasne bedževe na profilu i postavi posebna pravila za AI Agenta.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className="rounded-md border border-amber-400/70 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                  VIP Pokrovitelj
                </span>
                <span className="rounded-md border border-emerald-400/70 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900">
                  Zvanični Sponzor
                </span>
                <span className="rounded-md border border-sky-400/70 bg-sky-50 px-2 py-0.5 text-[10px] font-extrabold text-sky-900">
                  Prijatelj sajta
                </span>
              </div>
            </div>

            {/* Direct Badge Assigner */}
            <div className="rounded-lg border border-amber-200 bg-white p-2.5 space-y-2">
              <div className="text-[11px] font-extrabold text-slate-800">
                Brza dodela počasnog bedža registrovanom članu:
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={patronSearch}
                  onChange={(e) => setPatronSearch(e.target.value)}
                  placeholder="Pretraži člana po imenu, emailu ili firmi..."
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-400 focus:bg-white focus:outline-none"
                />
                <select
                  value={selectedPatronUid}
                  onChange={(e) => setSelectedPatronUid(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-amber-400 focus:outline-none"
                >
                  <option value="">-- Izaberi člana ({filteredMemberOptions.length}) --</option>
                  {filteredMemberOptions.map((u) => (
                    <option key={u.ownerId} value={u.ownerId}>
                      {(u.displayName || u.pendingOrgName || 'Član')} ({u.email || u.ownerId.slice(0, 8)})
                      {u.honoraryBadge && u.honoraryBadge !== 'none'
                        ? ` · [${HONORARY_BADGE_META[u.honoraryBadge].shortLabel}]`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  value={selectedPatronBadge}
                  onChange={(e) => setSelectedPatronBadge(e.target.value as HonoraryBadgeTier)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-amber-400 focus:outline-none"
                >
                  <option value="vip_patron">VIP Pokrovitelj</option>
                  <option value="sponsor">Zvanični Sponzor</option>
                  <option value="site_friend">Prijatelj sajta</option>
                  <option value="none">Ukloni bedž</option>
                </select>
                <input
                  type="text"
                  value={patronBadgeNote}
                  onChange={(e) => setPatronBadgeNote(e.target.value)}
                  maxLength={90}
                  placeholder="Napomena (npr. Generalni pokrovitelj 2026)"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingPatronBadge || !selectedPatronUid}
                  onClick={handleDirectAssignPatronBadge}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  {savingPatronBadge ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Award className="h-3.5 w-3.5" />
                  )}
                  Dodeli bedž
                </button>
              </div>
            </div>

            {/* Active Badged Members List */}
            {badgedMembers.length > 0 ? (
              <div className="space-y-1.5">
                <div className="text-[11px] font-extrabold text-slate-700">
                  Trenutni Sponzori, Prijatelji sajta i VIP Pokrovitelji ({badgedMembers.length}):
                </div>
                <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                  {badgedMembers.map((m) => {
                    const meta =
                      m.honoraryBadge && m.honoraryBadge !== 'none'
                        ? HONORARY_BADGE_META[m.honoraryBadge]
                        : null;
                    return (
                      <div
                        key={m.ownerId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                      >
                        <div className="min-w-0">
                          <span className="font-extrabold text-slate-900">
                            {m.displayName || m.pendingOrgName || m.email}
                          </span>
                          {m.email && (
                            <span className="ml-1.5 text-[10px] text-slate-500">({m.email})</span>
                          )}
                          {m.honoraryBadgeNote && (
                            <div className="text-[10px] text-slate-600">{m.honoraryBadgeNote}</div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {meta && (
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${meta.className}`}
                            >
                              {meta.label}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => onAssignHonoraryBadge(m.ownerId, 'none', '')}
                            className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                            title="Ukloni počasni bedž"
                          >
                            Ukloni
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                Još nema dodeljenih počasnih bedževa. Izaberi člana gore ili napiši AI Agentu u chatu (npr. „Dodeli bedž Prijatelj sajta korisniku...“).
              </p>
            )}

            {/* Dedicated Standing Orders for Sponsors, Friends & VIP Patrons */}
            <div className="space-y-1.5 border-t border-amber-200/70 pt-2.5">
              <label className="block text-[11px] font-extrabold text-amber-950">
                Posebne naredbe za AI Agenta — Sponzori, Prijatelji sajta i VIP Pokrovitelji:
              </label>
              <textarea
                rows={2}
                value={patronOrdersDraft}
                onChange={(e) => setPatronOrdersDraft(e.target.value)}
                placeholder="Npr.: Sponzore i VIP Pokrovitelje uvek najavi za moju potvrdu; svakom VIP Pokrovitelju uz bedž predloži i Trajni VIP status; ribolovačke radnje iz Srbije bez spama odobravaj..."
                className="w-full rounded-lg border border-amber-200 bg-white p-2 text-xs text-slate-800 focus:border-amber-400 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingPerm}
                  onClick={() => handleSaveOrders('patrons')}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  Sačuvaj pravila za pokrovitelje
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sub-panel 2.5: AI Creative & Advertising Studio (Patron Strip, Logo, Slogan, Empty Banners, Sponsor Ads, Focus Orders) */}
        {activeSubPanel === 'creative' && (
          <div className="mt-2.5 rounded-xl border border-purple-300 bg-gradient-to-br from-purple-50/70 via-white to-teal-50/50 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-purple-700" />
                <div>
                  <h4 className="text-xs font-black text-slate-900">
                    AI Kreativni &amp; Reklamni Studio
                  </h4>
                  <p className="text-[10px] text-slate-600">
                    Sve vizuelne izmene (traka, logo, slogan, baneri) uvek idu uz pregled i tvoju 1-klik potvrdu pre objave.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    sendMessage(
                      'Popuni prazne banere na sajtu sa 3 atraktivna promo banera dok ne stignu sponzori (za pozicije all, water_level i fishing_log).'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Sparkles className="h-3 w-3" />
                  AI popuni prazne banere
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      'Napravi reklamu i baner za sponzora: [Ime sponzora], ponuda: [opiši ponudu/akciju], sajt: [https://...]'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-300 bg-white px-2.5 py-1 text-[10px] font-extrabold text-purple-900 hover:bg-purple-50"
                >
                  <Megaphone className="h-3 w-3" />
                  Napravi reklamu sponzoru
                </button>
              </div>
            </div>

            {/* 1. General Patron Welcome Strip */}
            <div className="rounded-lg border border-amber-200 bg-white p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-amber-950">
                  1. Traka dobrodošlice Generalnog Pokrovitelja (vrh sajta)
                </span>
                {appSiteSettings.patronWelcomeText && (
                  <button
                    type="button"
                    disabled={savingPerm}
                    onClick={async () => {
                      await updatePerm({
                        patronWelcomeText: '',
                        patronWelcomeSlogan: '',
                        patronWelcomeUrl: '',
                      });
                      setOrdersSavedNotice('Traka generalnog pokrovitelja je uklonjena.');
                      window.setTimeout(() => setOrdersSavedNotice(null), 2800);
                    }}
                    className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                  >
                    Ukloni traku
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={patronWelcomeTextDraft}
                  onChange={(e) => setPatronWelcomeTextDraft(e.target.value)}
                  maxLength={220}
                  placeholder="Dobrodošli — Generalni pokrovitelj: [Ime]"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-400 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={patronWelcomeSloganDraft}
                  onChange={(e) => setPatronWelcomeSloganDraft(e.target.value)}
                  maxLength={160}
                  placeholder="Slogan pokrovitelja (opciono)"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-400 focus:bg-white focus:outline-none"
                />
                <input
                  type="url"
                  value={patronWelcomeUrlDraft}
                  onChange={(e) => setPatronWelcomeUrlDraft(e.target.value)}
                  maxLength={300}
                  placeholder="Link https://... (opciono)"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-400 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      'Napravi predlog za traku dobrodošlice generalnog pokrovitelja na vrhu sajta za firmu: '
                    )
                  }
                  className="text-[10px] font-bold text-purple-700 hover:underline"
                >
                  Dogovori tekst i slogan sa AI Agentom u chatu →
                </button>
                <button
                  type="button"
                  disabled={savingPerm}
                  onClick={async () => {
                    await updatePerm({
                      patronWelcomeText: patronWelcomeTextDraft.trim(),
                      patronWelcomeSlogan: patronWelcomeSloganDraft.trim(),
                      patronWelcomeUrl: patronWelcomeUrlDraft.trim(),
                    });
                    setOrdersSavedNotice('Traka generalnog pokrovitelja je objavljena na sajtu.');
                    window.setTimeout(() => setOrdersSavedNotice(null), 3000);
                  }}
                  className="rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  Objavi traku
                </button>
              </div>
            </div>

            {/* 2. Site Slogan & AI / Custom Logo */}
            <div className="rounded-lg border border-purple-200 bg-white p-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-purple-950">
                  2. Slogan sajta &amp; AI Logo sajta
                </span>
                {appSiteSettings.siteCustomLogoDataUrl && (
                  <button
                    type="button"
                    disabled={savingPerm}
                    onClick={async () => {
                      await updatePerm({ siteCustomLogoDataUrl: '' });
                      setDirectLogoPreview(null);
                      setOrdersSavedNotice('Vraćen je originalni logo sajta.');
                      window.setTimeout(() => setOrdersSavedNotice(null), 2800);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 text-[10px] font-extrabold text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Vrati originalni logo
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900 p-1">
                  {directLogoPreview || appSiteSettings.siteCustomLogoDataUrl || defaultSiteLogoUrl ? (
                    <img
                      src={directLogoPreview || appSiteSettings.siteCustomLogoDataUrl || defaultSiteLogoUrl}
                      alt="Site Logo Preview"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    <input
                      type="text"
                      value={siteSloganDraft}
                      onChange={(e) => setSiteSloganDraft(e.target.value)}
                      maxLength={140}
                      placeholder="Slogan sajta ispod logotipa (npr. Gde god teče voda — tu je Ribolovački Duh)"
                      className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-purple-400 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={savingPerm}
                      onClick={async () => {
                        await updatePerm({ siteCustomSlogan: siteSloganDraft.trim() });
                        setOrdersSavedNotice('Slogan sajta je sačuvan.');
                        window.setTimeout(() => setOrdersSavedNotice(null), 2800);
                      }}
                      className="rounded-lg bg-teal-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-teal-700 disabled:opacity-50"
                    >
                      Sačuvaj slogan
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="text"
                      value={logoPromptDraft}
                      onChange={(e) => setLogoPromptDraft(e.target.value)}
                      placeholder="Opis AI logotipa (npr. Zlatni smuđ, rečni talasi, moderan grb...)"
                      className="min-w-[190px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-800 focus:border-purple-400 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={generatingLogoDirect}
                      onClick={handleDirectGenerateLogo}
                      className="inline-flex items-center gap-1 rounded-lg bg-purple-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                      {generatingLogoDirect ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      Generiši AI Logo
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      Otpremi logo
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="sr-only"
                        onChange={async (e) => {
                          const inputEl = e.currentTarget;
                          const file = inputEl.files?.[0] || null;
                          try {
                            await handleUploadCustomLogo(file);
                          } finally {
                            inputEl.value = '';
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {directLogoPreview && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-purple-200 bg-purple-50/70 px-2.5 py-1.5">
                  <span className="text-[11px] font-bold text-purple-900">
                    Pregled novog logotipa je spreman — potvrdi da postane aktivan na sajtu:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={savingPerm}
                      onClick={async () => {
                        await updatePerm({ siteCustomLogoDataUrl: directLogoPreview });
                        setDirectLogoPreview(null);
                        setOrdersSavedNotice('Novi logo sajta je objavljen!');
                        window.setTimeout(() => setOrdersSavedNotice(null), 3000);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Potvrdi i objavi logo
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectLogoPreview(null)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                    >
                      Otkaži
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Active Banners Quick Management */}
            <div className="rounded-lg border border-emerald-200 bg-white p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-emerald-950">
                  3. Aktivni baneri sajta ({sponsorBanners.length})
                </span>
                <span className="text-[10px] text-slate-500">
                  Lako obriši AI promo baner kad stigne pravi sponzor
                </span>
              </div>
              {sponsorBanners.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  Svi baneri su trenutno prazni. Klikni <strong>„AI popuni prazne banere“</strong> iznad ili napiši AI Agentu u chatu za kog sponzora da napravi reklamu.
                </p>
              ) : (
                <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {sponsorBanners.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1.5 text-[11px]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {b.imageUrl && (
                          <img
                            src={b.imageUrl}
                            alt={b.brandName}
                            className="h-9 w-24 shrink-0 rounded border border-slate-200 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-extrabold text-slate-900">
                            {b.brandName} — {b.title}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Pozicija: {b.placement} · Država: {b.countryTag || 'ALL'} · Pregledi: {b.impressionsCount || 0} · Klikovi: {b.clicksCount || 0}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {onToggleSponsorBanner && (
                          <button
                            type="button"
                            onClick={() => onToggleSponsorBanner(b.id, !b.isActive)}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                              b.isActive
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                            }`}
                          >
                            {b.isActive ? 'Aktivan' : 'Pauziran'}
                          </button>
                        )}
                        {onDeleteSponsorBanner && (
                          <button
                            type="button"
                            onClick={() => onDeleteSponsorBanner(b.id)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                          >
                            Obriši
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Written Focus Orders ("Obrati pažnju na...") */}
            <div className="rounded-lg border border-sky-200 bg-white p-2.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-extrabold text-sky-950">
                  4. Tvoje pisane naredbe za sajt („Obrati pažnju na...“)
                </label>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    sendMessage(
                      'Proveri sajt detaljno prema mojim pisanim naredbama „Obrati pažnju na...“ i daj mi jasan izveštaj šta je u redu a šta zahteva našu akciju.'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-sky-300 bg-sky-50 px-2 py-0.5 text-[10px] font-extrabold text-sky-800 hover:bg-sky-100 disabled:opacity-50"
                >
                  <Eye className="h-3 w-3" />
                  Izveštaj po mojim naredbama
                </button>
              </div>
              <textarea
                rows={2}
                value={focusOrdersDraft}
                onChange={(e) => setFocusOrdersDraft(e.target.value)}
                placeholder="Npr.: Obrati pažnju na prazne banere i predloži sezonsku kampanju za prolećni šaranski ribolov; prati da li svi novi sponzori imaju ispravne linkove; podseti me svakog petka za najavu vikend takmičenja..."
                className="w-full rounded-lg border border-sky-200 bg-slate-50 p-2 text-xs text-slate-800 focus:border-sky-400 focus:bg-white focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingPerm}
                  onClick={() => handleSaveOrders('focus')}
                  className="rounded-lg bg-sky-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  Sačuvaj „Obrati pažnju“ naredbe
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sub-panel 3: Audit Log */}
        {activeSubPanel === 'audit' && (
          <div className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-emerald-200 bg-white p-3">
            <div className="text-xs font-extrabold text-emerald-900">
              Dnevnik akcija AI Agenta (poslednjih {auditLogs.length})
            </div>
            {auditLogs.length === 0 ? (
              <p className="text-[11px] text-slate-500">Još nema izvršenih AI akcija.</p>
            ) : (
              auditLogs.slice(0, 30).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px]"
                >
                  <div>
                    <span
                      className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                        log.status === 'executed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.status === 'rejected'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {log.status === 'executed'
                        ? 'Izvršeno'
                        : log.status === 'rejected'
                          ? 'Odbijeno'
                          : 'Greška'}
                    </span>
                    <span className="font-semibold text-slate-800">{log.summary}</span>
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-400">
                    {log.createdAtIso
                      ? new Date(log.createdAtIso).toLocaleString('sr-Latn-RS', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => {
              if (q.includes('(napiši ime ili email)')) {
                setInput(q.replace(' (napiši ime ili email)', ': '));
              } else {
                sendMessage(q);
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-100 disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div
        ref={listRef}
        className="h-[340px] space-y-2.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <Bot className="mb-2 h-10 w-10 text-indigo-400" />
            <p className="text-xs font-extrabold text-slate-800">
              Tvoj Admin AI Agent je spreman
            </p>
            <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-500">
              Otvori <strong>Padajući meni ovlašćenja</strong> iznad i štikliraj šta sme da odobrava. Možeš mu dati naredbe kao:
              <em> „Pregledaj sve na čekanju“, „Dodeli Trajni VIP korisniku Marko Petrović“</em> ili
              <em> „Dodeli bedž VIP Pokrovitelj korisniku jovan@primer.rs“</em>.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-indigo-600 text-white'
                    : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                }`}
              >
                <div className="whitespace-pre-wrap break-words">{msg.text}</div>

                {/* Action confirmation / execution cards */}
                {msg.role === 'model' && msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wide text-indigo-700">
                      {agentMode === 'auto'
                        ? 'Automatski izvršene akcije'
                        : 'Predložene akcije — potvrdi jednim klikom'}
                    </div>
                    {msg.actions.map((act, idx) => {
                      const desc = describeAction(act);
                      const isVisualAction =
                        act.type === 'generate_site_logo' || act.type === 'create_sponsor_banner';
                      const requiresManualConfirm = ALWAYS_CONFIRM_ACTIONS.has(act.type);
                      return (
                        <div
                          key={`${msg.id}_act_${idx}`}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${desc.tone}`}
                              >
                                {desc.badge}
                              </span>
                              {requiresManualConfirm && act.execStatus === 'pending' && (
                                <span className="rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                                  Obavezna 1-klik potvrda Admina
                                </span>
                              )}
                            </div>
                            {act.execStatus === 'executed' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Izvršeno
                              </span>
                            )}
                            {act.execStatus === 'rejected' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-500">
                                <XCircle className="h-3.5 w-3.5" />
                                Odbijeno
                              </span>
                            )}
                            {act.execStatus === 'failed' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-700">
                                <ShieldAlert className="h-3.5 w-3.5" />
                                Greška
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-xs font-bold text-slate-900">
                            {desc.summary}
                          </div>

                          {/* Live visual preview for AI logo and AI sponsor/promo banners */}
                          {isVisualAction && (
                            <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2">
                              {act.previewLoading ? (
                                <div className="flex items-center gap-2 py-4 text-[11px] font-semibold text-purple-700">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  AI dizajnira vizuelni pregled...
                                </div>
                              ) : act.previewDataUrl ? (
                                <div className="space-y-1.5">
                                  <img
                                    src={act.previewDataUrl}
                                    alt={act.targetLabel || 'AI Vizual'}
                                    className={
                                      act.type === 'generate_site_logo'
                                        ? 'mx-auto h-36 w-36 rounded-xl border border-slate-200 bg-slate-900 object-contain p-1 shadow-sm'
                                        : 'w-full max-h-40 rounded-lg border border-slate-200 object-cover shadow-sm'
                                    }
                                  />
                                  {act.execStatus === 'pending' && (
                                    <div className="flex justify-end">
                                      <button
                                        type="button"
                                        onClick={() => generatePreviewForAction(msg.id, idx, act)}
                                        className="inline-flex items-center gap-1 rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-800 hover:bg-purple-100"
                                      >
                                        <RefreshCw className="h-3 w-3" />
                                        Regeneriši dizajn
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="flex items-center justify-between gap-2 text-[11px] text-rose-700">
                                  <span>{act.previewError || 'Pregled nije učitan.'}</span>
                                  <button
                                    type="button"
                                    onClick={() => generatePreviewForAction(msg.id, idx, act)}
                                    className="rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-800 hover:bg-purple-100"
                                  >
                                    Pokušaj ponovo
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {act.reason && (
                            <div className="mt-0.5 text-[10px] text-slate-500">
                              Napomena: {act.reason}
                            </div>
                          )}
                          {act.execNote && (
                            <div
                              className={`mt-1 text-[10px] font-bold ${
                                act.execStatus === 'executed'
                                  ? 'text-emerald-700'
                                  : act.execStatus === 'failed'
                                    ? 'text-rose-700'
                                    : 'text-slate-500'
                              }`}
                            >
                              {act.execNote}
                            </div>
                          )}

                          {act.execStatus === 'pending' && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                disabled={Boolean(isVisualAction && act.previewLoading)}
                                onClick={() => runSingleAction(msg.id, idx, 'confirm')}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {requiresManualConfirm ? 'Potvrdi i objavi' : 'Potvrdi i izvrši'}
                              </button>
                              <button
                                type="button"
                                onClick={() => rejectSingleAction(msg.id, idx)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Odbaci
                              </button>
                            </div>
                          )}
                          {act.execStatus === 'running' && (
                            <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Izvršavam...
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  className={`mt-1 flex items-center justify-end gap-1.5 text-[9px] ${
                    msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {msg.model && <span>{msg.model}</span>}
                  <span>{msg.ts}</span>
                </div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-sm">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Admin AI Agent obrađuje naredbu...
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-end gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          rows={2}
          placeholder="Naredba za AI Agenta (npr. „Odobri sve na čekanju“, „Dodeli Trajni VIP: Marko“, „Dodeli bedž VIP Pokrovitelj: jovan@primer.rs“)..."
          className="flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          <span>Pošalji</span>
        </button>
      </form>
    </div>
  );
};
