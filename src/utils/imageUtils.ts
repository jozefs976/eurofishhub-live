export function getDataUrlMimeType(dataUrl: string): string {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,/.exec(dataUrl);
  return match ? match[1] : 'image/jpeg';
}

function encodeSmallest(canvas: HTMLCanvasElement, quality: number): string {
  const jpegUrl = canvas.toDataURL('image/jpeg', quality);
  try {
    const webpUrl = canvas.toDataURL('image/webp', quality);
    if (webpUrl.startsWith('data:image/webp') && webpUrl.length < jpegUrl.length) {
      return webpUrl;
    }
  } catch {
    // Fallback to JPEG if WebP encoding is unsupported
  }
  return jpegUrl;
}

type DrawableImageSource = HTMLImageElement | ImageBitmap;

function getSourceDimensions(source: DrawableImageSource): { width: number; height: number } {
  if ('naturalWidth' in source && source.naturalWidth > 0) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

function renderResized(source: DrawableImageSource, maxDim: number, quality: number): string {
  const { width, height } = getSourceDimensions(source);
  const longestSide = Math.max(width, height, 1);
  const scale = longestSide > maxDim ? maxDim / longestSide : 1;
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas nije podržan.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, targetW, targetH);
  return encodeSmallest(canvas, quality);
}

async function decodeImageSource(
  file: File
): Promise<{ source: DrawableImageSource; cleanup: () => void }> {
  // Prefer createImageBitmap (low RAM, honors EXIF orientation on modern mobile browsers)
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        cleanup: () => {
          try {
            bitmap.close();
          } catch {
            // ignore close errors
          }
        },
      };
    } catch {
      // Fall through to object URL / FileReader fallback
    }
  }

  // Fallback 1: Object URL (much lower memory footprint than base64 FileReader for 12–50MP phone photos)
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      const objectUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('ObjectURL decode failed'));
        el.src = objectUrl;
      });
      return {
        source: img,
        cleanup: () => {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {
            // ignore
          }
        },
      };
    } catch {
      // Fall through to FileReader fallback
    }
  }

  // Fallback 2: Classic FileReader data URL
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Greška pri čitanju slike.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () =>
      reject(
        new Error(
          'Format slike nije podržan u pregledaču (ako je HEIC/RAW, izaberi JPG ili PNG sliku ili slikaj direktno kamerom).'
        )
      );
    el.src = dataUrl;
  });

  return { source: img, cleanup: () => {} };
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
]);

const MAX_RAW_IMAGE_BYTES = 20 * 1024 * 1024;

/**
 * Universally validates, strips EXIF/GPS metadata (via clean canvas re-encode),
 * and compresses any user-uploaded image across the entire app.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 760,
  quality = 0.64,
  maxDataUrlChars = 115000
): Promise<string> {
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Slika je prevelika (maksimalno 20 MB).');
  }
  const normalizedMime = (file.type || '').toLowerCase().trim();
  if (
    normalizedMime &&
    !normalizedMime.startsWith('image/') &&
    !ALLOWED_IMAGE_MIME_TYPES.has(normalizedMime)
  ) {
    throw new Error('Dozvoljene su isključivo standardne slike (JPG, PNG, WebP).');
  }

  const cappedDim = Math.min(maxDimension, 840);
  const cappedQuality = Math.min(quality, 0.68);

  const { source, cleanup } = await decodeImageSource(file);
  try {
    let best = renderResized(source, cappedDim, cappedQuality);
    if (best.length <= maxDataUrlChars) {
      return best;
    }

    // Pass 1: step down quality at current resolution
    const qualitySteps = [0.54, 0.44, 0.36].filter((q) => q < cappedQuality);
    for (const q of qualitySteps) {
      const candidate = renderResized(source, cappedDim, q);
      if (candidate.length < best.length) best = candidate;
      if (best.length <= maxDataUrlChars) {
        return best;
      }
    }

    // Pass 2: gently scale down dimensions if still above target budget
    const dimSteps = Array.from(
      new Set([
        Math.round(cappedDim * 0.78),
        Math.round(cappedDim * 0.6),
        Math.round(cappedDim * 0.46),
        300,
        240,
        200,
        160,
      ])
    )
      .filter((d) => d > 0 && d < cappedDim)
      .sort((a, b) => b - a);

    for (const d of dimSteps) {
      for (const q of [0.44, 0.32, 0.24]) {
        const candidate = renderResized(source, d, q);
        if (candidate.length < best.length) best = candidate;
        if (best.length <= maxDataUrlChars) {
          return best;
        }
      }
    }

    return best;
  } finally {
    cleanup();
  }
}
