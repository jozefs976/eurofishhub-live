import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';

// Vercel Serverless Function: /api/ai/admin-agent
// Full Admin AI Agent endpoint with Firebase JWT verification & structured JSON actions.

interface VercelRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
}

const PRIMARY_ADMIN_EMAIL = 'jozefs76@gmail.com';
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

function getProjectId(): string {
  if (process.env.FIREBASE_PROJECT_ID) return process.env.FIREBASE_PROJECT_ID.trim();
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
    // ignore
  }
  return 'methodical-broker-bgt36';
}

async function getGoogleCerts(): Promise<Record<string, string>> {
  if (cachedCerts && cachedCerts.expiresAt > Date.now()) return cachedCerts.certs;
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) throw new Error('Unable to load Firebase verification certificates.');
  const certs = (await resp.json()) as Record<string, string>;
  cachedCerts = { certs, expiresAt: Date.now() + 3600 * 1000 };
  return certs;
}

async function verifyAdminAuthHeader(
  authHeader: string | string[] | undefined
): Promise<{ uid: string; email: string } | null> {
  try {
    const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (!raw || !raw.startsWith('Bearer ')) return null;
    const token = raw.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [hB64, pB64, sB64] = parts;
    const header = JSON.parse(Buffer.from(hB64, 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== 'RS256' || !header.kid) return null;
    const payload = JSON.parse(Buffer.from(pB64, 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      email?: string;
      email_verified?: boolean;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    const projectId = getProjectId();
    if (projectId) {
      if (payload.aud !== projectId) return null;
      if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
    }
    const certs = await getGoogleCerts();
    const certPem = certs[header.kid];
    if (!certPem) return null;
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${hB64}.${pB64}`);
    verifier.end();
    if (!verifier.verify(certPem, Buffer.from(sB64, 'base64url'))) return null;
    if (!payload.email_verified || !payload.email) return null;
    if (payload.email.toLowerCase() !== PRIMARY_ADMIN_EMAIL) return null;
    return { uid: payload.sub, email: payload.email.toLowerCase() };
  } catch {
    return null;
  }
}

const ALLOWED_ACTION_TYPES = [
  'approve_member', 'reject_member', 'approve_warden', 'reject_warden',
  'approve_commercial_water', 'reject_commercial_water', 'approve_youtuber', 'reject_youtuber',
  'approve_classified', 'reject_classified',
  'approve_competition', 'reject_competition',
  'approve_association', 'reject_association', 'approve_federation', 'reject_federation',
  'approve_commercial_org', 'reject_commercial_org',
  'set_maintenance_banner', 'set_app_tier_mode', 'set_auto_signup_prompt',
  'save_standing_orders', 'approve_camera', 'reject_camera',
  'set_member_tier', 'ban_member', 'unban_member', 'delete_member',
  'set_honorary_badge', 'approve_shop', 'reject_shop', 'save_patron_orders',
  'set_patron_welcome', 'set_site_slogan', 'generate_site_logo',
  'create_sponsor_banner', 'remove_sponsor_banner', 'save_focus_orders',
] as const;

type AdminAiActionType = (typeof ALLOWED_ACTION_TYPES)[number];

const ACTION_PERMISSION_MAP: Record<AdminAiActionType, string> = {
  approve_member: 'approve_accounts', reject_member: 'approve_accounts',
  approve_warden: 'approve_accounts', reject_warden: 'approve_accounts',
  approve_commercial_water: 'approve_accounts', reject_commercial_water: 'approve_accounts',
  approve_youtuber: 'approve_accounts', reject_youtuber: 'approve_accounts',
  approve_classified: 'approve_classifieds', reject_classified: 'approve_classifieds',
  approve_competition: 'approve_competitions', reject_competition: 'approve_competitions',
  approve_association: 'approve_associations', reject_association: 'approve_associations',
  approve_federation: 'approve_associations', reject_federation: 'approve_associations',
  approve_commercial_org: 'approve_associations', reject_commercial_org: 'approve_associations',
  set_maintenance_banner: 'site_care', set_app_tier_mode: 'site_care',
  set_auto_signup_prompt: 'site_care', save_standing_orders: 'site_care',
  approve_camera: 'site_care', reject_camera: 'site_care',
  set_member_tier: 'vip_orders', ban_member: 'vip_orders',
  unban_member: 'vip_orders', delete_member: 'vip_orders',
  set_honorary_badge: 'sponsors_patrons', approve_shop: 'sponsors_patrons',
  reject_shop: 'sponsors_patrons', save_patron_orders: 'sponsors_patrons',
  set_patron_welcome: 'creative_branding', set_site_slogan: 'creative_branding',
  generate_site_logo: 'creative_branding', create_sponsor_banner: 'creative_branding',
  remove_sponsor_banner: 'creative_branding', save_focus_orders: 'site_care',
};

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const adminUser = await verifyAdminAuthHeader(req.headers.authorization);
  if (!adminUser) {
    res.status(403).json({
      error: 'Pristup Admin AI Agentu je dozvoljen isključivo glavnom administratoru (jozefs76@gmail.com).',
    });
    return;
  }

  const rawBody = req.body;
  let body: Record<string, unknown> = {};
  if (typeof rawBody === 'string') {
    try {
      body = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      body = {};
    }
  } else if (rawBody && typeof rawBody === 'object') {
    body = rawBody;
  }
  const question = String(body.question || '').trim().slice(0, 12000);
  if (!question) {
    res.status(400).json({ error: 'Unesi pitanje ili zadatak za AI Agenta.' });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'AI Agent trenutno nije podešen na serveru (nedostaje GEMINI_API_KEY u Vercel / Environment Variables).',
    });
    return;
  }

  const rawPerms = (body.permissions && typeof body.permissions === 'object' ? body.permissions : {}) as {
    enabled?: boolean;
    mode?: 'confirm' | 'auto';
    list?: string[];
  };
  const enabledMaster = Boolean(rawPerms.enabled);
  const allowedSet = new Set<string>(
    enabledMaster && Array.isArray(rawPerms.list) ? rawPerms.list.map((k) => String(k || '').trim()) : []
  );

  const systemInstruction = [
    'You are the dedicated Executive AI Agent built directly into the Admin Panel of EuroFishHub (Ribolovački Duh).',
    'Default language: Serbian (Latin script / latinica), or match the language the admin writes in.',
    'ALWAYS respond in JSON matching the responseSchema: { "reply": string, "actions": [...] }.',
    'If the admin is only asking a question or brainstorming, return "actions": [].',
    `Master Authority Enabled: ${enabledMaster ? 'YES' : 'NO (PAUSED — return actions: [])'}`,
    `Execution Mode: ${rawPerms.mode === 'auto' ? 'AUTO' : 'CONFIRM'}`,
    `Allowed Permission Keys: ${Array.from(allowedSet).join(', ') || 'NONE'}`,
    'For create_sponsor_banner set targetLabel to Brand Name and value to: Title | Subtitle | Placement(global|prognoza|oglasnik|vode|takmicenja|prodavnice) | CountryCode(RS|HR|HU|DE|EU|ALL) | TargetUrl | VisualPrompt.',
    'For set_patron_welcome set targetId="global" and value to the warm welcome message (or empty string to clear).',
    'For set_site_slogan set targetId="global" and value to the short site slogan.',
    'NAPOMENA ZA TAKMIČENJA: Objava svih takmičenja (Srbija i EU) je 100% BESPLATNA; prilikom odobravanja proveravaj isključivo propise i urednost podataka — nikada ne odbijaj zbog naplate.',
    `NEVER ban, delete, reject, or downgrade the Primary Admin (${PRIMARY_ADMIN_EMAIL}).`,
    body.standingOrders ? `\nSTANDING ORDERS:\n${String(body.standingOrders).slice(0, 2000)}` : '',
    body.patronOrders ? `\nPATRON ORDERS:\n${String(body.patronOrders).slice(0, 2000)}` : '',
    body.focusOrders ? `\nFOCUS ORDERS:\n${String(body.focusOrders).slice(0, 2000)}` : '',
    body.activeBanners ? `\nACTIVE BANNERS:\n${String(body.activeBanners).slice(0, 3500)}` : '',
    body.siteContext ? `\nLIVE ADMIN SNAPSHOT:\n${String(body.siteContext).slice(0, 4500)}` : '',
    body.memberDirectory ? `\nMEMBERS:\n${String(body.memberDirectory).slice(0, 14000)}` : '',
    body.pendingQueue ? `\nPENDING QUEUE:\n${String(body.pendingQueue).slice(0, 8000)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const rawHistory = Array.isArray(body.history) ? body.history.slice(-16) : [];
  const structuredTurns: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const h = item as { role?: string; text?: string };
    const role: 'user' | 'model' = h.role === 'model' ? 'model' : 'user';
    const txt = String(h.text || '').trim().slice(0, 4000);
    if (!txt) continue;
    const prev = structuredTurns[structuredTurns.length - 1];
    if (prev && prev.role === role) prev.parts[0].text += `\n\n${txt}`;
    else structuredTurns.push({ role, parts: [{ text: txt }] });
  }
  while (structuredTurns.length > 0 && structuredTurns[0].role !== 'user') structuredTurns.shift();
  const lastTurn = structuredTurns[structuredTurns.length - 1];
  if (lastTurn && lastTurn.role === 'user') lastTurn.parts[0].text += `\n\n${question}`;
  else structuredTurns.push({ role: 'user', parts: [{ text: question }] });

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  const candidateModels = [
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
  ] as const;
  let answer = '';
  let actions: Array<{ type: AdminAiActionType; targetId: string; targetLabel: string; value: string; reason: string }> = [];
  let usedModel: string = candidateModels[0];
  let lastError: unknown = null;

  for (const modelName of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: structuredTurns,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              actions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: [...ALLOWED_ACTION_TYPES] },
                    targetId: { type: Type.STRING },
                    targetLabel: { type: Type.STRING },
                    value: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['type', 'targetId', 'targetLabel', 'value', 'reason'],
                },
              },
            },
            required: ['reply', 'actions'],
          },
        },
      });
      const textOut = (response.text ?? '').trim();
      if (textOut) {
        try {
          const parsed = JSON.parse(textOut) as { reply?: unknown; actions?: unknown[] };
          answer = String(parsed.reply || '').trim();
          const rawList = Array.isArray(parsed.actions) ? parsed.actions : [];
          actions = rawList
            .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
            .map((a) => ({
              type: String(a.type || '') as AdminAiActionType,
              targetId: String(a.targetId || '').trim().slice(0, 128),
              targetLabel: String(a.targetLabel || '').trim().slice(0, 220),
              value: String(a.value || '').trim().slice(0, 2000),
              reason: String(a.reason || '').trim().slice(0, 320),
            }))
            .filter((a) => {
              if (!ALLOWED_ACTION_TYPES.includes(a.type)) return false;
              if (!enabledMaster) return false;
              const isProtectedAdminTarget =
                a.targetId === adminUser.uid ||
                a.targetLabel.toLowerCase().includes(PRIMARY_ADMIN_EMAIL);
              if (
                isProtectedAdminTarget &&
                (a.type === 'ban_member' ||
                  a.type === 'delete_member' ||
                  a.type === 'reject_member' ||
                  a.type === 'set_member_tier')
              ) {
                return false;
              }
              if (a.type === 'save_focus_orders') {
                return allowedSet.has('site_care') || allowedSet.has('creative_branding');
              }
              return allowedSet.has(ACTION_PERMISSION_MAP[a.type]);
            })
            .slice(0, 35);
        } catch {
          answer = textOut;
          actions = [];
        }
        if (answer) {
          usedModel = modelName;
          break;
        }
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (!answer) {
    const errMsg = lastError instanceof Error ? lastError.message : 'Nepoznata greška Gemini API-ja.';
    res.status(500).json({ error: `Greška pri komunikaciji sa Admin AI Agentom (${errMsg.slice(0, 180)}).` });
    return;
  }

  res.status(200).json({ answer, actions, model: usedModel });
}
