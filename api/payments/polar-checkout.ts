// Vercel Serverless Function: /api/payments/polar-checkout
// Creates a Polar.sh Checkout session for any of the 7 EU plans with VAT handled by Polar (MoR).

interface VercelRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
}

const PLAN_PRICING: Record<string, { amountEur: number; envKeys: string[] }> = {
  eu_member: { amountEur: 10, envKeys: ['POLAR_PRODUCT_ID_EU_MEMBER', 'POLAR_PRODUCT_ID_MEMBER'] },
  eu_organization: { amountEur: 20, envKeys: ['POLAR_PRODUCT_ID_EU_ORGANIZATION', 'POLAR_PRODUCT_ID_ASSOCIATION'] },
  eu_commercial_lake: { amountEur: 20, envKeys: ['POLAR_PRODUCT_ID_EU_COMMERCIAL_LAKE', 'POLAR_PRODUCT_ID_COMMERCIAL'] },
  eu_tackle_shop: { amountEur: 15, envKeys: ['POLAR_PRODUCT_ID_EU_TACKLE_SHOP'] },
  eu_site_sponsor: { amountEur: 30, envKeys: ['POLAR_PRODUCT_ID_EU_SITE_SPONSOR'] },
  eu_main_patron: { amountEur: 50, envKeys: ['POLAR_PRODUCT_ID_EU_MAIN_PATRON'] },
  eu_donation: { amountEur: 0, envKeys: ['POLAR_PRODUCT_ID_EU_DONATION'] },
};

function resolveProductId(planId: string): { amountEur: number; productId: string } {
  const entry = PLAN_PRICING[planId] || PLAN_PRICING.eu_member;
  for (const key of entry.envKeys) {
    const v = (process.env[key] || '').trim();
    if (v) return { amountEur: entry.amountEur, productId: v };
  }
  return { amountEur: entry.amountEur, productId: '' };
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const body = req.body || {};
  const planIdRaw = String(body.planId || '').trim();
  const planId = planIdRaw in PLAN_PRICING ? planIdRaw : 'eu_member';
  const userId = String(body.userId || '').trim().slice(0, 128);
  const requestId = String(body.requestId || '').trim().slice(0, 128);
  const competitionId = String(body.competitionId || '').trim().slice(0, 128);
  const countryCode = String(body.countryCode || 'EU').trim().toUpperCase().slice(0, 8);
  const customerEmail = String(body.customerEmail || '').trim().slice(0, 128);
  const qtyRaw = Number(body.quantity || 1);
  const quantity = Number.isFinite(qtyRaw) ? Math.min(12, Math.max(1, Math.round(qtyRaw))) : 1;

  const { amountEur, productId } = resolveProductId(planId);
  const polarToken = (process.env.POLAR_ACCESS_TOKEN || '').trim();

  if (!polarToken || !productId) {
    res.status(200).json({
      ok: false,
      configured: false,
      planId,
      amountEur,
      quantity,
      message:
        'Polar.sh online naplata se aktivira čim Admin unese POLAR_ACCESS_TOKEN i Product ID za ovaj paket u .env podešavanja.',
    });
    return;
  }

  const appUrl = (process.env.APP_URL || 'https://eurofishhub.vercel.app').replace(/\/+$/, '');

  const metadata: Record<string, string | number> = {
    planId,
    countryCode,
    quantity,
  };
  if (userId) metadata.userId = userId;
  if (requestId) metadata.requestId = requestId;
  if (competitionId) metadata.competitionId = competitionId;

  const checkoutPayload: Record<string, unknown> = {
    products: [productId],
    success_url: `${appUrl}/?polar_checkout_id={CHECKOUT_ID}&polar_plan=${encodeURIComponent(planId)}`,
    metadata,
  };
  if (customerEmail) checkoutPayload.customer_email = customerEmail;
  if (quantity > 1) checkoutPayload.allow_discount_codes = true;

  try {
    const resp = await fetch('https://api.polar.sh/v1/checkouts/', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${polarToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(checkoutPayload),
    });

    if (!resp.ok) {
      res.status(502).json({
        ok: false,
        configured: true,
        error: 'Polar.sh checkout session could not be created.',
      });
      return;
    }

    const data = (await resp.json()) as { id?: string; url?: string };
    res.status(200).json({
      ok: true,
      configured: true,
      checkoutId: data.id || '',
      checkoutUrl: data.url || '',
      amountEur,
      quantity,
    });
  } catch {
    res.status(502).json({ ok: false, configured: true, error: 'Polar.sh network error.' });
  }
}
