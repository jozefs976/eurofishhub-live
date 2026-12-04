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

function renderResized(img: HTMLImageElement, maxDim: number, quality: number): string {
  const longestSide = Math.max(img.width, img.height);
  const scale = longestSide > maxDim ? maxDim / longestSide : 1;
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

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
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return encodeSmallest(canvas, quality);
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

const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024;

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
    throw new Error('Slika je prevelika (maksimalno 15 MB).');
  }
  const normalizedMime = (file.type || '').toLowerCase().trim();
  if (normalizedMime && !ALLOWED_IMAGE_MIME_TYPES.has(normalizedMime)) {
    throw new Error('Dozvoljene su isključivo standardne slike (JPG, PNG, WebP).');
  }

  const cappedDim = Math.min(maxDimension, 840);
  const cappedQuality = Math.min(quality, 0.68);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Greška pri čitanju slike.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Neispravan format slike.'));
      img.onload = () => {
        try {
          let best = renderResized(img, cappedDim, cappedQuality);
          if (best.length <= maxDataUrlChars) {
            resolve(best);
            return;
          }

          // Pass 1: step down quality at current resolution
          const qualitySteps = [0.54, 0.44, 0.36].filter((q) => q < cappedQuality);
          for (const q of qualitySteps) {
            const candidate = renderResized(img, cappedDim, q);
            if (candidate.length < best.length) best = candidate;
            if (best.length <= maxDataUrlChars) {
              resolve(best);
              return;
            }
          }

          // Pass 2: gently scale down dimensions if still above target budget
          const dimSteps = [
            Math.round(cappedDim * 0.78),
            Math.round(cappedDim * 0.6),
            Math.round(cappedDim * 0.46),
          ].filter((d) => d >= 320);

          for (const d of dimSteps) {
            const candidate = renderResized(img, d, 0.46);
            if (candidate.length < best.length) best = candidate;
            if (best.length <= maxDataUrlChars) {
              resolve(best);
              return;
            }
          }

          resolve(best);
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Greška pri obradi slike.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
