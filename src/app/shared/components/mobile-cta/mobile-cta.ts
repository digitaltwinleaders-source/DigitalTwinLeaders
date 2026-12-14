import { Component, HostListener, afterNextRender, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

// A thumb-reach join button for small screens. It appears after the hero has
// scrolled out of view so it never competes with the hero's own button.
@Component({
  selector: 'app-mobile-cta',
  imports: [RouterLink],
  template: `
    @if (visible()) {
      <div class="mobile-cta d-md-none bg-white border-top shadow-lg px-3 py-2">
        <a class="btn btn-secondary text-monochrome-100 w-100" routerLink="/membership" fragment="membership-plans">Join as a founding member, $299/year</a>
      </div>
    }
  `,
  styles: `
    .mobile-cta {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1040;
    }
  `
})
export class MobileCta {
  visible = signal(false);

  constructor() {
    afterNextRender(() => this.update());
  }

  @HostListener('window:scroll')
  update(): void {
    this.visible.set(window.scrollY > window.innerHeight * 0.8);
  }
}
