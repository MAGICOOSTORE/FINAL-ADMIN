import type { ImageUploadItem } from '../types/product';
import { stripDataUrlPrefix } from './productUtils';

const DEFAULT_MAX_WIDTH = 1000;
const DEFAULT_JPEG_QUALITY = 0.8;

function toJpegFileName(originalName: string): string {
  const trimmed = originalName.trim() || 'image';
  const dotIndex = trimmed.lastIndexOf('.');
  const baseName = dotIndex > 0 ? trimmed.slice(0, dotIndex) : trimmed;
  return `${baseName}.jpg`;
}

export async function compressImageFile(
  file: File,
  maxWidth: number = DEFAULT_MAX_WIDTH,
  quality: number = DEFAULT_JPEG_QUALITY
): Promise<ImageUploadItem> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Impossible de lire l'image "${file.name}".`));
      img.src = objectUrl;
    });

    const scale = image.width > maxWidth ? maxWidth / image.width : 1;
    const targetWidth = Math.max(1, Math.round(image.width * scale));
    const targetHeight = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Impossible d’initialiser le canvas pour la compression.');
    }

    // Fill white background so transparent PNG/WebP images convert cleanly to JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = stripDataUrlPrefix(dataUrl);

    return {
      name: toJpegFileName(file.name),
      mimeType: 'image/jpeg',
      base64,
      previewUrl: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
