export type PolarPlanId =
  | 'eu_member'
  | 'eu_organization'
  | 'eu_commercial_lake'
  | 'eu_tackle_shop'
  | 'eu_site_sponsor'
  | 'eu_main_patron'
  | 'eu_donation';

export type PolarBillingCycle = 'yearly' | 'monthly' | 'pay_what_you_want';

export interface PolarPlanDefinition {
  id: PolarPlanId;
  nameSr: string;
  nameEn: string;
  shortLabelSr: string;
  shortLabelEn: string;
  descriptionSr: string;
  descriptionEn: string;
  priceEur: number;
  billingCycle: PolarBillingCycle;
  vatLabelSr: string;
  vatLabelEn: string;
  requiresApprovalBeforePayment: boolean;
  supportsMonthsQuantity: boolean;
  minMonths?: number;
  maxMonths?: number;
  /** Default validity in days per unit (year = 365, month = 30) */
  durationDaysPerUnit: number;
  polarProductId: string;
  polarCheckoutUrl: string;
  envProductIdKey: string;
  envCheckoutUrlKey: string;
}

const env = (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string | undefined> }).env) || {};

function readPublicEnv(key: string): string {
  return String(env[key] || '').trim();
}

export const POLAR_PLANS: Record<PolarPlanId, PolarPlanDefinition> = {
  eu_member: {
    id: 'eu_member',
    nameSr: 'Članarina (EU Ribolovac)',
    nameEn: 'EU Angler Membership',
    shortLabelSr: 'Članarina · 10 € / god + PDV',
    shortLabelEn: 'Membership · 10 EUR / yr + VAT',
    descriptionSr:
      'Direktna naplata preko Polar.sh i trenutna aktivacija punog pristupa na 12 meseci. Polar automatski obračunava PDV prema državi kupca.',
    descriptionEn:
      'Direct checkout via Polar.sh with instant 12-month activation. Polar automatically calculates VAT based on your EU country.',
    priceEur: 10,
    billingCycle: 'yearly',
    vatLabelSr: '10 EUR / godišnje (+ PDV)',
    vatLabelEn: '10 EUR / year (+ VAT)',
    requiresApprovalBeforePayment: false,
    supportsMonthsQuantity: false,
    durationDaysPerUnit: 365,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_MEMBER'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_MEMBER'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_MEMBER',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_MEMBER',
  },
  eu_organization: {
    id: 'eu_organization',
    nameSr: 'Organizacije, udruženja i savezi',
    nameEn: 'Associations, Clubs & Federations',
    shortLabelSr: 'Organizacije · 20 € / god + PDV',
    shortLabelEn: 'Organizations · 20 EUR / yr + VAT',
    descriptionSr:
      'Godišnji profil organizacije, upravljanje članovima, takmičenjima i sudijama. Obavezna AI + Admin provera PRE naplate.',
    descriptionEn:
      'Annual organization profile with member, competition & referee tools. Mandatory AI + Admin approval BEFORE payment.',
    priceEur: 20,
    billingCycle: 'yearly',
    vatLabelSr: '20 EUR / godišnje (+ PDV)',
    vatLabelEn: '20 EUR / year (+ VAT)',
    requiresApprovalBeforePayment: true,
    supportsMonthsQuantity: false,
    durationDaysPerUnit: 365,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_ORGANIZATION'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_ORGANIZATION'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_ORGANIZATION',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_ORGANIZATION',
  },
  eu_commercial_lake: {
    id: 'eu_commercial_lake',
    nameSr: 'Privredni reviri i komercijalna jezera',
    nameEn: 'Commercial Lakes & Fisheries',
    shortLabelSr: 'Privredni reviri · 20 € / mes + PDV',
    shortLabelEn: 'Commercial Lakes · 20 EUR / mo + VAT',
    descriptionSr:
      'Prezentacija jezera/revira sa GPS lokacijom, ribljim fondom, cenovnikom dozvola, slikama i rezervacijama (1–12 meseci). AI + Admin provera PRE naplate.',
    descriptionEn:
      'Lake/fishery listing with GPS pin, fish stock, permit prices, photos & bookings (1–12 months). AI + Admin approval BEFORE payment.',
    priceEur: 20,
    billingCycle: 'monthly',
    vatLabelSr: '20 EUR / mesečno (+ PDV)',
    vatLabelEn: '20 EUR / month (+ VAT)',
    requiresApprovalBeforePayment: true,
    supportsMonthsQuantity: true,
    minMonths: 1,
    maxMonths: 12,
    durationDaysPerUnit: 30,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_COMMERCIAL_LAKE'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_COMMERCIAL_LAKE'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_COMMERCIAL_LAKE',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_COMMERCIAL_LAKE',
  },
  eu_tackle_shop: {
    id: 'eu_tackle_shop',
    nameSr: 'Prodavnice ribolovačke opreme',
    nameEn: 'Fishing Tackle Shops',
    shortLabelSr: 'Prodavnice · 15 € / mes + PDV',
    shortLabelEn: 'Tackle Shops · 15 EUR / mo + VAT',
    descriptionSr:
      'Istaknut profil radnje sa adresom, sajtom, ponudom, kontaktom i slikama (1–12 meseci ili mesečna pretplata). AI + Admin provera PRE naplate.',
    descriptionEn:
      'Featured tackle shop profile with address, website, offer, contact & photos (1–12 months or monthly subscription). AI + Admin approval BEFORE payment.',
    priceEur: 15,
    billingCycle: 'monthly',
    vatLabelSr: '15 EUR / mesečno (+ PDV)',
    vatLabelEn: '15 EUR / month (+ VAT)',
    requiresApprovalBeforePayment: true,
    supportsMonthsQuantity: true,
    minMonths: 1,
    maxMonths: 12,
    durationDaysPerUnit: 30,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_TACKLE_SHOP'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_TACKLE_SHOP'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_TACKLE_SHOP',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_TACKLE_SHOP',
  },
  eu_site_sponsor: {
    id: 'eu_site_sponsor',
    nameSr: 'Sponzor sajta',
    nameEn: 'Site Sponsor',
    shortLabelSr: 'Sponzor sajta · 30 € / mes + PDV',
    shortLabelEn: 'Site Sponsor · 30 EUR / mo + VAT',
    descriptionSr:
      'Istaknuta sponzorska pozicija sa banerom visoke rezolucije, linkom, ponudom i prioritetnim prikazom. AI + Admin provera PRE naplate.',
    descriptionEn:
      'Prominent sponsor placement with high-res banner, link, offer & priority visibility. AI + Admin approval BEFORE payment.',
    priceEur: 30,
    billingCycle: 'monthly',
    vatLabelSr: '30 EUR / mesečno (+ PDV)',
    vatLabelEn: '30 EUR / month (+ VAT)',
    requiresApprovalBeforePayment: true,
    supportsMonthsQuantity: true,
    minMonths: 1,
    maxMonths: 12,
    durationDaysPerUnit: 30,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_SITE_SPONSOR'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_SITE_SPONSOR'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_SITE_SPONSOR',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_SITE_SPONSOR',
  },
  eu_main_patron: {
    id: 'eu_main_patron',
    nameSr: 'Glavni pokrovitelj (Glavni baner)',
    nameEn: 'Main Patron (Top Banner)',
    shortLabelSr: 'Glavni pokrovitelj · 50 € / mes + PDV',
    shortLabelEn: 'Main Patron · 50 EUR / mo + VAT',
    descriptionSr:
      'Ekskluzivni prikaz na glavnom baneru na vrhu sajta i aplikacije za izabranu evropsku državu (ili celu EU). AI + Admin provera PRE naplate.',
    descriptionEn:
      'Exclusive top-banner placement across the site and app for your selected European country (or all EU). AI + Admin approval BEFORE payment.',
    priceEur: 50,
    billingCycle: 'monthly',
    vatLabelSr: '50 EUR / mesečno (+ PDV)',
    vatLabelEn: '50 EUR / month (+ VAT)',
    requiresApprovalBeforePayment: true,
    supportsMonthsQuantity: true,
    minMonths: 1,
    maxMonths: 12,
    durationDaysPerUnit: 30,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_MAIN_PATRON'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_MAIN_PATRON'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_MAIN_PATRON',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_MAIN_PATRON',
  },
  eu_donation: {
    id: 'eu_donation',
    nameSr: 'Dobrovoljna donacija za podršku sajtu',
    nameEn: 'Voluntary Support Donation',
    shortLabelSr: 'Donacija po izboru (Pay What You Want)',
    shortLabelEn: 'Pay What You Want Donation',
    descriptionSr:
      'Podržite dalji razvoj EuroFishHub platforme iznosom po vašem izboru (nije obavezno).',
    descriptionEn:
      'Support ongoing EuroFishHub platform development with any amount of your choice (optional).',
    priceEur: 0,
    billingCycle: 'pay_what_you_want',
    vatLabelSr: 'Iznos po izboru (+ PDV ako je primenljivo)',
    vatLabelEn: 'Pay what you want (+ VAT if applicable)',
    requiresApprovalBeforePayment: false,
    supportsMonthsQuantity: false,
    durationDaysPerUnit: 0,
    polarProductId: readPublicEnv('VITE_POLAR_PRODUCT_EU_DONATION'),
    polarCheckoutUrl: readPublicEnv('VITE_POLAR_CHECKOUT_EU_DONATION'),
    envProductIdKey: 'POLAR_PRODUCT_ID_EU_DONATION',
    envCheckoutUrlKey: 'VITE_POLAR_CHECKOUT_EU_DONATION',
  },
};

