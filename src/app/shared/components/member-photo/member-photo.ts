import { Component, computed, inject, input, signal } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { CouncilService } from '../../../core/services/council.service';
import { ImageService } from '../../../core/services/image.service';
import { CouncilMember } from '../../../core/models/council-member.model';

// One shared Council request for every photo on the page.
let members$: Observable<CouncilMember[]> | null = null;

/** Round photo of a Council member, found by exact name. Renders nothing if there is no match. */
@Component({
  selector: 'app-member-photo',
  host: { style: 'display: contents' },
  template: `
    @if (url(); as photo) {
      <img [src]="photo" [alt]="name()" width="56" height="56" class="rounded-circle object-fit-cover flex-shrink-0" loading="lazy">
    }
  `
})
export class MemberPhoto {
  name = input.required<string>();

  private imageService = inject(ImageService);
  private members = signal<CouncilMember[]>([]);

  url = computed(() => {
    const wanted = this.name().trim().toLowerCase();
    const member = this.members().find(m => m.name?.trim().toLowerCase() === wanted);
    return member ? this.imageService.getDisplayUrl(member) || null : null;
  });

  constructor() {
    members$ ??= inject(CouncilService).getMembers().pipe(shareReplay(1));
    members$.subscribe({
      next: members => this.members.set(members),
      error: () => this.members.set([])
    });
  }
}
