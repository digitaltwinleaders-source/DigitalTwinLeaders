import { Component, inject } from '@angular/core';
import { AnalyticsService } from '../../core/services/analytics.service';
import { RouterLink } from '@angular/router';
import { SocialMediaLinks } from '../../shared/components/social-media/social-media';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, SocialMediaLinks],
  templateUrl: './footer.html'
})
export class Footer {
  protected analytics = inject(AnalyticsService);
}
