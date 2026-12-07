import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// Vercel Serverless Function: /api/polar-webhook
// Handles Polar.sh Merchant of Record webhooks (Standard Webhooks HMAC-SHA256)
// and updates Firebase Firestore via zero-dependency Service Account JWT + Firestore REST API.

export const config = {
  api: {
    bodyParser: false,
  },
};

interface VercelRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  on?: (event: string, cb: (chunk: Buffer) => void) => void;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

interface ServiceAccountCreds {
  client_email: string;
  private_key: string;
  project_id?: string;
}

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

function readAppletConfig(): FirebaseAppletConfig {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as Partial<FirebaseAppletConfig>;
      if (parsed.projectId) {
        return {
          projectId: parsed.projectId,
          firestoreDatabaseId: parsed.firestoreDatabaseId || '(default)',
        };
      }
    }
  } catch {
    // Fallback to env vars below
  }
  return {
    projectId: (process.env.FIREBASE_PROJECT_ID || '').trim(),
    firestoreDatabaseId: (process.env.FIREBASE_DATABASE_ID || '(default)').trim(),
  };
}

function parseServiceAccount(): ServiceAccountCreds | null {
  const raw = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (!raw) return null;
  try {
    const jsonStr = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(jsonStr) as Partial<ServiceAccountCreds>;
    if (!parsed.client_email || !parsed.private_key) return null;
    return {
      client_email: parsed.client_email,
      private_key: parsed.private_key.replace(/\\n/g, '\n'),
      project_id: parsed.project_id,
    };
  } catch {
    return null;
  }
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

async function getGoogleAccessToken(sa: ServiceAccountCreds): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );
  const signingInput = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(sa.private_key));
  const assertion = `${signingInput}.${signature}`;

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!resp.ok) {
    throw new Error(`Google OAuth token failed: HTTP ${resp.status}`);
  }
  const data = (await resp.json()) as { access_token?: string };
  if (!data.access_token) throw new Error('Missing Google access_token');
  return data.access_token;
}

type FirestoreRestValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null };

