import { GoogleGenAI } from '@google/genai';

// Vercel Serverless Function: /api/eu/ai-review
// Runs background Gemini AI pre-review on EU organization/lake/shop/sponsor applications
// BEFORE admin approval & Polar payment.

interface VercelRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
}

export async function runEuApplicationAiReview(input: {
  planId: string;
  countryName: string;
  title: string;
  description: string;
  websiteUrl?: string;
  contactInfo?: string;
  fishSpecies?: string;
  lakeRules?: string;
  permitPrices?: string;
  bannerImageDataUrl?: string;
}): Promise<{ verdict: 'recommended' | 'needs_attention' | 'flagged'; score: number; note: string }> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Heuristic baseline check (works even before GEMINI_API_KEY is configured)
  const combined = `${input.title} ${input.description} ${input.websiteUrl || ''} ${input.fishSpecies || ''}`.toLowerCase();
  const forbiddenHits = ['elektro', 'mrež', 'dinamit', 'krivolov', 'casino', 'betting', 'crypto', 'porn', 'viagra'].filter((w) =>
    combined.includes(w)
  );
  if (forbiddenHits.length > 0) {
    return {
      verdict: 'flagged',
      score: 15,
      note: `Automatska provera detektovala rizične pojmove (${forbiddenHits.join(', ')}). Preporuka: detaljna ručna provera ili odbijanje.`,
    };
  }

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const hasDetails = input.title.trim().length >= 3 && input.description.trim().length >= 15;
    return {
      verdict: hasDetails ? 'recommended' : 'needs_attention',
      score: hasDetails ? 80 : 55,
      note: hasDetails
        ? 'Osnovna automatska provera uredna (nema spama ni zabranjenih pojmova). Čeka završnu potvrdu administratora.'
        : 'Opis je veoma kratak — preporuka da administrator proveri detalje i slike pre odobrenja za naplatu.',
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      {
        text: [
          'Ti si AI moderator za evropsku ribolovačku platformu EuroFishHub.',
          'Proveri sledeću EU poslovnu/sponzorsku prijavu PRE naplate preko Polar.sh.',
          'Oceni da li je prijava zaista vezana za sportski ribolov / jezero / prodavnicu opreme / udruženje / legalnog sponzora, i da nema spama, krivolova, prevara ili neprikladnog sadržaja.',
          'Vrati ISKLJUČIVO čist JSON bez markdown blokova u formatu:',
          '{"verdict":"recommended"|"needs_attention"|"flagged","score":0-100,"note":"kratka ocena na srpskom do 220 karaktera"}',
          '',
          `Paket: ${input.planId}`,
          `Država: ${input.countryName}`,
          `Naziv: ${input.title.slice(0, 120)}`,
          `Link/Sajt: ${(input.websiteUrl || 'nije unet').slice(0, 200)}`,
          `Kontakt: ${(input.contactInfo || '').slice(0, 140)}`,
          `Opis: ${input.description.slice(0, 800)}`,
          input.fishSpecies ? `Vrste riba: ${input.fishSpecies.slice(0, 200)}` : '',
          input.lakeRules ? `Pravila: ${input.lakeRules.slice(0, 300)}` : '',
          input.permitPrices ? `Cene dozvola: ${input.permitPrices.slice(0, 200)}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ];

    // Attach banner/photo for visual verification if provided as compact base64 data URL
    if (
      input.bannerImageDataUrl &&
      input.bannerImageDataUrl.startsWith('data:image/') &&
      input.bannerImageDataUrl.length < 400000
    ) {
      const m = input.bannerImageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (m) {
        parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
      }
    }

    const resp = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts }],
    });
    const rawText = (resp.text || '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(rawText) as {
      verdict?: string;
      score?: number;
      note?: string;
    };
    const verdict: 'recommended' | 'needs_attention' | 'flagged' =
      parsed.verdict === 'flagged' || parsed.verdict === 'needs_attention'
        ? parsed.verdict
        : 'recommended';
    const score =
      typeof parsed.score === 'number' && Number.isFinite(parsed.score)
        ? Math.min(100, Math.max(0, Math.round(parsed.score)))
        : verdict === 'recommended'
          ? 85
          : verdict === 'needs_attention'
            ? 55
            : 20;
    const note = String(parsed.note || 'AI pred-provera završena.').slice(0, 260);
    return { verdict, score, note };
  } catch {
    return {
      verdict: 'needs_attention',
      score: 65,
      note: 'AI provera privremeno nije dostupna — preporučuje se ručni pregled pre odobrenja za naplatu.',
    };
  }
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const body = req.body || {};
  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  if (!title) {
    res.status(400).json({ ok: false, error: 'Missing title' });
    return;
  }

  const review = await runEuApplicationAiReview({
    planId: String(body.planId || 'eu_organization'),
    countryName: String(body.countryName || 'EU'),
    title,
    description,
    websiteUrl: body.websiteUrl ? String(body.websiteUrl) : undefined,
    contactInfo: body.contactInfo ? String(body.contactInfo) : undefined,
    fishSpecies: body.fishSpecies ? String(body.fishSpecies) : undefined,
    lakeRules: body.lakeRules ? String(body.lakeRules) : undefined,
    permitPrices: body.permitPrices ? String(body.permitPrices) : undefined,
    bannerImageDataUrl: body.bannerImageDataUrl ? String(body.bannerImageDataUrl) : undefined,
  });

  res.status(200).json({ ok: true, ...review });
}
