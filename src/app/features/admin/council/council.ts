import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { CouncilService } from '../../../core/services/council.service';
import { ImageService } from '../../../core/services/image.service';
import { ImageUploadComponent } from '../../../shared/components/image-upload/image-upload.';
import { COUNCIL_REGIONS, CouncilMember } from '../../../core/models/council-member.model';
import { nameInitial } from '../../../core/utils/utils';
import { COUNTRIES, Country } from '../../../core/data/countries.data';

type FormMode = 'add' | 'edit';

@Component({
  selector: 'app-admin-council',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, ImageUploadComponent],
  templateUrl: './council.html',
  styleUrls: ['./council.scss']
})
export class AdminCouncilComponent implements OnInit {
  private councilService = inject(CouncilService);
  imageService = inject(ImageService);

  members = signal<CouncilMember[]>([]);
  loading = signal(true);
  drawerOpen = signal(false);
  saving = signal(false);
  formError = signal('');
  duplicateSlug = signal<string | null>(null);
  mode = signal<FormMode>('add');
  editingId = signal<string | null>(null);
  deleteTarget = signal<CouncilMember | null>(null);

  countries = COUNTRIES;
  regions = COUNCIL_REGIONS;
  readonly bioMaxLength = 250;
  filteredCountries = signal<Country[]>(COUNTRIES);
  dropdownOpen = signal(false);
  countrySearch = '';
  private slugManuallyEdited = false;

  form: Partial<CouncilMember> = this.emptyForm();

  isFormValid() {
    return !!this.form.name?.trim()
      && !!this.form.role?.trim()
      && this.isSlugValid()
      && this.duplicateSlug() !== this.form.slug
      && !!this.form.order
      && !!this.form.country
      && this.isBioValid()
      && this.isDtphValid();
  }

  isBioValid(): boolean {
    return (this.form.bio?.length ?? 0) <= this.bioMaxLength;
  }

  isDtphValid(): boolean {
    if (this.form.dtph == null) return true;
    return Number.isFinite(this.form.dtph) && this.form.dtph >= 0;
  }

  isSlugValid(): boolean {
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(this.form.slug || '');
  }

  ngOnInit() {
    this.councilService.getMembers().subscribe({
      next: (data) => { this.members.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  nameInitial(member: CouncilMember): string {
    return nameInitial(member.name);
  }

  openAdd() {
    this.mode.set('add');
    this.editingId.set(null);
    this.form = this.emptyForm();
    this.slugManuallyEdited = false;
    this.formError.set('');
    this.duplicateSlug.set(null);
    this.countrySearch = '';
    this.drawerOpen.set(true);
  }

  openEdit(member: CouncilMember) {
    this.mode.set('edit');
    this.editingId.set(member.id!);
    this.form = { ...member, slug: this.generateSlug(member.name) };
    this.slugManuallyEdited = false;
    this.formError.set('');
    this.duplicateSlug.set(null);
    if (member.country && member.countryName) {
      const found = COUNTRIES.find(c => c.code === member.country);
      this.countrySearch = found ? found.name : member.countryName;
    } else {
      this.countrySearch = '';
    }
    this.drawerOpen.set(true);
  }

  closeDrawer() {
    if (this.saving()) return;
    this.drawerOpen.set(false);
  }

  confirmDelete(member: CouncilMember) {
    this.deleteTarget.set(member);
  }

  async save() {
    if (!this.isFormValid()) return;
    this.saving.set(true);
    this.formError.set('');
    this.duplicateSlug.set(null);
    try {
      const slug = this.form.slug!;
      if (await this.councilService.slugExists(slug, this.editingId() || undefined)) {
        this.duplicateSlug.set(slug);
        this.formError.set('This slug is already in use. Choose another slug and save again.');
        return;
      }

      const payload: Omit<CouncilMember, 'id'> = {
        name: this.form.name!.trim(),
        slug,
        role: this.form.role!.trim(),
        region: this.form.region,
        practitioner: this.form.practitioner === true,
        dtph: this.form.dtph ?? 0,
        bio: this.form.bio?.trim() || '',
        organization: this.form.organization?.trim() || '',
        country: this.form.country || '',
        countryName: this.form.countryName || '',
        linkedInUrl: this.form.linkedInUrl?.trim() || '',
        order: Number(this.form.order),
        featured: this.form.featured === true,
        photoBase64: this.form.photoBase64 || '',
        imageUrl: this.form.imageUrl || '',
      };
      if (this.mode() === 'add') {
        await this.councilService.addMember(payload);
      } else {
        await this.councilService.updateMember(this.editingId()!, payload);
      }
      this.drawerOpen.set(false);
    } catch {
      this.formError.set('Something went wrong. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  onNameChange(name: string): void {
    this.form.name = name;
    if (!this.slugManuallyEdited) {
      this.form.slug = this.generateSlug(name);
      this.formError.set('');
    }
  }

  onSlugChange(slug: string): void {
    this.slugManuallyEdited = true;
    this.form.slug = slug;
    this.formError.set('');
    this.duplicateSlug.set(null);
  }

  onPractitionerChange(enabled: boolean): void {
    this.form.practitioner = enabled;
  }

  onDtphChange(value: number | null): void {
    this.form.dtph = value ?? undefined;
  }

  private generateSlug(value: string): string {
    return value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async deleteMember() {
    if (!this.deleteTarget()) return;
    this.saving.set(true);
    try {
      await this.councilService.deleteMember(this.deleteTarget()!.id!);
      this.deleteTarget.set(null);
    } catch {
      // silent — member list will stay unchanged
    } finally {
      this.saving.set(false);
    }
  }

  async onDrop(event: CdkDragDrop<CouncilMember[]>) {
    if (event.previousIndex === event.currentIndex) {
      return;
    }

    const currentMembers = [...this.members()];
    const movedMember = currentMembers[event.previousIndex];

    currentMembers.splice(event.previousIndex, 1);
    currentMembers.splice(event.currentIndex, 0, movedMember);
    this.members.set(currentMembers);

    try {
      await this.councilService.updateOrder(currentMembers);
    } catch {
      // Revert to previous state if update fails
      this.councilService.getMembers().subscribe({
        next: (data) => this.members.set(data),
        error: () => { }
      });
    }
  }

  onCountrySearch(term: string): void {
    const lower = term.toLowerCase();
    this.filteredCountries.set(
      COUNTRIES.filter(c =>
        c.name.toLowerCase().includes(lower) ||
        c.code.toLowerCase().includes(lower)
      )
    );
  }

  onCountrySelect(country: Country): void {
    this.form.country = country.code;
    this.form.countryName = country.name;
    this.countrySearch = country.name;
    this.filteredCountries.set(COUNTRIES);
    this.dropdownOpen.set(false);
  }

  clearCountry(): void {
    this.form.country = '';
    this.form.countryName = '';
    this.countrySearch = '';
    this.filteredCountries.set(COUNTRIES);
  }

  private emptyForm(): Partial<CouncilMember> {
    return {
      name: '',
      slug: '',
      role: '',
      region: undefined,
      practitioner: false,
      dtph: undefined,
      bio: '',
      organization: '',
      country: '',
      linkedInUrl: '',
      order: (this.members().length || 0) + 1,
      featured: false,
      photoBase64: '',
      imageUrl: ''
    };
  }
}