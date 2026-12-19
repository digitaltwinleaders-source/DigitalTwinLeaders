import { MemberPhoto } from '../../../shared/components/member-photo/member-photo';
import { NgStyle } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/services/seo.service';

@Component({
  selector: 'app-institute-planner',
  templateUrl: './institute-planner.html',
  imports: [NgStyle, RouterLink, MemberPhoto],
})
export class InstitutePlanner implements OnInit {
  private seo = inject(SeoService);

  programDetails = [
    {
      title: 'FORMAT',
      description: 'Self-Paced',
      icon: 'book'
    },
    {
      title: 'APPROACH',
      description: 'Your Project, Interactive Scenarios',
      icon: 'signpost-split'
    },
    {
      title: 'EFFORT',
      description: 'Six Weeks, About 1 Hour per Week',
      icon: 'clock'
    },
    {
      title: 'TOOLS',
      description: 'Downloadable Planning Templates',
      icon: 'calendar2'
    },
    {
      title: 'STATUS',
      description: 'DTPP Practitioner Status',
      icon: 'award'
    },
    {
      title: 'MEMBERSHIP',
      description: 'Included with Council Membership',
      icon: 'people'
    }
  ];
 
  whyThisProgram = [
    "What are we twinning?",
    "How will it work?",
    "Why are we building it?",
    "What value will it create?",
    "Who needs to be involved?",
  ];
  
  developList = [
    "Digital Twin Readiness Checklist",
    "Communication Diagnostic Toolkit",
    "Scope & Value Definition",
    "Stakeholder Alignment Toolkit",
    "Digital Twin 3-Stages Engine",
    "Digital Twin Project Canvas"
  ];
  
  whoShouldAttend = [
    "Smart Cities & Infrastructure",
    "GIS & Geospatial",
    "AEC & Built Environment",
    "Asset Management & Utilities",
    "Consulting & Advisory",
    "Innovation & Transformation"
  ];
  
  programStructure = [
    {
      module: "01",
      title: "Cutting Through the Hype",
      description: "Assess whether an initiative truly qualifies as a Digital Twin."
    },
    {
      module: "02",
      title: "Communication Diagnostics",
      description: "Define what is being twinned, how it is represented, and why it exists."
    },
    {
      module: "03",
      title: "Scope and Value",
      description: "Define initiative scope and expected value."
    },
    {
      module: "04",
      title: "Team and Timeline",
      description: "Identify stakeholders, responsibilities, and lifecycle considerations."
    },
    {
      module: "05",
      title: "Digital Twin Architecture",
      description: "Define how inputs, processing, and outputs work together to create value."
    },
    {
      module: "06",
      title: "Digital Twin Project Canvas",
      description: "Consolidate your work into a complete Digital Twin planning framework."
    },
  ];

  certificates = [
    "DTPP Practitioner Status",
    "A certificate in your name and a DTPP Practitioner badge",
    "A congratulations post on the DTL LinkedIn page",
    "A complete Digital Twin planning package built throughout the track"
  ];

  ngOnInit() {
    this.seo.update({
      title: 'Digital Twin Project Planner',
      description: 'A practical, hands-on track that helps practitioners structure, communicate, and plan Digital Twin initiatives using a framework inspired by ISO/IEC 30173.',
      url: '/project-planner',
      keywords: 'digital twin project planner, digital twin planning, ISO 30173, digital twin project plan, digital twin community',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: 'Digital Twin Project Planner (DTPP)',
        description: 'A six-week, self-paced track that helps practitioners structure, communicate and plan a digital twin initiative using a framework inspired by ISO/IEC 30173. Participants finish with a complete digital twin planning package.',
        url: 'https://www.digitaltwinleaders.com/project-planner/',
        inLanguage: 'en',
        educationalLevel: 'Professional',
        teaches: [
          'Digital Twin Readiness Checklist',
          'Communication Diagnostic Toolkit',
          'Scope & Value Definition',
          'Stakeholder Alignment Toolkit',
          'Digital Twin 3-Stages Engine',
          'Digital Twin Project Canvas',
        ],
        provider: {
          '@type': 'Organization',
          name: 'Digital Twin Leaders',
          url: 'https://www.digitaltwinleaders.com',
        },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          courseWorkload: 'PT6H',
          inLanguage: 'en',
        },
        offers: {
          '@type': 'Offer',
          category: 'Included with DTL Council Membership',
          price: '299',
          priceCurrency: 'USD',
          url: 'https://www.digitaltwinleaders.com/membership/',
        },
      },
    });
  }
}
