import type { UserAccountRole } from '../types/fishing';

export interface AnnualPlanPricing {
  countryCode: string;
  role: UserAccountRole;
  isSerbia: boolean;
  amount: number;
  currency: 'RSD' | 'EUR';
  formattedPrice: string;
  tierLabelSr: string;
  tierLabelEn: string;
  durationDays: 365;
}

/**
 * Computes annual Premium pricing based on account role and country.
 * Serbia (RS): 500 RSD (Ribolovac), 1.000 RSD (all partner/org roles: Udruženje, Savez, Komercijala, Sponzor, YouTuber).
 * EU / International: 10 € + PDV (Angler), 20 € + PDV (all partner/org roles; Polar.sh calculates local VAT).
 */
export function getAnnualPlanPricing(
  role: UserAccountRole | undefined,
  countryCode: string | undefined
): AnnualPlanPricing {
  const normalizedCountry = (countryCode || 'RS').toUpperCase();
  const normalizedRole: UserAccountRole = role || 'angler';
  const isSerbia = normalizedCountry === 'RS';

  let amountRsd = 500;
  let amountEur = 10;
  let tierLabelSr = 'Ribolovac (Godišnji Premium)';
  let tierLabelEn = 'Angler (Annual Premium)';

  if (normalizedRole !== 'angler') {
    amountRsd = 1000;
    amountEur = 20;
    if (normalizedRole === 'association') {
      tierLabelSr = 'Udruženje ribolovaca (Godišnji Premium)';
      tierLabelEn = 'Fishing Association (Annual Premium)';
    } else if (normalizedRole === 'federation') {
      tierLabelSr = 'Nacionalni savez / Asocijacija (Godišnji Premium)';
      tierLabelEn = 'National Federation / Association (Annual Premium)';
    } else if (normalizedRole === 'commercial') {
      tierLabelSr = 'Komercijalno jezero / Revir (Godišnji Premium)';
      tierLabelEn = 'Commercial Lake / Fishery (Annual Premium)';
    } else if (normalizedRole === 'sponsor') {
      tierLabelSr = 'Sponzor / Pokrovitelj (Godišnji Premium)';
      tierLabelEn = 'Sponsor / Patron (Annual Premium)';
    } else if (normalizedRole === 'youtuber') {
      tierLabelSr = 'YouTuber (Godišnji Premium)';
      tierLabelEn = 'YouTuber (Annual Premium)';
    }
  }

  const amount = isSerbia ? amountRsd : amountEur;
  const currency: 'RSD' | 'EUR' = isSerbia ? 'RSD' : 'EUR';
  const formattedPrice = isSerbia
    ? `${amountRsd.toLocaleString('sr-RS')} RSD`
    : `${amountEur} € + PDV`;

  return {
    countryCode: normalizedCountry,
    role: normalizedRole,
    isSerbia,
    amount,
    currency,
    formattedPrice,
    tierLabelSr,
    tierLabelEn,
    durationDays: 365,
  };
}

/**
 * Formats a Serbian bank account into canonical 18-digit NBS IPS format (BBBCCCCCCCCCCCCCKK).
 * Accepts formatted strings like "160-0000001234567-89" or "265-123456-78" and zero-pads the middle part.
 */
export function normalizeSerbiaBankAccount18(raw: string): string {
  const cleaned = (raw || '').trim();
  const hyphenParts = cleaned.split('-').map((p) => p.replace(/\D/g, ''));
  if (hyphenParts.length === 3 && hyphenParts[0].length === 3 && hyphenParts[2].length === 2) {
    const middle = hyphenParts[1].padStart(13, '0').slice(-13);
    return `${hyphenParts[0]}${middle}${hyphenParts[2]}`;
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 18) return digits;
  if (digits.length > 5 && digits.length < 18) {
    const bank = digits.slice(0, 3);
    const control = digits.slice(-2);
    const middle = digits.slice(3, -2).padStart(13, '0');
    return `${bank}${middle}${control}`;
  }
  return digits.slice(0, 18);
}

/**
 * Builds an official National Bank of Serbia (NBS) IPS QR payment string (K:PR|V:01|C:1|...).
 */
