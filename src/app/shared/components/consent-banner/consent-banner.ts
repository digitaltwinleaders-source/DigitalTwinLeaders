import { Component, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics.service';

@Component({
  selector: 'app-consent-banner',
  imports: [RouterLink],
  template: `
    @if (analytics.bannerOpen()) {
      <div class="consent bg-white text-dark shadow-lg rounded-3 border p-3" role="region" aria-label="Cookie consent">
        <p class="fs-7 mb-3">
          We use Google Analytics cookies to see how visitors use this site, only if you accept.
          <a routerLink="/privacy">Privacy Policy</a>
        </p>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-sm btn-outline-primary flex-fill" (click)="analytics.decline()">Decline</button>
          <button type="button" class="btn btn-sm btn-primary flex-fill" (click)="analytics.accept()">Accept</button>
        </div>
      </div>
    }
  `,
  styles: `
    .consent {
      position: fixed;
      left: 1rem;
      right: 1rem;
      bottom: 1rem;
      max-width: 24rem;
      z-index: 1080;
    }
  `
})
export class ConsentBanner {
  protected analytics = inject(AnalyticsService);

  constructor() {
    afterNextRender(() => this.analytics.init());
  }
}
