export type ParsedVideoSource =
  | { kind: 'youtube'; embedUrl: string; watchUrl: string }
  | { kind: 'vimeo'; embedUrl: string; watchUrl: string }
  | { kind: 'video'; src: string }
  | { kind: 'link'; watchUrl: string };

export function normalizeWebsiteUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return undefined;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return undefined;
    }
    return parsed.toString().slice(0, 300);
  } catch {
    return undefined;
  }
}

export function normalizeVideoInput(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:video/')) {
    return trimmed;
  }
  return normalizeWebsiteUrl(trimmed);
}

export function parseVideoSource(raw?: string): ParsedVideoSource | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('data:video/')) {
    return { kind: 'video', src: trimmed };
  }

  const safeUrl = normalizeWebsiteUrl(trimmed);
  if (!safeUrl) return null;

  try {
    const u = new URL(safeUrl);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}`,
          watchUrl: safeUrl,
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      let id = u.searchParams.get('v') || '';
      if (!id && u.pathname.startsWith('/shorts/')) {
        id = u.pathname.split('/')[2] || '';
      }
      if (!id && u.pathname.startsWith('/embed/')) {
        id = u.pathname.split('/')[2] || '';
      }
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}`,
          watchUrl: safeUrl,
        };
      }
    }

    if (host === 'vimeo.com') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && /^\d{4,14}$/.test(id)) {
        return {
          kind: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${id}`,
          watchUrl: safeUrl,
        };
      }
    }

    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u.pathname)) {
      return { kind: 'video', src: safeUrl };
    }

    return { kind: 'link', watchUrl: safeUrl };
  } catch {
    return null;
  }
}
