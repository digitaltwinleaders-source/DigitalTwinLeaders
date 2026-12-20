import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PartnerService } from '../../../core/services/partner.service';
import { SeoService } from '../../../core/services/seo.service';
import { Partner } from '../../../core/models/partner.model';
import { nameInitial } from '../../../core/utils/utils';

@Component({
  selector: 'app-partners',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './partners.html',
  styleUrls: ['./partners.scss']
})
export class PartnersComponent implements OnInit {
  private seo = inject(SeoService);
  private partnerService = inject(PartnerService);

  partners = signal<Partner[]>([]);
  loading = signal(true);
  skeletons = [1, 2, 3];

  ngOnInit() {
    this.seo.update({
      title: 'Partners',
      description: 'Organizations working with Digital Twin Leaders to advance knowledge, collaboration and professional development in digital twins.',
      url: '/partners',
      keywords: 'digital twin partners, digital twin communities, digital twin institutions, Digital Twin Leaders partners',
    });

    this.partnerService.getPublishedPartners().subscribe({
      next: (data) => { this.partners.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  initial(partner: Partner): string {
    return nameInitial(partner.name);
  }
}
