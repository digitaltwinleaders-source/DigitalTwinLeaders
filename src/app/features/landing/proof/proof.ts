import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MEMBER_QUOTES } from '../../../core/data/membership.data';
import { CouncilService } from '../../../core/services/council.service';
import { ImageService } from '../../../core/services/image.service';
import { CouncilMember } from '../../../core/models/council-member.model';
import { nameInitial } from '../../../core/utils/utils';

// Members whose quote is shown on the home page. Photos come from the same
// council records that power the directory, matched by name.
const FEATURED_QUOTE_NAMES = ['Theodoros Kakardakos', 'Islam Khalil'];

@Component({
  selector: 'app-proof',
  imports: [RouterLink],
  templateUrl: './proof.html'
})
export class Proof {
  private councilService = inject(CouncilService);
  private imageService = inject(ImageService);

  quotes = MEMBER_QUOTES.filter(quote => FEATURED_QUOTE_NAMES.includes(quote.name));
  private members = signal<CouncilMember[]>([]);

  constructor() {
    this.councilService.getMembers().subscribe({
      next: members => this.members.set(members),
      error: () => this.members.set([])
    });
  }

  photoFor(name: string): string | null {
    const wanted = name.trim().toLowerCase();
    const member = this.members().find(m => m.name?.trim().toLowerCase() === wanted);
    return member ? this.imageService.getDisplayUrl(member) || null : null;
  }

  initial(name: string): string {
    return nameInitial(name);
  }
}