export function buildNbsIpsQrString(params: {
  recipientAccount: string;
  recipientName: string;
  amountRsd: number;
  purpose: string;
  referenceCode?: string;
  paymentCode?: string;
}): string {
  const account18 = normalizeSerbiaBankAccount18(params.recipientAccount);
  const sanitize = (str: string, max: number) =>
    (str || '')
      .replace(/[|\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);

  const recipient = sanitize(params.recipientName || 'EuroFishHub', 70);
  const purpose = sanitize(params.purpose || 'EuroFishHub Godisnji Premium', 35);
  const amountFormatted = `RSD${Math.max(1, Math.round(params.amountRsd))},00`;
  const sf = (params.paymentCode || '289').replace(/\D/g, '').slice(0, 3) || '289';
  const ref = sanitize(params.referenceCode || '', 25);

  const parts = [
    'K:PR',
    'V:01',
    'C:1',
    `R:${account18}`,
    `N:${recipient}`,
    `I:${amountFormatted}`,
    `SF:${sf}`,
    `S:${purpose}`,
  ];
  if (ref) {
    parts.push(`RO:00${ref.replace(/[^0-9A-Za-z-]/g, '').slice(0, 20)}`);
  }
  return parts.join('|');
}

/**
 * Generates a short human-readable payment reference code for tracking Serbia bank transfers.
 */
export function buildPaymentReferenceCode(uid: string | undefined, kind: 'premium' | 'donation'): string {
  const prefix = kind === 'donation' ? 'EFH-DON' : 'EFH-PRO';
  const uidPart = (uid || 'USR').replace(/[^a-zA-Z0-9]/g, '').slice(0, 5).toUpperCase();
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${uidPart}-${rnd}`;
}

/**
 * Normalizes a YouTube channel URL by trimming whitespace and prepending https://
 * when the user pastes a bare youtube.com/... or youtu.be/... link.
 */
export function normalizeYoutubeChannelUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, '')}`;
}

/**
 * Strict YouTube channel URL validator.
 * Accepts ONLY official youtube.com and youtu.be domains over http/https.
 */
export function isValidYoutubeChannelUrl(rawUrl: string): boolean {
  const normalized = normalizeYoutubeChannelUrl(rawUrl);
  if (!normalized || normalized.length > 300) return false;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = new Set([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'youtu.be',
      'www.youtu.be',
    ]);
    if (!allowedHosts.has(host)) return false;
    if (!parsed.pathname || parsed.pathname === '/') return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Detects phone numbers embedded in free text (e.g. classified ad descriptions)
 * to prevent bypassing Premium phone protection.
 * Catches formats like 0641234567, 064/123-45-67, +381 64 123 4567, 00381 63 12 34 56, etc.
 */
export function containsPhoneNumber(text: string): boolean {
  if (!text) return false;
  // Strip common fishing measurements (rod lengths, casting weights, line diameters, reel sizes, prices, years)
  // so legitimate gear listings like "Štap 3.60m 3.5lb 100-150g 2024" are never falsely flagged.
  const sanitized = text
    .replace(/\b\d+[.,]\d+\s*(?:m|cm|mm|lb|lbs|ft|g|gr|kg|oz|km|eur|rsd|din|€)\b/gi, ' ')
    .replace(/\b\d+\s*[-/]\s*\d+\s*(?:g|gr|m|cm|mm|lb|lbs|ft)\b/gi, ' ')
    .replace(/\b0[.,]\d{2,3}\s*[/x×-]\s*\d{2,4}\s*m?\b/gi, ' ');

  // Explicit international or local mobile/landline phone formats
  const intlOrMobileRegex =
    /(?:(?:\+|00)\s*(?:381|385|387|382|386|389|36|40|359|43|49|421|420|48|39|33|34|31|44)|(?<!\d)0[1-9]\d)[\s./()-]*(?:\d[\s./()-]*){6,10}(?!\d)/g;
  const intlMatches = sanitized.match(intlOrMobileRegex);
  if (intlMatches) {
    for (const m of intlMatches) {
      const digitsOnly = m.replace(/\D/g, '');
      if (digitsOnly.length >= 8 && digitsOnly.length <= 15) {
        return true;
      }
    }
  }

  // Raw unbroken sequence of 9 to 14 digits (e.g. 0641234567)
  if (/(?<!\d)\d{9,14}(?!\d)/.test(sanitized)) {
    return true;
  }

  // Spelled/spaced bypass specifically starting with international code or Serbian/Balkan mobile prefix (06x)
  const compactDigits = sanitized.replace(/[\s/()-]+/g, '');
  if (/(?:\+381|\+385|\+387|\+382|\+386|\+36|\+43|\+49|\+421|(?<!\d)06[0-9])\d{6,10}(?!\d)/.test(compactDigits)) {
    return true;
  }
  return false;
}

/**
 * Masks a phone number for free-tier display in classifieds (e.g., "+381 64 *** ***" or "06* *** ***").
 */
export function maskPhoneNumber(phone: string | undefined): string {
  const cleaned = (phone || '').trim();
  if (!cleaned) return '06* *** ***';
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 4) return '06* *** ***';
  if (cleaned.startsWith('+')) {
    return `${cleaned.slice(0, 4)} ** *** ***`;
  }
  return `${digits.slice(0, 2)}* *** ***`;
}

/**
 * Generates an uppercase random code (for Admin VIP codes or Org Join Codes).
 */
export function generateFormattedCode(prefix: string, segments = 2, segLen = 4): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const parts: string[] = [prefix.toUpperCase()];
  for (let s = 0; s < segments; s++) {
    let seg = '';
    for (let i = 0; i < segLen; i++) {
      seg += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    parts.push(seg);
  }
  return parts.join('-');
}
