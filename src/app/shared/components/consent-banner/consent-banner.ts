import { Component, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics.service';

@Component({
  selector: 'app-consent-banner',
  imports: [RouterLink],
  template: `
    @if (analytics.bannerOpen()) {
      <div class="consent bg-white text-dark shadow-lg border-top" role="region" aria-label="Cookie consent">
        <div class="container d-flex flex-column flex-sm-row align-items-sm-center gap-2 gap-sm-4 py-2">
          <p class="fs-7 mb-0 me-sm-auto">
            We use Google Analytics cookies, only if you accept.
            <a routerLink="/privacy">Privacy Policy</a>
          </p>
          <div class="d-flex gap-2 flex-shrink-0">
            <button type="button" class="btn btn-sm btn-outline-primary flex-fill px-3" (click)="analytics.decline()">Decline</button>
            <button type="button" class="btn btn-sm btn-primary flex-fill px-3" (click)="analytics.accept()">Accept</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .consent {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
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
