import { Injectable, signal } from '@angular/core';

const MEASUREMENT_ID = 'G-JF0PTVQ42T';
const STORAGE_KEY = 'dtl-analytics-consent';
const HOSTS = ['www.digitaltwinleaders.com', 'digitaltwinleaders.com'];
const CAMPAIGN_PARAMS: Record<string, string> = {
  utm_source: 'campaign_source',
  utm_medium: 'campaign_medium',
  utm_campaign: 'campaign_name',
  utm_content: 'campaign_content',
  utm_term: 'campaign_term'
};

/** Google Analytics 4. Nothing is loaded from Google until the visitor accepts. */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  readonly bannerOpen = signal(false);
  private loaded = false;
  private campaign: Record<string, string> = {};

  /** Call in the browser only, after the first render. */
  init(): void {
    if (location.pathname.startsWith('/admin')) return;

    // Keep the landing page's UTM values in case the visitor accepts after moving on.
    const query = new URLSearchParams(location.search);
    for (const [utm, field] of Object.entries(CAMPAIGN_PARAMS)) {
      const value = query.get(utm);
      if (value) this.campaign[field] = value;
    }

    const choice = this.read();
    if (choice === 'granted') this.load();
    else if (choice !== 'denied') this.bannerOpen.set(true);
  }

  accept(): void {
    this.save('granted');
    this.bannerOpen.set(false);
    (window as any)[`ga-disable-${MEASUREMENT_ID}`] = false;
    this.load();
  }

  decline(): void {
    this.save('denied');
    this.bannerOpen.set(false);
    (window as any)[`ga-disable-${MEASUREMENT_ID}`] = true;
    this.removeCookies();
  }

  openSettings(): void {
    this.bannerOpen.set(true);
  }

  private load(): void {
    if (this.loaded || !HOSTS.includes(location.hostname)) return;
    this.loaded = true;

    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      w.dataLayer.push(arguments);
    };
    w.gtag('js', new Date());
    // Page views on in-app navigation are counted by GA4's enhanced measurement.
    w.gtag('config', MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...this.campaign
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  private removeCookies(): void {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!name.startsWith('_ga')) continue;
      for (const domain of ['', '; domain=.digitaltwinleaders.com']) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    }
  }

  private read(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private save(value: 'granted' | 'denied'): void {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage is blocked: the choice lasts for this visit only.
    }
  }
}
