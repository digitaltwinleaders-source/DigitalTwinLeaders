import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/services/seo.service';
import { MemberPhoto } from '../../../shared/components/member-photo/member-photo';
import { PillBadge } from '../../../shared/components/pill-badge/pill-badge';
import { CouncilService } from '../../../core/services/council.service';
import { ImageService } from '../../../core/services/image.service';
import { CouncilMember } from '../../../core/models/council-member.model';
import { CouncilCardComponent } from '../council/card/card';
import { MEMBER_QUOTES, MEMBERSHIP_FAQS, MembershipFaq } from '../../../core/data/membership.data';


@Component({
  selector: 'app-membership',
  templateUrl: './membership.html',
  styleUrls: ['./membership.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [PillBadge, RouterLink, CouncilCardComponent, MemberPhoto],
})
export class Membership implements OnInit {
  private seo = inject(SeoService);
  private councilService = inject(CouncilService);
  readonly imageService = inject(ImageService);

  featuredMembers = signal<CouncilMember[]>([]);
  councilLoading = signal(true);

  readonly memberBenefits = [
    { icon: 'person-badge', title: 'Your listing.', description: 'A member page on the DTL website from day one, with a link you can put in a CV, a proposal or an email signature.' },
    { icon: 'file-earmark-text', title: 'An editor.', description: 'Send an article, or answer interview questions by email. A DTL editor shapes it with you, publishes it under your name, and shares it on DTL\'s channels.' },
    { icon: 'mic', title: 'A stage.', description: 'Put yourself forward to speak at DTL events and webinars about projects you\'ve delivered.' },
    { icon: 'journal-richtext', title: 'The Planner.', description: 'The Digital Twin Project Planner: a six-week track, about an hour a week, with six outputs that become a planning package for your project, real or imagined. Completing it earns DTPP Practitioner Status. Any new tracks are included at no extra cost while you are a member.', link: '/project-planner', linkLabel: 'See the Planner', interview: true },
    { icon: 'linkedin', title: 'Announcements.', description: 'DTL announces your milestones on its LinkedIn page: joining, DTPP Practitioner Status, a published article or interview, speaking at a DTL event, and each new seniority level.' },
  ];

  readonly memberQuotes = MEMBER_QUOTES;

  readonly seniorityLevels = [
    { name: 'Member', year: 'Year 1' },
    { name: 'Senior Member', year: 'Year 2' },
    { name: 'Lead Practitioner', year: 'Year 3' },
    { name: 'Fellow', year: 'Year 4+' },
  ];

  readonly frequentlyAskedQuestions: MembershipFaq[] = MEMBERSHIP_FAQS;

  ngOnInit() {
    this.councilService.getMembers().subscribe({
      next: (members) => {
        const featured = members.filter(member => member.featured === true);
        this.featuredMembers.set((featured.length > 0 ? featured : members.slice(0, 8)));
        this.councilLoading.set(false);
      },
      error: () => this.councilLoading.set(false),
    });
    this.seo.update({
      title: 'Join the Digital Twin Community',
      description: 'Join the Digital Twin Leaders Council: $299 a year. 14-day refund, no questions asked. Get listed, publish your work and use the Planner.',
      url: '/membership',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'FAQPage',
            mainEntity: this.frequentlyAskedQuestions.map(faq => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answerLink
                  ? `${faq.answer}${faq.answerLink.label}${faq.answerLink.suffix}`
                  : faq.answer,
              },
            })),
          },
          {
            '@type': 'Product',
            name: 'DTL Council Membership',
            brand: { '@type': 'Brand', name: 'Digital Twin Leaders' },
            category: 'Professional membership',
            description: 'Annual membership of Digital Twin Leaders, a vendor-neutral global community for digital twin practitioners. Includes a public member listing, editorial support to publish articles and written interviews, the option to apply to speak, and the six-week Digital Twin Project Planner.',
            offers: [
              {
                '@type': 'Offer',
                name: 'Council Membership (founding rate)',
                price: '299',
                priceCurrency: 'USD',
                url: 'https://www.digitaltwinleaders.com/membership/',
                availability: 'https://schema.org/InStock',
              },
              {
                '@type': 'Offer',
                name: 'Team Membership, three named people (founding rate)',
                price: '699',
                priceCurrency: 'USD',
                url: 'https://www.digitaltwinleaders.com/membership/',
                availability: 'https://schema.org/InStock',
              },
            ],
          },
        ],
      },
    });
  }
}
