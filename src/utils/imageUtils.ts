export interface ImageValidationOptions {
  maxRawBytes?: number;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export function validateImageFile(
  file: File,
  maxRawBytes = 12 * 1024 * 1024
): { valid: true } | { valid: false; error: string } {
  if (!file) {
    return { valid: false, error: 'No image file selected.' };
  }

  const lowerType = (file.type || '').toLowerCase();
  const extMatch = /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name || '');

  if (lowerType && !lowerType.startsWith('image/')) {
    return {
      valid: false,
      error: 'Unsupported file type. Please choose a JPG, PNG, or WebP photo.',
    };
  }

  if (!lowerType && !extMatch) {
    return {
      valid: false,
      error: 'Unsupported image format. Please choose a JPG, PNG, or WebP photo.',
    };
  }

  if (lowerType && !ALLOWED_IMAGE_MIME_TYPES.has(lowerType) && lowerType !== 'image/gif') {
    return {
      valid: false,
      error: 'Unsupported image format. Please choose a JPG, PNG, or WebP photo.',
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'Selected image file is empty.' };
  }

  if (file.size > maxRawBytes) {
    const maxMb = Math.round((maxRawBytes / (1024 * 1024)) * 10) / 10;
    return {
      valid: false,
      error: `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is ${maxMb} MB.`,
    };
  }

  return { valid: true };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image preview.'));
    img.src = src;
  });
}

export async function validateAndCompressImage(
  file: File,
  options: ImageValidationOptions = {}
): Promise<string> {
  const {
    maxRawBytes = 12 * 1024 * 1024,
    maxWidth = 1280,
    maxHeight = 1280,
    quality = 0.78,
  } = options;

  const check = validateImageFile(file, maxRawBytes);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Canvas downscale and JPEG compress for reliable upload & localStorage quota safety
  const img = await loadImageElement(rawDataUrl);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  if (!origW || !origH) {
    return rawDataUrl;
  }

  let targetW = origW;
  let targetH = origH;

  if (targetW > maxWidth) {
    targetH = Math.round((targetH * maxWidth) / targetW);
    targetW = maxWidth;
  }
  if (targetH > maxHeight) {
    targetW = Math.round((targetW * maxHeight) / targetH);
    targetH = maxHeight;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetW);
  canvas.height = Math.max(1, targetH);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  try {
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return rawDataUrl;
  }
}

export function compressCanvasSnapshot(
  sourceCanvas: HTMLCanvasElement,
  maxDimension = 1280,
  quality = 0.78
): string {
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;
  if (!srcW || !srcH) {
    return sourceCanvas.toDataURL('image/jpeg', quality);
  }

  let targetW = srcW;
  let targetH = srcH;

  if (targetW > maxDimension) {
    targetH = Math.round((targetH * maxDimension) / targetW);
    targetW = maxDimension;
  }
  if (targetH > maxDimension) {
    targetW = Math.round((targetW * maxDimension) / targetH);
    targetH = maxDimension;
  }

  if (targetW === srcW && targetH === srcH) {
    return sourceCanvas.toDataURL('image/jpeg', quality);
  }

  const scaled = document.createElement('canvas');
  scaled.width = Math.max(1, targetW);
  scaled.height = Math.max(1, targetH);
  const ctx = scaled.getContext('2d');
  if (!ctx) {
    return sourceCanvas.toDataURL('image/jpeg', quality);
  }
  ctx.drawImage(sourceCanvas, 0, 0, scaled.width, scaled.height);
  return scaled.toDataURL('image/jpeg', quality);
}