export const EU_APPROVAL_PLAN_ORDER: PolarPlanId[] = [
  'eu_main_patron',
  'eu_site_sponsor',
  'eu_tackle_shop',
  'eu_commercial_lake',
  'eu_organization',
];

export const EU_POLAR_COUNTRIES: Array<{ code: string; nameSr: string; nameEn: string; flag: string }> = [
  { code: 'EU', nameSr: 'Cela Evropa (EU)', nameEn: 'All Europe (EU)', flag: '🇪🇺' },
  { code: 'HU', nameSr: 'Mađarska', nameEn: 'Hungary', flag: '🇭🇺' },
  { code: 'SK', nameSr: 'Slovačka', nameEn: 'Slovakia', flag: '🇸🇰' },
  { code: 'DE', nameSr: 'Nemačka', nameEn: 'Germany', flag: '🇩🇪' },
  { code: 'AT', nameSr: 'Austrija', nameEn: 'Austria', flag: '🇦🇹' },
  { code: 'HR', nameSr: 'Hrvatska', nameEn: 'Croatia', flag: '🇭🇷' },
  { code: 'SI', nameSr: 'Slovenija', nameEn: 'Slovenia', flag: '🇸🇮' },
  { code: 'RO', nameSr: 'Rumunija', nameEn: 'Romania', flag: '🇷🇴' },
  { code: 'BG', nameSr: 'Bugarska', nameEn: 'Bulgaria', flag: '🇧🇬' },
  { code: 'CZ', nameSr: 'Češka', nameEn: 'Czechia', flag: '🇨🇿' },
  { code: 'PL', nameSr: 'Poljska', nameEn: 'Poland', flag: '🇵🇱' },
  { code: 'IT', nameSr: 'Italija', nameEn: 'Italy', flag: '🇮🇹' },
  { code: 'FR', nameSr: 'Francuska', nameEn: 'France', flag: '🇫🇷' },
  { code: 'NL', nameSr: 'Holandija', nameEn: 'Netherlands', flag: '🇳🇱' },
  { code: 'ES', nameSr: 'Španija', nameEn: 'Spain', flag: '🇪🇸' },
  { code: 'BA', nameSr: 'Bosna i Hercegovina', nameEn: 'Bosnia & Herzegovina', flag: '🇧🇦' },
  { code: 'ME', nameSr: 'Crna Gora', nameEn: 'Montenegro', flag: '🇲🇪' },
  { code: 'MK', nameSr: 'Severna Makedonija', nameEn: 'North Macedonia', flag: '🇲🇰' },
  { code: 'GR', nameSr: 'Grčka', nameEn: 'Greece', flag: '🇬🇷' },
  { code: 'CH', nameSr: 'Švajcarska', nameEn: 'Switzerland', flag: '🇨🇭' },
];

