import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/services/seo.service';
import { PillBadge } from '../../../shared/components/pill-badge/pill-badge';
import { CouncilService } from '../../../core/services/council.service';
import { ImageService } from '../../../core/services/image.service';
import { CouncilMember } from '../../../core/models/council-member.model';
import { CouncilCardComponent } from '../council/card/card';

interface MembershipFaq {
  question: string;
  answer: string;
  answerLink?: {
    label: string;
    route: string;
    suffix: string;
  };
}

@Component({
  selector: 'app-membership',
  templateUrl: './membership.html',
  styleUrls: ['./membership.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [PillBadge, RouterLink, CouncilCardComponent],
})
export class Membership implements OnInit {
  private seo = inject(SeoService);
  private councilService = inject(CouncilService);
  readonly imageService = inject(ImageService);

  featuredMembers = signal<CouncilMember[]>([]);
  councilLoading = signal(true);

  readonly memberBenefits = [
    { icon: 'person-badge', title: 'Your listing.', description: 'A member page on the DTL website from day one, with a link you can put in a CV, a proposal or an email signature.' },
    { icon: 'file-earmark-text', title: 'An editor.', description: 'Send an article or answer interview questions by email. DTL edits it with you, publishes accepted work under your name, and shares it on DTL\'s channels.' },
    { icon: 'mic', title: 'A stage.', description: 'Apply to speak at DTL events and webinars about projects you\'ve delivered.' },
    { icon: 'journal-richtext', title: 'The Planner.', description: 'The Digital Twin Project Planner: a six-week track, about an hour a week, with six outputs that become a planning package for a real project. Completing it earns Practitioner Status.' },
    { icon: 'linkedin', title: 'A welcome.', description: 'Once your profile is complete, DTL introduces you on its LinkedIn page.' },
  ];

  readonly memberQuotes = [
    {
      text: 'Digital Twin Leaders made it easier for me to share my knowledge and learn from peers around the world. Contributing to the community helped me build my reputation and stand out in a competitive field.',
      name: 'Mohamed Omar',
      role: 'GIS Consultant, UAE',
    },
    {
      text: 'A structured, practical path from a digital twin idea to a project that can be funded and delivered. Even with years of BIM/GIS experience, I found it a very valuable planning framework.',
      name: 'Theodoros Kakardakos',
      role: 'COO, Greece',
    },
    {
      text: 'A great opportunity to move forward with digital twins, with tools ready to use.',
      name: 'Abdulrahman Ali Showaiter',
      role: 'Director of Cadastral Survey Directorate, Bahrain',
    },
    // Islam's words come from his own public LinkedIn post rather than a quote
    // given to DTL. Confirm with him before merging, or delete this entry.
    {
      text: 'I would encourage anyone interested in connecting technology with real operational outcomes to join Digital Twin Leaders. Digital twins are about more than creating a 3D model: they bring together people, processes, trusted data and connected systems.',
      name: 'Islam Khalil',
      role: 'DTPP Practitioner, Egypt',
    },
  ];

  readonly seniorityLevels = [
    { name: 'Member', year: 'Year 1' },
    { name: 'Senior Member', year: 'Year 2' },
    { name: 'Lead Practitioner', year: 'Year 3' },
    { name: 'Fellow', year: 'Year 4+' },
  ];

  readonly frequentlyAskedQuestions: MembershipFaq[] = [
    { question: 'Is this an accredited qualification?', answer: 'No. Practitioner Status is DTL\'s own recognition for completing the Planner. It is not accredited by any engineering, BIM or standards body, and we do not present it as one. What you walk away with is the planning package you built, a certificate, a badge on your listing, and a LinkedIn post about your work.' },
    { question: 'Are the seniority levels earned, or just paid for?', answer: 'They follow membership years: Member in year one through Fellow from year four. They are a record of continued practice with DTL, not an assessment of your work, and we say so plainly rather than dressing them up. What shows your work is what you publish here and the Planner outputs you produce.' },
    { question: 'How is DTL different from the Digital Twin Consortium?', answer: 'The Consortium is an organisational membership: companies join, pricing follows company revenue, and the work happens in working groups. DTL is for individual practitioners. You join yourself, you publish under your own name, and you are listed as a person rather than a logo. Plenty of practitioners belong to both.' },
    { question: 'How new is DTL?', answer: 'DTL launched in 2026 as an independent, vendor-neutral community, with members across the Middle East, Africa, Europe, the Americas and Asia-Pacific. Joining at this stage means the founding rate and far more room to be seen; it also means a community that is still growing. The 14-day refund exists so you can judge it from the inside first.' },
    { question: 'Does paying guarantee my article gets published?', answer: 'No. Every submission goes through editorial review and we edit it with you before anything is published. Membership gives you the route in and an editor; the review is what decides.' },
    { question: 'What do I keep if I do not renew?', answer: 'The six Planner outputs and your certificate are yours to keep and use on your projects. The listing and badge are for current members: we can keep your page visible labelled as a former member, or remove it if you ask.' },
    { question: 'Can I publish or speak before finishing the Planner?', answer: 'Yes. Every member can submit articles, request an interview and apply to speak from day one. The Planner is included and earns Practitioner Status when you finish it.' },
    { question: 'Is DTL vendor-neutral?', answer: 'Yes. We keep the same distance from every platform and are tied to none. The method works with any product.' },
    { question: 'How long does the Planner take?', answer: 'Six chapters, about an hour a week, over about six weeks.' },
    { question: 'What do I finish with?', answer: 'Six outputs: the Digital Twin Readiness Checklist, Communication Diagnostic Toolkit, Scope & Value Definition, Stakeholder Alignment Toolkit, Digital Twin 3-Stages Engine, and the Digital Twin Project Canvas that brings them together.' },
    { question: 'How does Team Membership work?', answer: 'It covers three named people, and you can add more at $199 each. After purchase we email you to collect the names.' },
    { question: 'Can I cancel?', answer: 'Any time, through the link in your emails or by emailing community@digitaltwinleaders.com. Your membership runs to the end of the term you paid for.' },
    { question: 'What if it\'s not for me?', answer: 'Full refund within 14 days, no reason needed, as long as the conditions in our ', answerLink: { label: 'Refund Policy', route: '/refund-policy', suffix: ' are met.' } },
  ];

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
      title: 'Membership',
      description: 'Council Membership at Digital Twin Leaders: $299 a year, full refund within 14 days. Publish articles under your own name, get listed publicly as a practitioner, apply to speak, and plan a real project with the Digital Twin Project Planner.',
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
