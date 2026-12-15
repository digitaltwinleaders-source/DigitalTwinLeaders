import { Component, computed, inject, input, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CouncilService } from '../../../core/services/council.service';
import { ImageService } from '../../../core/services/image.service';
import { COUNCIL_REGIONS, CouncilMember, CouncilRegion } from '../../../core/models/council-member.model';
import { nameInitial } from '../../../core/utils/utils';
import { CouncilCardComponent } from './card/card';
import { SeoService } from '../../../core/services/seo.service';
import { JoinCta } from '../../../shared/components/join-cta/join-cta';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-council',
  standalone: true,
  imports: [CommonModule, RouterLink, CouncilCardComponent, JoinCta],
  templateUrl: './council.html',
  styleUrls: ['./council.scss']
})
export class CouncilComponent implements OnInit {
  private seo = inject(SeoService);
  councilService = inject(CouncilService);
  imageService = inject(ImageService);

  featuredOnly = input(false);
  members = signal<CouncilMember[]>([]);
  regions = COUNCIL_REGIONS;
  searchTerm = signal('');
  selectedRegion = signal('');
  practitionerFilter = signal<'all' | 'yes' | 'no'>('all');
  openFilterDropdown = signal<'region' | 'practitioner' | null>(null);
  visibleCount = signal(PAGE_SIZE);
  filteredMembers = computed(() => {
    const searchTerm = this.searchTerm().trim().toLowerCase();
    const region = this.selectedRegion();
    const practitioner = this.practitionerFilter();

    return this.members().filter(member =>
      (!searchTerm || [member.name, member.organization, member.role]
        .some(value => value?.toLowerCase().includes(searchTerm)))
      && (!region || member.region === region)
      && (practitioner === 'all'
        || Boolean(member.practitioner) === (practitioner === 'yes'))
    );
  });
  displayedMembers = computed(() => {
    const members = this.members();
    if (this.featuredOnly()) {
      const featuredMembers = members.filter(member => member.featured);
      return (featuredMembers.length ? featuredMembers : members).slice(0, 8);
    }

    return this.filteredMembers().slice(0, this.visibleCount());
  });
  hasMore = computed(() => !this.featuredOnly()
    && this.filteredMembers().length > this.displayedMembers().length);
  countryCount = computed(() => new Set(
    this.members().map(m => (m.countryName || m.country || '').trim().toLowerCase()).filter(Boolean)
  ).size);
  regionCount = computed(() => new Set(this.members().map(m => m.region).filter(Boolean)).size);
  loading = signal(true);
  hoveredId = signal<string | null>(null);
  skeletons = [1, 2, 3, 4, 5, 6];

  ngOnInit() {
    // Only the standalone /council page owns the document metadata. The same
    // component is embedded on the home and membership pages with
    // featuredOnly, and must not overwrite their tags.
    if (!this.featuredOnly()) {
      this.seo.update({
        title: 'Council Members',
        description: 'The practitioners listed in the Digital Twin Leaders Council: digital twin professionals from contractors, consultancies, government bodies and technology firms across the Middle East, Africa, Europe, the Americas and Asia-Pacific.',
        url: '/council',
        keywords: 'digital twin practitioners, digital twin professionals directory, digital twin community members, DTL Council',
      });
    }

    this.councilService.getMembers().subscribe({
      next: (data) => {
        this.members.set(data);
        this.loading.set(false);
        if (!this.featuredOnly()) this.publishDirectoryMarkup(data);
      },
      error: () => this.loading.set(false)
    });
  }

  // Names the directory and the people in it so answer engines can describe
  // who is actually in this community instead of inferring it.
  private publishDirectoryMarkup(members: CouncilMember[]): void {
    this.seo.update({
      title: 'Council Members',
      description: 'The practitioners listed in the Digital Twin Leaders Council: digital twin professionals from contractors, consultancies, government bodies and technology firms across the Middle East, Africa, Europe, the Americas and Asia-Pacific.',
      url: '/council',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Digital Twin Leaders Council Members',
        description: 'Practitioners listed as members of Digital Twin Leaders, a vendor-neutral global community for digital twin practitioners.',
        url: 'https://www.digitaltwinleaders.com/council/',
        isPartOf: {
          '@type': 'WebSite',
          name: 'Digital Twin Leaders',
          url: 'https://www.digitaltwinleaders.com',
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: members.length,
          itemListElement: members.map((member, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Person',
              name: member.name,
              ...(member.role ? { jobTitle: member.role } : {}),
              ...(member.organization
                ? { worksFor: { '@type': 'Organization', name: member.organization } }
                : {}),
              memberOf: { '@type': 'Organization', name: 'Digital Twin Leaders' },
            },
          })),
        },
      },
    });
  }

  nameInitial(member: CouncilMember): string {
    return nameInitial(member.name);
  }

  onSearchInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;

    this.searchTerm.set(input.value);
    this.visibleCount.set(PAGE_SIZE);
  }

  toggleFilterDropdown(filter: 'region' | 'practitioner'): void {
    this.openFilterDropdown.update(open => open === filter ? null : filter);
  }

  closeFilterDropdown(): void {
    this.openFilterDropdown.set(null);
  }

  selectRegion(region: CouncilRegion | ''): void {
    this.selectedRegion.set(region);
    this.visibleCount.set(PAGE_SIZE);
    this.closeFilterDropdown();
  }

  selectPractitionerFilter(filter: 'all' | 'yes' | 'no'): void {
    this.practitionerFilter.set(filter);
    this.visibleCount.set(PAGE_SIZE);
    this.closeFilterDropdown();
  }

  practitionerFilterLabel(): string {
    if (this.practitionerFilter() === 'yes') return 'Yes';
    if (this.practitionerFilter() === 'no') return 'No';
    return 'All';
  }

  loadMore(): void {
    this.visibleCount.update(count => count + PAGE_SIZE);
  }
}