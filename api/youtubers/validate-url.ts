// Vercel Serverless Function: /api/youtubers/validate-url
// Validates that a submitted channel link is strictly an official YouTube URL.

interface VercelRequestLike {
  method?: string;
  body?: Record<string, unknown>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }
  const rawUrl = String(req.body?.url || '').trim();
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const allowed = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be']);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && allowed.has(host) && parsed.pathname.length > 1) {
      res.status(200).json({ ok: true, normalizedUrl: parsed.toString() });
      return;
    }
  } catch {
    // invalid URL
  }
  res.status(400).json({ ok: false, error: 'Dozvoljeni su isključivo zvanični YouTube linkovi (youtube.com ili youtu.be).' });
}
