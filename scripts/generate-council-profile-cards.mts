import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputDirectory = resolve(scriptDirectory, '../dist/digital-twin-leaders/browser/assets/council-profile-cards');
const publicBaseUrl = 'https://www.digitaltwinleaders.com';
const imageSize = 1200;

export interface CouncilProfileCardMember {
  id: string;
  slug?: unknown;
  name?: unknown;
  role?: unknown;
  organization?: unknown;
  country?: unknown;
  countryName?: unknown;
  practitioner?: unknown;
  dtph?: unknown;
  photoBase64?: unknown;
  imageUrl?: unknown;
}

export function getCouncilProfileSlug(member: Pick<CouncilProfileCardMember, 'id' | 'slug'>): string {
  return typeof member.slug === 'string' && member.slug.length > 0
    ? member.slug
    : member.id;
}

export async function generateCouncilProfileCards(
  members: CouncilProfileCardMember[]
): Promise<void> {
  await mkdir(outputDirectory, { recursive: true });

  const logoPath = resolve(scriptDirectory, '../src/assets/logo-white-mono.png');
  const logoBuffer = await readFile(logoPath);
  const [logoMetadata, headingFont, bodyFont] = await Promise.all([
    sharp(logoBuffer).metadata(),
    readFile(resolve(scriptDirectory, '../src/assets/fonts/TexGyreAdventor-Bold.woff2')),
    readFile(resolve(scriptDirectory, '../src/assets/fonts/Poppins-Regular.woff2'))
  ]);
  if (!logoMetadata.width || !logoMetadata.height) {
    throw new Error('Could not read the council profile card logo dimensions.');
  }

  const seenSlugs = new Set<string>();
  for (const member of members) {
    const slug = getCouncilProfileSlug(member);
    if (!slug || slug === '.' || slug === '..' || slug.includes('/') || slug.includes('\\')) {
      throw new Error(`Invalid council profile slug for member ${member.id}.`);
    }
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate council profile slug "${slug}".`);
    }
    seenSlugs.add(slug);

    const photoDataUrl = await getPhotoDataUrl(member);
    const svg = createCardSvg(member, slug, logoBuffer, logoMetadata.width, logoMetadata.height, headingFont, bodyFont, photoDataUrl);
    const fileName = `${encodeURIComponent(slug)}.png`;
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(resolve(outputDirectory, fileName));
  }

  console.log(`Generated ${members.length} council profile card images`);
}

async function getPhotoDataUrl(member: CouncilProfileCardMember): Promise<string | null> {
  const source = stringValue(member.imageUrl) || stringValue(member.photoBase64);
  if (!source) return null;

  try {
    let imageBuffer: Buffer;
    const dataUrlMatch = source.match(/^data:image\/[\w.+-]+;base64,(.+)$/s);
    if (dataUrlMatch) {
      imageBuffer = Buffer.from(dataUrlMatch[1], 'base64');
    } else if (/^https?:\/\//i.test(source)) {
      const response = await fetch(source, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) {
        throw new Error(`Image request failed with status ${response.status}`);
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        throw new Error(`Expected an image response, received ${contentType || 'an unknown content type'}`);
      }
      imageBuffer = Buffer.from(await response.arrayBuffer());
    } else {
      throw new Error('Photo is not a supported data URL or HTTP(S) URL.');
    }

    const normalized = await sharp(imageBuffer)
      .rotate()
      .resize(600, 600, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toBuffer();
    return `data:image/jpeg;base64,${normalized.toString('base64')}`;
  } catch (error) {
    console.warn(`Could not load council photo for ${member.id}; using initials instead:`, error);
    return null;
  }
}

function createCardSvg(
  member: CouncilProfileCardMember,
  slug: string,
  logo: Buffer,
  logoWidth: number,
  logoHeight: number,
  headingFont: Buffer,
  bodyFont: Buffer,
  photoDataUrl: string | null
): string {
  const name = stringValue(member.name) || 'Council Member';
  const role = stringValue(member.role);
  const organization = stringValue(member.organization);
  const country = stringValue(member.countryName) || stringValue(member.country);
  const location = [organization, country].filter(Boolean).join('  ·  ');
  const profileUrl = `${publicBaseUrl}/council/${encodeURIComponent(slug)}/`;
  const hasPractitionerBadge = member.practitioner === true;
  const hours = Number(member.dtph);
  const hasHoursBadge = Number.isFinite(hours) && hours > 0;
  const hasBadges = hasPractitionerBadge || hasHoursBadge;
  const shift = hasBadges ? 0 : 50;
  const photoY = 420 + shift;
  const center = imageSize / 2;
  const logoDisplayHeight = 96;
  const logoDisplayWidth = logoWidth / logoHeight * logoDisplayHeight;
  const initials = getInitials(name);
  const footerUrl = profileUrl.replace(/^https?:\/\/(www\.)?/, '');
  const textY = 676 + shift;
  const badges: { text: string; solid: boolean }[] = [];
  if (hasPractitionerBadge) badges.push({ text: '✓  DTPP Practitioner', solid: true });
  if (hasHoursBadge) badges.push({ text: `${formatHours(hours)} Digital Twin Practice Hours`, solid: false });

  const badgeTop = textY + (role ? 58 : 0) + (location ? 50 : 0) + 52;
  const badgeSvg = createBadgeSvg(badges, center, badgeTop);
  const photoSvg = photoDataUrl
    ? `<image href="${photoDataUrl}" x="${center - 150}" y="${photoY - 150}" width="300" height="300" preserveAspectRatio="xMidYMid slice" clip-path="url(#photo-clip)"/>`
    : `<circle cx="${center}" cy="${photoY}" r="150" fill="#f1f1f5"/><text x="${center}" y="${photoY + 34}" text-anchor="middle" fill="#0075f0" font-family="Poppins, Arial, sans-serif" font-size="96" font-weight="700">${escapeXml(initials)}</text>`;

  const headerFontSize = fitFontSize(name, 72, 1000);
  const roleFontSize = fitFontSize(role, 36, 1000);
  const locationFontSize = fitFontSize(location, 28, 1000);
  const headingFontUrl = `data:font/woff2;base64,${headingFont.toString('base64')}`;
  const bodyFontUrl = `data:font/woff2;base64,${bodyFont.toString('base64')}`;
  const logoDataUrl = `data:image/png;base64,${logo.toString('base64')}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${imageSize}" height="${imageSize}" viewBox="0 0 ${imageSize} ${imageSize}">
  <defs>
    <style>
      @font-face{font-family:DTLHeading;src:url('${headingFontUrl}') format('woff2');font-weight:700}
      @font-face{font-family:Poppins;src:url('${bodyFontUrl}') format('woff2');font-weight:400}
      text{font-family:Poppins,Arial,sans-serif}
    </style>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#000063"/>
      <stop offset="1" stop-color="#00003d"/>
    </linearGradient>
    <radialGradient id="glow" cx="600" cy="440" r="440" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0075f0" stop-opacity=".35"/>
      <stop offset="1" stop-color="#0075f0" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0H0V60" fill="none" stroke="#99c8f9" stroke-opacity=".07"/>
    </pattern>
    <pattern id="dots" width="120" height="120" patternUnits="userSpaceOnUse">
      <circle cx="60" cy="60" r="3" fill="#66acf6" fill-opacity=".18"/>
    </pattern>
    <clipPath id="photo-clip"><circle cx="${center}" cy="${photoY}" r="150"/></clipPath>
  </defs>
  <rect width="1200" height="1200" fill="url(#background)"/>
  <rect width="1200" height="1200" fill="url(#grid)"/>
  <rect width="1200" height="300" fill="url(#dots)"/>
  <rect width="1200" height="1200" fill="url(#glow)"/>
  <rect width="1200" height="12" fill="#0075f0"/>
  <image href="${logoDataUrl}" x="${center - logoDisplayWidth / 2}" y="64" width="${logoDisplayWidth}" height="${logoDisplayHeight}" preserveAspectRatio="xMidYMid meet"/>
  <text x="${center}" y="212" text-anchor="middle" fill="#66acf6" font-size="24" letter-spacing="6">DTL COUNCIL MEMBER</text>
  <circle cx="${center}" cy="${photoY}" r="164" fill="#ffffff"/>
  <circle cx="${center}" cy="${photoY}" r="164" fill="none" stroke="#0075f0" stroke-width="6"/>
  ${photoSvg}
  <text x="${center}" y="${textY}" text-anchor="middle" fill="#ffffff" font-family="DTLHeading,Poppins,Arial,sans-serif" font-size="${headerFontSize}" font-weight="700">${escapeXml(name)}</text>
  ${role ? `<text x="${center}" y="${textY + 58}" text-anchor="middle" fill="#66acf6" font-size="${roleFontSize}">${escapeXml(role)}</text>` : ''}
  ${location ? `<text x="${center}" y="${textY + (role ? 108 : 58)}" text-anchor="middle" fill="#cce3fc" font-size="${locationFontSize}">${escapeXml(location)}</text>` : ''}
  ${badgeSvg}
  <rect x="0" y="1090" width="1200" height="110" fill="#ffffff" fill-opacity=".08"/>
  <text x="${center}" y="1154" text-anchor="middle" fill="#ffffff" font-size="28">${escapeXml(footerUrl)}</text>
</svg>`;
}

function createBadgeSvg(
  badges: { text: string; solid: boolean }[],
  center: number,
  top: number
): string {
  if (!badges.length) return '';

  const padding = 28;
  const gap = 20;
  const widths = badges.map(badge => Math.max(220, badge.text.length * 15 + padding * 2));
  const totalWidth = widths.reduce((total, width) => total + width, 0) + gap * (badges.length - 1);
  const stacked = totalWidth > 1040;
  let x = center - (stacked ? widths[0] / 2 : totalWidth / 2);
  let y = top;

  return badges.map((badge, index) => {
    const width = widths[index];
    const left = stacked ? center - width / 2 : x;
    const rectStyle = badge.solid
      ? 'fill="#0075f0"'
      : 'fill="none" stroke="#99c8f9" stroke-width="2"';
    const markup = `<rect x="${left}" y="${y}" width="${width}" height="58" rx="29" ${rectStyle}/><text x="${left + width / 2}" y="${y + 38}" text-anchor="middle" fill="#ffffff" font-size="26" font-weight="600">${escapeXml(badge.text)}</text>`;
    if (stacked) y += 74;
    else x += width + gap;
    return markup;
  }).join('');
}

function fitFontSize(text: string, initialSize: number, maxWidth: number): number {
  if (!text) return initialSize;
  return Math.max(20, Math.min(initialSize, Math.floor(maxWidth / (text.length * 0.62))));
}

function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0] || '').join('').toUpperCase();
}

function formatHours(hours: number): string {
  return Number.isInteger(hours) ? String(hours) : String(Number(hours.toFixed(2)));
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
