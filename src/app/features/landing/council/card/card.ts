import { Component, inject, signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ImageService } from '../../../../core/services/image.service';
import { CouncilMember } from '../../../../core/models/council-member.model';
import { nameInitial } from '../../../../core/utils/utils';
import { ToastService } from '../../../../core/services/toast';


@Component({
  selector: 'app-council-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './card.html',
  styleUrls: ['./card.scss']
})
export class CouncilCardComponent {
  imageService = inject(ImageService);
  private toast = inject(ToastService);

  member = input.required<CouncilMember>();
  hoveredId = signal<string | null>(null);

  nameInitial(member: CouncilMember): string {
    return nameInitial(member.name);
  }

  profileSlug(): string {
    return this.member().slug || this.member().id || '';
  }

  async copyProfileLink(): Promise<void> {
    const slug = this.profileSlug();
    if (!slug) return;

    try {
      await navigator.clipboard.writeText(`https://www.digitaltwinleaders.com/council/${slug}/`);
      this.toast.show({ content: 'Profile link copied.', state: 'info' });
    } catch (error) {
      console.error('Failed to copy council profile link:', error);
      this.toast.show({ content: 'Could not copy the profile link.', state: 'danger' });
    }
  }
}