function toFsValue(val: unknown): FirestoreRestValue {
  if (val === null || val === undefined) return { nullValue: null };
  if (val instanceof Date) return { timestampValue: val.toISOString() };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

async function firestorePatchDocument(
  sa: ServiceAccountCreds,
  collectionPath: string,
  docId: string,
  fields: Record<string, unknown>
): Promise<boolean> {
  const cfg = readAppletConfig();
  const projectId = cfg.projectId || sa.project_id || '';
  const databaseId = cfg.firestoreDatabaseId || '(default)';
  if (!projectId || !docId) return false;

  const accessToken = await getGoogleAccessToken(sa);
  const safeDocId = encodeURIComponent(docId);
  const fieldNames = Object.keys(fields);
  const maskParams = fieldNames.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/${collectionPath}/${safeDocId}?${maskParams}`;

  const fsFields: Record<string, FirestoreRestValue> = {};
  for (const [k, v] of Object.entries(fields)) {
    fsFields[k] = toFsValue(v);
  }

  const resp = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields: fsFields }),
  });
  return resp.ok;
}

export function verifyPolarWebhookSignature(
  rawBody: Buffer,
  headers: Record<string, string | string[] | undefined>,
  secret: string
): boolean {
  const getHeader = (name: string): string => {
    const v = headers[name] || headers[name.toLowerCase()];
    return Array.isArray(v) ? String(v[0] || '') : String(v || '');
  };

  const sigHeader = (getHeader('webhook-signature') || getHeader('x-polar-signature')).trim();
  if (!sigHeader || !secret) return false;

  const webhookId = getHeader('webhook-id').trim();
  const webhookTimestamp = getHeader('webhook-timestamp').trim();
  const signedPayload =
    webhookId && webhookTimestamp
      ? `${webhookId}.${webhookTimestamp}.${rawBody.toString('utf8')}`
      : rawBody.toString('utf8');

  // Support Standard Webhooks secret formats: raw string or whsec_<base64>
  const secretKeys: Array<string | Buffer> = [secret];
  if (secret.startsWith('whsec_')) {
    try {
      secretKeys.push(Buffer.from(secret.slice(6), 'base64'));
    } catch {
      // ignore invalid base64
    }
  }

  const expectedDigests: string[] = [];
  for (const key of secretKeys) {
    expectedDigests.push(crypto.createHmac('sha256', key).update(signedPayload).digest('base64'));
    expectedDigests.push(crypto.createHmac('sha256', key).update(signedPayload).digest('hex'));
  }

  const candidates = sigHeader
    .split(/\s+/)
    .map((part) => part.replace(/^v1,/, '').replace(/^sha256=/, '').trim())
    .filter(Boolean);

  for (const candidate of candidates) {
    for (const expected of expectedDigests) {
      const a = Buffer.from(candidate);
      const b = Buffer.from(expected);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        return true;
      }
    }
  }
  return false;
}

async function readRawBody(req: VercelRequestLike): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8');
  if (req.body && typeof req.body === 'object') return Buffer.from(JSON.stringify(req.body), 'utf8');
  if (typeof req.on === 'function') {
    return await new Promise<Buffer>((resolve) => {
      const chunks: Buffer[] = [];
      req.on!('data', (chunk: Buffer) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
      req.on!('end', () => resolve(Buffer.concat(chunks)));
    });
  }
  return Buffer.alloc(0);
}

export function getPolarReadinessSummary() {
  return {
    webhookSecretConfigured: Boolean((process.env.POLAR_WEBHOOK_SECRET || '').trim()),
    accessTokenConfigured: Boolean((process.env.POLAR_ACCESS_TOKEN || '').trim()),
    firestoreAdminConfigured: Boolean(parseServiceAccount()),
    configuredPlans: {
      eu_member: Boolean((process.env.POLAR_PRODUCT_ID_EU_MEMBER || process.env.POLAR_PRODUCT_ID_MEMBER || '').trim()),
      eu_organization: Boolean((process.env.POLAR_PRODUCT_ID_EU_ORGANIZATION || process.env.POLAR_PRODUCT_ID_ASSOCIATION || '').trim()),
      eu_commercial_lake: Boolean((process.env.POLAR_PRODUCT_ID_EU_COMMERCIAL_LAKE || process.env.POLAR_PRODUCT_ID_COMMERCIAL || '').trim()),
      eu_tackle_shop: Boolean((process.env.POLAR_PRODUCT_ID_EU_TACKLE_SHOP || '').trim()),
      eu_site_sponsor: Boolean((process.env.POLAR_PRODUCT_ID_EU_SITE_SPONSOR || '').trim()),
      eu_main_patron: Boolean((process.env.POLAR_PRODUCT_ID_EU_MAIN_PATRON || '').trim()),
      eu_donation: Boolean((process.env.POLAR_PRODUCT_ID_EU_DONATION || '').trim()),
    },
    webhookEndpoint: '/api/polar-webhook',
  };
}

export async function processPolarWebhookEvent(event: Record<string, unknown>): Promise<{
  eventType: string;
  handled: boolean;
  firestoreUpdated: boolean;
  action: string;
}> {
  const eventType = String(event.type || '').trim();
  const data = (event.data || {}) as Record<string, unknown>;
  const metadata = (data.metadata || {}) as Record<string, unknown>;

  const userId = String(metadata.userId || metadata.uid || '').trim();
  const planId = String(metadata.planId || '').trim();
  const requestId = String(metadata.requestId || '').trim();
  const competitionId = String(metadata.competitionId || '').trim();
  const countryCode = String(metadata.countryCode || 'EU').trim().toUpperCase().slice(0, 8);
  const monthsRaw = Number(metadata.quantity || metadata.monthsCount || data.quantity || 1);
  const monthsCount = Number.isFinite(monthsRaw) ? Math.min(12, Math.max(1, Math.round(monthsRaw))) : 1;

  const orderId = String(data.id || '').trim();
  const subscriptionId = String(data.subscription_id || data.id || '').trim();
  const amountCents = Number(data.amount || data.total_amount || 0);
  const amountEur = Number.isFinite(amountCents) && amountCents > 0 ? Number((amountCents / 100).toFixed(2)) : 0;
  const customerObj = (data.customer || {}) as Record<string, unknown>;
  const donorEmail = String(customerObj.email || data.customer_email || '').trim().slice(0, 128);
  const donorName = String(customerObj.name || metadata.donorName || donorEmail.split('@')[0] || 'EU Podržavalac').slice(0, 80);

  const sa = parseServiceAccount();
  const now = new Date();

  const isPaidEvent =
    eventType === 'order.paid' ||
    eventType === 'subscription.active' ||
    eventType === 'subscription.created' ||
    eventType === 'checkout.updated' && String(data.status || '') === 'succeeded';

  const isRevokedEvent =
    eventType === 'subscription.revoked' ||
    eventType === 'subscription.canceled' ||
    eventType === 'order.refunded';

  if (isPaidEvent) {
    // 1. Direct EU Member activation (10 EUR/yr + VAT)
    if (planId === 'eu_member' && userId) {
      const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      let firestoreUpdated = false;
      if (sa) {
        firestoreUpdated = await firestorePatchDocument(sa, 'users', userId, {
          subscriptionStatus: 'active',
          premiumUntil: expiresAt,
          premiumSource: 'polar_eu_member',
          updatedAt: now,
        });
      }
      return { eventType, handled: true, firestoreUpdated, action: `activated_eu_member:${userId}` };
    }

    // 2. Voluntary Donation (Pay What You Want) + optional Competition supporterBadge
    if (planId === 'eu_donation') {
      const donationDocId = `polardon_${(orderId || crypto.randomBytes(6).toString('hex')).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)}`;
      let firestoreUpdated = false;
      if (sa) {
        const okDonation = await firestorePatchDocument(sa, 'donations', donationDocId, {
          ownerId: userId || 'anonymous',
          donorName,
          donorEmail,
          countryCode,
          amountEur,
          currency: 'EUR',
          competitionId: competitionId || '',
          polarOrderId: orderId,
          status: 'paid',
          createdAt: now,
          updatedAt: now,
        });
        let okComp = true;
        if (competitionId) {
          okComp = await firestorePatchDocument(sa, 'competitions', competitionId, {
            supporterBadge: true,
            updatedAt: now,
          });
        }
        firestoreUpdated = okDonation && okComp;
      }
      return { eventType, handled: true, firestoreUpdated, action: `recorded_donation:${donationDocId}` };
    }

    // 3. Approved EU Business / Sponsor / Lake / Main Patron request activation
    if (requestId) {
      const durationDays =
        planId === 'eu_organization' ? 365 : monthsCount * 30;
      const expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
      let firestoreUpdated = false;
      if (sa) {
        const okReq = await firestorePatchDocument(sa, 'eu_billing_requests', requestId, {
          status: 'published',
          polarOrderId: orderId,
          polarSubscriptionId: subscriptionId,
          activatedAtIso: now.toISOString(),
          expiresAtIso: expiresAt.toISOString(),
          expiresAt,
          updatedAt: now,
        });
        // Also extend owner's premium access when organization/lake/shop/sponsor pays
        if (userId) {
          await firestorePatchDocument(sa, 'users', userId, {
            subscriptionStatus: 'active',
            premiumUntil: expiresAt,
            premiumSource: `polar_${planId || 'eu_business'}`,
            updatedAt: now,
          });
        }
        firestoreUpdated = okReq;
      }
      return { eventType, handled: true, firestoreUpdated, action: `activated_request:${requestId}` };
    }
  }

  if (isRevokedEvent) {
    let firestoreUpdated = false;
    if (requestId && sa) {
      firestoreUpdated = await firestorePatchDocument(sa, 'eu_billing_requests', requestId, {
        status: 'canceled',
        expiresAt: now,
        expiresAtIso: now.toISOString(),
        updatedAt: now,
      });
    }
    if (userId && sa && planId === 'eu_member') {
      const okUser = await firestorePatchDocument(sa, 'users', userId, {
        subscriptionStatus: 'canceled',
        premiumUntil: now,
        updatedAt: now,
      });
      firestoreUpdated = firestoreUpdated || okUser;
    }
    return { eventType, handled: true, firestoreUpdated, action: `revoked:${requestId || userId || 'unknown'}` };
  }

  return { eventType, handled: false, firestoreUpdated: false, action: 'ignored_event' };
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method === 'GET') {
    res.status(200).json({ ok: true, ...getPolarReadinessSummary() });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const secret = (process.env.POLAR_WEBHOOK_SECRET || '').trim();
  if (!secret) {
    res.status(503).json({
      ok: false,
      configured: false,
      error: 'POLAR_WEBHOOK_SECRET is not configured yet.',
    });
    return;
  }

  const rawBody = await readRawBody(req);
  if (!verifyPolarWebhookSignature(rawBody, req.headers, secret)) {
    res.status(401).json({ ok: false, error: 'Invalid Polar webhook signature.' });
    return;
  }

  try {
    const event = JSON.parse(rawBody.toString('utf8')) as Record<string, unknown>;
    const result = await processPolarWebhookEvent(event);
    res.status(200).json({ ok: true, ...result });
  } catch (err) {
    console.error('Polar webhook processing error:', err);
    res.status(400).json({ ok: false, error: 'Invalid webhook JSON payload.' });
  }
}
