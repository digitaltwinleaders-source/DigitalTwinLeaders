import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { CouncilMember } from '../../../../core/models/council-member.model';

const IMAGE_SIZE = 1200;
const COLORS = {
  navy: '#000063',
  deep: '#00003d',
  blue: '#0075f0',
  blue2: '#66acf6',
  blue3: '#99c8f9',
  blue4: '#cce3fc',
  white: '#ffffff'
};
const HEADING_FONT = '"TexGyreAdventor", "Century Gothic", Futura, Poppins, sans-serif';
const BODY_FONT = 'Poppins, system-ui, sans-serif';

@Injectable({ providedIn: 'root' })
export class CouncilProfileImageService {
  private document = inject(DOCUMENT);

  async download(member: CouncilMember, photoUrl: string, profileUrl: string): Promise<void> {
    const blob = await this.createBlob(member, photoUrl, profileUrl);
    const objectUrl = URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = objectUrl;
    link.download = `dtl-council-${member.slug || member.id || 'member'}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  private async createBlob(
    member: CouncilMember,
    photoUrl: string,
    profileUrl: string
  ): Promise<Blob> {
    const canvas = this.document.createElement('canvas');
    canvas.width = IMAGE_SIZE;
    canvas.height = IMAGE_SIZE;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable.');

    const logoUrl = new URL('assets/logo-white-mono.png', this.document.baseURI).href;
    const [photo, logo] = await Promise.all([
      this.loadImage(photoUrl),
      this.loadImage(logoUrl),
      this.loadFonts()
    ]);
    this.drawCard(context, member, profileUrl, photo, logo);

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('The profile image could not be generated.');
    return blob;
  }

  private async loadFonts(): Promise<void> {
    if (!this.document.fonts) return;
    try {
      await Promise.all([
        this.document.fonts.load(`700 64px ${HEADING_FONT}`),
        this.document.fonts.load(`400 32px ${BODY_FONT}`),
        this.document.fonts.load(`700 32px ${BODY_FONT}`),
        this.document.fonts.load(`600 24px ${BODY_FONT}`)
      ]);
    } catch (error) {
      console.warn('Could not load council share image fonts; using browser fallbacks:', error);
    }
  }

  private drawCard(
    context: CanvasRenderingContext2D,
    member: CouncilMember,
    profileUrl: string,
    photo: HTMLImageElement | null,
    logo: HTMLImageElement | null
  ): void {
    const center = IMAGE_SIZE / 2;
    this.drawBackground(context);
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';

    if (logo) {
      const height = 96;
      const width = logo.width / logo.height * height;
      context.drawImage(logo, center - width / 2, 64, width, height);
    }

    context.fillStyle = COLORS.blue2;
    context.font = `600 24px ${BODY_FONT}`;
    context.letterSpacing = '6px';
    context.fillText('DTL COUNCIL MEMBER', center, 212);
    context.letterSpacing = '0px';

    const hasBadges = Boolean(member.practitioner) || (member.dtph ?? 0) > 0;
    const shift = hasBadges ? 0 : 50;
    const photoY = 420 + shift;
    const photoRadius = 150;
    context.save();
    context.beginPath();
    context.arc(center, photoY, photoRadius + 14, 0, Math.PI * 2);
    context.fillStyle = COLORS.white;
    context.fill();
    context.beginPath();
    context.arc(center, photoY, photoRadius + 14, 0, Math.PI * 2);
    context.lineWidth = 6;
    context.strokeStyle = COLORS.blue;
    context.stroke();
    context.beginPath();
    context.arc(center, photoY, photoRadius, 0, Math.PI * 2);
    context.clip();
    if (photo) {
      const scale = Math.max(2 * photoRadius / photo.width, 2 * photoRadius / photo.height);
      const width = photo.width * scale;
      const height = photo.height * scale;
      context.drawImage(photo, center - width / 2, photoY - height / 2, width, height);
    } else {
      context.fillStyle = '#f1f1f5';
      context.fillRect(center - photoRadius, photoY - photoRadius, photoRadius * 2, photoRadius * 2);
      context.fillStyle = COLORS.blue;
      context.font = `700 96px ${BODY_FONT}`;
      context.textBaseline = 'middle';
      context.fillText(this.nameInitial(member.name), center, photoY + 4);
      context.textBaseline = 'alphabetic';
    }
    context.restore();

    let textY = 676 + shift;
    context.fillStyle = COLORS.white;
    this.fitText(context, member.name, '700', 72, HEADING_FONT, 1000);
    context.fillText(member.name, center, textY);
    if (member.role) {
      textY += 58;
      context.fillStyle = COLORS.blue2;
      this.fitText(context, member.role, '400', 36, BODY_FONT, 1000);
      context.fillText(member.role, center, textY);
    }

    const location = [member.organization, member.countryName || member.country]
      .filter(Boolean)
      .join('  ·  ');
    if (location) {
      textY += 50;
      context.fillStyle = COLORS.blue4;
      this.fitText(context, location, '400', 28, BODY_FONT, 1000);
      context.fillText(location, center, textY);
    }

    const badges: { text: string; solid: boolean }[] = [];
    if (member.practitioner) {
      badges.push({ text: '✓  DTPP Practitioner', solid: true });
    }
    if ((member.dtph ?? 0) > 0) {
      badges.push({ text: `${member.dtph} Digital Twin Practice Hours`, solid: false });
    }

    if (badges.length) {
      textY += 52;
      const paddingX = 28;
      const badgeHeight = 58;
      const gap = 20;
      context.font = `600 26px ${BODY_FONT}`;
      const widths = badges.map(badge => context.measureText(badge.text).width + paddingX * 2);
      const totalWidth = widths.reduce((total, width) => total + width, 0) + gap * (badges.length - 1);
      const stacked = totalWidth > 1040;
      let x = center - (stacked ? 0 : totalWidth / 2);

      badges.forEach((badge, index) => {
        const width = widths[index];
        const left = stacked ? center - width / 2 : x;
        this.drawRoundRect(context, left, textY, width, badgeHeight, badgeHeight / 2);
        if (badge.solid) {
          context.fillStyle = COLORS.blue;
          context.fill();
        } else {
          context.lineWidth = 2;
          context.strokeStyle = COLORS.blue3;
          context.stroke();
        }
        context.fillStyle = COLORS.white;
        context.textBaseline = 'middle';
        context.fillText(badge.text, left + width / 2, textY + badgeHeight / 2 + 1);
        context.textBaseline = 'alphabetic';
        if (stacked) textY += badgeHeight + 16;
        else x += width + gap;
      });
    }

    context.fillStyle = 'rgba(255,255,255,0.08)';
    context.fillRect(0, IMAGE_SIZE - 110, IMAGE_SIZE, 110);
    context.fillStyle = COLORS.white;
    context.font = `400 28px ${BODY_FONT}`;
    context.fillText(profileUrl.replace(/^https?:\/\/(www\.)?/, ''), center, IMAGE_SIZE - 46);
  }

  private drawBackground(context: CanvasRenderingContext2D): void {
    const gradient = context.createLinearGradient(0, 0, IMAGE_SIZE, IMAGE_SIZE);
    gradient.addColorStop(0, COLORS.navy);
    gradient.addColorStop(1, COLORS.deep);
    context.fillStyle = gradient;
    context.fillRect(0, 0, IMAGE_SIZE, IMAGE_SIZE);

    context.strokeStyle = 'rgba(153, 200, 249, 0.07)';
    context.lineWidth = 1;
    for (let position = 60; position < IMAGE_SIZE; position += 60) {
      context.beginPath();
      context.moveTo(position, 0);
      context.lineTo(position, IMAGE_SIZE);
      context.stroke();
      context.beginPath();
      context.moveTo(0, position);
      context.lineTo(IMAGE_SIZE, position);
      context.stroke();
    }

    context.fillStyle = 'rgba(102, 172, 246, 0.18)';
    for (let x = 60; x < IMAGE_SIZE; x += 120) {
      for (let y = 60; y < 300; y += 120) {
        context.beginPath();
        context.arc(x, y, 3, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.arc(IMAGE_SIZE - x, IMAGE_SIZE - y, 3, 0, Math.PI * 2);
        context.fill();
      }
    }

    const glow = context.createRadialGradient(IMAGE_SIZE / 2, 440, 40, IMAGE_SIZE / 2, 440, 440);
    glow.addColorStop(0, 'rgba(0, 117, 240, 0.35)');
    glow.addColorStop(1, 'rgba(0, 117, 240, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, IMAGE_SIZE, IMAGE_SIZE);
    context.fillStyle = COLORS.blue;
    context.fillRect(0, 0, IMAGE_SIZE, 12);
  }

  private fitText(
    context: CanvasRenderingContext2D,
    text: string,
    weight: string,
    size: number,
    family: string,
    maxWidth: number
  ): void {
    let fontSize = size;
    do {
      context.font = `${weight} ${fontSize}px ${family}`;
      fontSize -= 2;
    } while (context.measureText(text).width > maxWidth && fontSize > 20);
  }

  private drawRoundRect(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  private loadImage(source: string): Promise<HTMLImageElement | null> {
    return new Promise(resolve => {
      if (!source) return resolve(null);
      const image = this.document.createElement('img');
      if (/^https?:/.test(source)) image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = source;
    });
  }

  private nameInitial(name: string): string {
    return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  }
}
