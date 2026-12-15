import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Blog } from '../../../../core/models/blog.model';
import { CouncilMember } from '../../../../core/models/council-member.model';
import { ImageService } from '../../../../core/services/image.service';
import { SeoService } from '../../../../core/services/seo.service';
import { ToastService } from '../../../../core/services/toast';
import type { CouncilProfileData } from '../../../../app.routes';
import { CouncilProfileImageService } from './council-profile-image.service';
import { JoinCta } from '../../../../shared/components/join-cta/join-cta';

@Component({
  selector: 'app-council-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, JoinCta],
  templateUrl: './council-profile.html',
  styleUrls: ['./council-profile.scss']
})
export class CouncilProfileComponent {
  private route = inject(ActivatedRoute);
  private seo = inject(SeoService);
  private toast = inject(ToastService);
  private imageService = inject(ImageService);
  private profileImage = inject(CouncilProfileImageService);
  private platformId = inject(PLATFORM_ID);

  member = signal<CouncilMember | null>(null);
  contributions = signal<Blog[]>([]);
  photoUrl = computed(() => {
    const member = this.member();
    return member ? this.imageService.getDisplayUrl(member) : '';
  });
  profileUrl = computed(() => {
    const member = this.member();
    const slug = member?.slug || member?.id;
    return slug ? `https://www.digitaltwinleaders.com/council/${slug}/` : '';
  });
  profileCardUrl = computed(() => {
    const member = this.member();
    const slug = member?.slug || member?.id;
    return slug
      ? `https://www.digitaltwinleaders.com/assets/council-profile-cards/${encodeURIComponent(slug)}.png`
      : '';
  });
  linkedInShareUrl = computed(() =>
    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(this.profileUrl())}`
  );

  constructor() {
    this.route.data.pipe(takeUntilDestroyed()).subscribe(({ profile }) => {
      const data = profile as CouncilProfileData | null;
      this.member.set(data?.member || null);
      this.contributions.set(data?.contributions || []);
      if (data) this.updateSeo(data.member);
    });
  }

  nameInitial(name: string): string {
    return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  }

  formatDate(timestamp: Blog['createdAt']): string {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  async copyLink(): Promise<void> {
    const url = this.profileUrl();
    if (!url || !isPlatformBrowser(this.platformId)) return;

    try {
      await navigator.clipboard.writeText(url);
      this.toast.show({ content: 'Profile link copied.', state: 'info' });
    } catch (error) {
      console.error('Failed to copy council profile link:', error);
      this.toast.show({ content: 'Could not copy the profile link.', state: 'danger' });
    }
  }

  async downloadImage(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const member = this.member();
    if (!member) return;

    try {
      await this.profileImage.download(member, this.photoUrl(), this.profileUrl());
    } catch (error) {
      console.error('Failed to download council profile image:', error);
      this.toast.show({ content: 'Could not create the profile image.', state: 'danger' });
    }
  }

  async prepareLinkedInShare(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const member = this.member();
    if (!member) return;

    try {
      await this.profileImage.download(member, this.photoUrl(), this.profileUrl());
      this.toast.show({ content: 'Card image downloaded. Attach the PNG to your LinkedIn post.' });
    } catch (error) {
      console.error('Failed to prepare council card for LinkedIn:', error);
      this.toast.show({ content: 'Could not prepare the card image for LinkedIn.', state: 'danger' });
    }
  }

  private absoluteUrl(url: string): string {
    return url.startsWith('/') ? `https://www.digitaltwinleaders.com${url}` : url;
  }

  private updateSeo(member: CouncilMember): void {
    const description = member.bio?.trim()
      || `${member.name} is a member of the Digital Twin Leaders Council.`;
    const url = this.profileUrl();
    this.seo.update({
      title: `${member.name}, DTL Council Member`,
      description,
      image: this.profileCardUrl() || this.absoluteUrl(this.photoUrl()) || undefined,
      url,
      type: 'profile',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: member.name,
        jobTitle: member.role || undefined,
        description,
        image: this.absoluteUrl(this.photoUrl()) || undefined,
        url,
        sameAs: member.linkedInUrl ? [member.linkedInUrl] : undefined,
        worksFor: member.organization
          ? { '@type': 'Organization', name: member.organization }
          : undefined,
        address: member.countryName
          ? { '@type': 'PostalAddress', addressCountry: member.countryName }
          : undefined
      }
    });
  }
}
