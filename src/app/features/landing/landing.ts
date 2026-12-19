import { Component, inject, OnInit } from '@angular/core';
import { Hero } from './hero/hero';
import { Proof } from './proof/proof';
import { HomeFaq } from './home-faq/home-faq';
import { Programs } from './programs/programs';
import { Join } from "./join/join";
import { Community } from './community/community';
import { Advantages } from './advantages/advantages';
import { Institute } from './institute/institute';
import { CouncilComponent } from './council/council';
import { MobileCta } from '../../shared/components/mobile-cta/mobile-cta';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.html',
  imports: [Hero, Proof, Programs, Institute, CouncilComponent, Community, Advantages, HomeFaq, Join, MobileCta]
})
export class Landing implements OnInit {
  private seo = inject(SeoService);

  ngOnInit() {
    this.seo.update({
      title: '',
      fullTitle: 'Digital Twin Leaders: Vendor-Neutral Practitioner Community',
      description: 'A vendor-neutral community for digital twin practitioners. Publish your project experience, get listed publicly and plan a digital twin project in six weeks.',
      url: '/',
      keywords: 'digital twin, digital twins, digital twin community, digital twin professionals, digital twin council, digital twin project planning, digital twin articles, digital twin events, smart cities, smart city, BIM, GIS, IoT, digital twin standards, ISO/IEC 30173',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Digital Twin Leaders',
        url: 'https://www.digitaltwinleaders.com',
        logo: 'https://www.digitaltwinleaders.com/assets/logo.png',
        description: 'A global professional community where digital twin professionals make their mark by sharing what they have learned, connecting with peers, and growing their standing in the field.',
        sameAs: [
          'https://www.linkedin.com/company/digitaltwinleaders',
          'https://x.com/DigitalTwinLead',
          'https://www.youtube.com/@digitaltwinleaders',
          'https://www.instagram.com/digitaltwinleaders',
        ],
      },
    });
  }
}
