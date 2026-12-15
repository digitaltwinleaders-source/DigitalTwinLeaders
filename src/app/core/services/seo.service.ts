import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoData {
  title: string;
  /** Use as the whole <title>, without the " | Digital Twin Leaders" suffix. */
  fullTitle?: string;
  description: string;
  image?: string;
  url?: string;
  type?: string;
  keywords?: string;
  jsonLd?: Record<string, unknown>;
}

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private meta = inject(Meta);
  private title = inject(Title);
  private doc = inject(DOCUMENT);

  private readonly siteName = 'Digital Twin Leaders';
  private readonly baseUrl = 'https://www.digitaltwinleaders.com';

  update(data: SeoData) {
    const fullTitle = data.fullTitle
      ? data.fullTitle
      : data.title
        ? `${data.title} | ${this.siteName}`
        : this.siteName;
    this.title.setTitle(fullTitle);

    this.meta.updateTag({ name: 'description', content: data.description });

    if (data.keywords) {
      this.meta.updateTag({ name: 'keywords', content: data.keywords });
    }

    // Open Graph
    this.meta.updateTag({ property: 'og:site_name', content: this.siteName });
    this.meta.updateTag({ property: 'og:locale', content: 'en_US' });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: data.description });
    this.meta.updateTag({ property: 'og:type', content: data.type || 'website' });
    if (data.image) {
      this.meta.updateTag({ property: 'og:image', content: data.image });
    }
    if (data.url) {
      const canonicalUrl = this.getCanonicalUrl(data.url);
      this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
      this.updateCanonical(canonicalUrl);
    }

    // Twitter
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: data.description });
    if (data.image) {
      this.meta.updateTag({ name: 'twitter:image', content: data.image });
    }

    // JSON-LD structured data
    if (data.jsonLd) {
      this.updateJsonLd(data.jsonLd);
    }
  }

  private getCanonicalUrl(input: string): string {
    // Callers may pass a path ('/blog') or an absolute URL. Reduce either to a
    // path so the base URL is never prepended twice.
    let path = input.trim();
    if (/^https?:\/\//i.test(path)) {
      try {
        path = new URL(path).pathname;
      } catch {
        path = path.replace(/^https?:\/\/[^/]+/i, '');
      }
    }
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    if (normalizedPath === '/') return `${this.baseUrl}/`;
    return `${this.baseUrl}${normalizedPath.replace(/\/+$/, '')}/`;
  }

  private updateCanonical(url: string) {
    let link: HTMLLinkElement | null = this.doc.querySelector('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private updateJsonLd(data: Record<string, unknown>) {
    let script: HTMLScriptElement | null = this.doc.querySelector('script[type="application/ld+json"]#seo-jsonld');
    if (!script) {
      script = this.doc.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('id', 'seo-jsonld');
      this.doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }
}
