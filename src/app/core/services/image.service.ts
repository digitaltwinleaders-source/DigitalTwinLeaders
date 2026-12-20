import { Injectable } from '@angular/core';
import { IMAGE_MANIFEST } from '../generated/image-manifest';
import { staticImageUrl } from '../utils/image-hash';

@Injectable({ providedIn: 'root' })
export class ImageService {
  private readonly MAX_SIZE_KB = 200;
  private readonly MAX_WIDTH = 400;
  private readonly MAX_HEIGHT = 400;

  compressAndConvertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('File must be an image'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          // Resize if needed
          if (width > this.MAX_WIDTH || height > this.MAX_HEIGHT) {
            const ratio = Math.min(
              this.MAX_WIDTH / width,
              this.MAX_HEIGHT / height
            );
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, width, height);

          // Compress iteratively until under MAX_SIZE_KB
          let quality = 0.9;
          let base64 = canvas.toDataURL('image/jpeg', quality);

          while (
            this.getBase64SizeKB(base64) > this.MAX_SIZE_KB &&
            quality > 0.1
          ) {
            quality -= 0.1;
            base64 = canvas.toDataURL('image/jpeg', quality);
          }

          if (this.getBase64SizeKB(base64) > this.MAX_SIZE_KB) {
            reject(new Error('Image is too large even after compression. Please use a smaller image.'));
            return;
          }

          resolve(base64);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  // Slightly larger limit for blog covers vs council photos
  compressAndConvertToBase64Cover(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('File must be an image'));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          const MAX_W = 1200, MAX_H = 675; // 16:9
          if (width > MAX_W || height > MAX_H) {
            const ratio = Math.min(MAX_W / width, MAX_H / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
          let quality = 0.85;
          let base64 = canvas.toDataURL('image/jpeg', quality);
          while (this.getBase64SizeKB(base64) > 400 && quality > 0.1) {
            quality -= 0.1;
            base64 = canvas.toDataURL('image/jpeg', quality);
          }
          if (this.getBase64SizeKB(base64) > 400) {
            reject(new Error('Image too large. Please use a smaller image.'));
            return;
          }
          resolve(base64);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Logos keep their transparency, so they are stored as PNG (WebP if the PNG
   * is too big), never as JPEG. Scaled to fit 400 x 200.
   */
  compressLogoToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('File must be an image'));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const MAX_W = 400, MAX_H = 200, MAX_KB = 150;
          let scale = Math.min(1, MAX_W / img.width, MAX_H / img.height);
          for (let attempt = 0; attempt < 4; attempt++) {
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
            const png = canvas.toDataURL('image/png');
            if (this.getBase64SizeKB(png) <= MAX_KB) { resolve(png); return; }
            const webp = canvas.toDataURL('image/webp', 0.9);
            if (webp.startsWith('data:image/webp') && this.getBase64SizeKB(webp) <= MAX_KB) {
              resolve(webp);
              return;
            }
            scale *= 0.7;
          }
          reject(new Error('Logo is too large even after compression. Please use a smaller image.'));
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  private getBase64SizeKB(base64: string): number {
    const base64Data = base64.split(',')[1] || base64;
    return (base64Data.length * 3) / 4 / 1024;
  }

  // ── Migration helper ──────────────────────────────────────────────────────
  // When migrating to Firebase Storage, call this to get the display URL.
  // Components always call this — they never read photoBase64 directly.
  getDisplayUrl(member: { id?: string; slug?: string; photoBase64?: string; imageUrl?: string }): string {
    if (member.imageUrl) return member.imageUrl;
    const data = member.photoBase64;
    if (!data) return '';
    // A static file written at build time, only when it matches the stored data.
    return staticImageUrl(IMAGE_MANIFEST.photos, member.slug || member.id, data) ?? data;
  }
}