// Shared by the build script and the app. A photo or cover is only swapped for
// its static file when this hash of the stored data matches the hash taken at
// build time. If an editor changes an image after the build, the hashes differ
// and the app keeps using the stored data until the next build.

export interface ImageManifestEntry {
  /** hash of the stored data URI */
  h: string;
  /** public URL of the static file */
  u: string;
}

export interface ImageManifest {
  photos: Record<string, ImageManifestEntry>;
  covers: Record<string, ImageManifestEntry>;
}

export function imageHash(value: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `${hash.toString(36)}-${value.length.toString(36)}`;
}

const memo = new Map<string, { data: string; url: string | null }>();

export function staticImageUrl(
  entries: Record<string, ImageManifestEntry>,
  key: string | undefined,
  data: string
): string | null {
  if (!key) return null;
  const entry = entries[key];
  if (!entry) return null;
  const cached = memo.get(key);
  if (cached && cached.data === data) return cached.url;
  const url = entry.h === imageHash(data) ? entry.u : null;
  memo.set(key, { data, url });
  return url;
}
