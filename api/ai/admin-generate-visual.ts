import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

// Vercel Serverless Function: /api/ai/admin-generate-visual
// Generates sanitized vector SVG logos and sponsor/promo banners for Admin AI Agent.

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

async function verifyAdminAuthHeader(authHeader: string | string[] | undefined): Promise<boolean> {
  try {
    const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (!raw || !raw.startsWith('Bearer ')) return false;
    const parts = raw.slice(7).trim().split('.');
    if (parts.length !== 3) return false;
    const [hB64, pB64, sB64] = parts;
    const header = JSON.parse(Buffer.from(hB64, 'base64url').toString('utf8')) as { alg?: string; kid?: string };
    if (header.alg !== 'RS256' || !header.kid) return false;
    const payload = JSON.parse(Buffer.from(pB64, 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      exp?: number;
      email?: string;
      email_verified?: boolean;
    };
    if (typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000)) return false;
    const projectId = getProjectId();
    if (projectId && (payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}`)) {
      return false;
    }
    if (!cachedCerts || cachedCerts.expiresAt <= Date.now()) {
      const resp = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
      if (!resp.ok) return false;
      cachedCerts = { certs: (await resp.json()) as Record<string, string>, expiresAt: Date.now() + 3600 * 1000 };
    }
    const certPem = cachedCerts.certs[header.kid];
    if (!certPem) return false;
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${hB64}.${pB64}`);
    verifier.end();
    if (!verifier.verify(certPem, Buffer.from(sB64, 'base64url'))) return false;
    return Boolean(payload.email_verified && payload.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL);
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!(await verifyAdminAuthHeader(req.headers.authorization))) {
    res.status(403).json({ error: 'Generisanje vizuala je dozvoljeno isključivo glavnom administratoru.' });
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
  const kind: 'logo' | 'banner' = body.kind === 'logo' ? 'logo' : 'banner';
  const prompt = String(body.prompt || '').trim().slice(0, 1200);
  const brandName = String(body.brandName || 'EuroFishHub').trim().slice(0, 80);
  const title = String(body.title || '').trim().slice(0, 100);
  const subtitle = String(body.subtitle || '').trim().slice(0, 140);

  const escapeXml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const sanitizeSvg = (raw: string): string | null => {
    const cleaned = raw.replace(/```(?:svg|xml|html)?/gi, '').replace(/```/g, '').trim();
    const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
    if (!match) return null;
    let svg = match[0]
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    if (!/xmlns\s*=/i.test(svg)) svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    return svg.length >= 120 && svg.length <= 48000 ? svg : null;
  };

  let finalSvg: string | null = null;
  let usedModel = 'vector-studio';
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    for (const modelName of [
      'gemini-4-hydrogen',
      'gemini-3.1-flash-lite',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
    ] as const) {
      try {
        const resp = await ai.models.generateContent({
          model: modelName,
          contents: `Kind: ${kind}\nBrand: ${brandName}\nTitle: ${title}\nSubtitle: ${subtitle}\nBrief: ${prompt}`,
          config: {
            systemInstruction:
              kind === 'logo'
                ? 'Output ONLY valid raw SVG starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"> and ending with </svg>. Modern European fishing emblem, no scripts, no markdown.'
                : 'Output ONLY valid raw SVG starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320"> and ending with </svg>. Modern fishing sponsor banner with high-contrast Serbian Latin text on the left and emblem on the right, no scripts, no markdown.',
          },
        });
        const candidate = sanitizeSvg(resp.text || '');
        if (candidate) {
          finalSvg = candidate;
          usedModel = modelName;
          break;
        }
      } catch {
        // try next model
      }
    }
  }

  if (!finalSvg) {
    finalSvg =
      kind === 'logo'
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" rx="112" fill="#064e3b"/><circle cx="256" cy="256" r="210" fill="none" stroke="#f59e0b" stroke-width="8"/><text x="256" y="275" text-anchor="middle" font-family="system-ui,sans-serif" font-size="38" font-weight="900" fill="#ffffff">${escapeXml(brandName.slice(0, 18))}</text></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320"><rect width="1200" height="320" rx="24" fill="#064e3b"/><text x="56" y="148" font-family="system-ui,sans-serif" font-size="44" font-weight="900" fill="#ffffff">${escapeXml((title || brandName).slice(0, 42))}</text><text x="56" y="200" font-family="system-ui,sans-serif" font-size="22" font-weight="600" fill="#fde68a">${escapeXml((subtitle || 'EuroFishHub Partner').slice(0, 68))}</text></svg>`;
  }

  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(finalSvg, 'utf8').toString('base64')}`;
  res.status(200).json({ dataUrl, model: usedModel, kind });
}