export function calculatePolarPlanTotalEur(planId: PolarPlanId, months = 1): number {
  const plan = POLAR_PLANS[planId];
  if (!plan) return 0;
  if (plan.supportsMonthsQuantity) {
    const safeMonths = Math.min(plan.maxMonths || 12, Math.max(plan.minMonths || 1, Math.round(months)));
    return plan.priceEur * safeMonths;
  }
  return plan.priceEur;
}

/**
 * Builds a direct Polar Checkout URL with prefilled customer_email, metadata[...] and optional quantity.
 * Used as a fallback when direct VITE_POLAR_CHECKOUT_* links are configured without a live API checkout session.
 */
export function buildDirectPolarCheckoutUrl(params: {
  baseUrl: string;
  userId?: string;
  planId: PolarPlanId;
  requestId?: string;
  competitionId?: string;
  countryCode?: string;
  customerEmail?: string;
  quantity?: number;
}): string | null {
  const cleanBase = params.baseUrl.trim();
  if (!cleanBase || !/^https?:\/\//i.test(cleanBase)) return null;
  try {
    const url = new URL(cleanBase);
    if (params.customerEmail) url.searchParams.set('customer_email', params.customerEmail);
    if (params.userId) url.searchParams.set('metadata[userId]', params.userId);
    url.searchParams.set('metadata[planId]', params.planId);
    if (params.requestId) url.searchParams.set('metadata[requestId]', params.requestId);
    if (params.competitionId) url.searchParams.set('metadata[competitionId]', params.competitionId);
    if (params.countryCode) url.searchParams.set('metadata[countryCode]', params.countryCode);
    if (params.quantity && params.quantity > 1) {
      url.searchParams.set('quantity', String(Math.min(12, Math.max(1, Math.round(params.quantity)))));
    }
    return url.toString();
  } catch {
    return null;
  }
}
