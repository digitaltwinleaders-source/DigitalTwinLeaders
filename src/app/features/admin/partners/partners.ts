import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { PartnerService } from '../../../core/services/partner.service';
import { ImageService } from '../../../core/services/image.service';
import { PARTNER_TYPES, Partner } from '../../../core/models/partner.model';
import { nameInitial } from '../../../core/utils/utils';

type FormMode = 'add' | 'edit';

@Component({
  selector: 'app-admin-partners',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './partners.html',
  styleUrls: ['./partners.scss']
})
export class AdminPartnersComponent implements OnInit {
  private partnerService = inject(PartnerService);
  private imageService = inject(ImageService);

  partners = signal<Partner[]>([]);
  loading = signal(true);
  drawerOpen = signal(false);
  saving = signal(false);
  formError = signal('');
  logoError = signal('');
  mode = signal<FormMode>('add');
  editingId = signal<string | null>(null);
  deleteTarget = signal<Partner | null>(null);

  types = PARTNER_TYPES;
  readonly descriptionMaxLength = 300;

  form: Partial<Partner> = this.emptyForm();

  ngOnInit() {
    this.partnerService.getAllPartners().subscribe({
      next: (data) => { this.partners.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  initial(partner: Partner): string {
    return nameInitial(partner.name);
  }

  isDescriptionValid(): boolean {
    return (this.form.description?.length ?? 0) <= this.descriptionMaxLength;
  }

  isWebsiteValid(): boolean {
    const url = this.form.websiteUrl?.trim();
    return !url || /^https:\/\/.+\..+/i.test(url);
  }

  isFormValid(): boolean {
    return !!this.form.name?.trim()
      && !!this.form.type
      && !!this.form.description?.trim()
      && this.isDescriptionValid()
      && this.isWebsiteValid()
      && !!this.form.order;
  }

  openAdd() {
    this.mode.set('add');
    this.editingId.set(null);
    this.form = this.emptyForm();
    this.formError.set('');
    this.logoError.set('');
    this.drawerOpen.set(true);
  }

  openEdit(partner: Partner) {
    this.mode.set('edit');
    this.editingId.set(partner.id!);
    this.form = { ...partner };
    this.formError.set('');
    this.logoError.set('');
    this.drawerOpen.set(true);
  }

  closeDrawer() {
    if (this.saving()) return;
    this.drawerOpen.set(false);
  }

  confirmDelete(partner: Partner) {
    this.deleteTarget.set(partner);
  }

  async onLogoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.logoError.set('');
    try {
      this.form.logoBase64 = await this.imageService.compressLogoToBase64(file);
    } catch (error: any) {
      this.logoError.set(error?.message || 'Failed to process image');
    } finally {
      input.value = '';
    }
  }

  removeLogo() {
    this.form.logoBase64 = '';
  }

  async togglePublished(partner: Partner) {
    try {
      await this.partnerService.updatePartner(partner.id!, { published: !partner.published });
    } catch {
      // silent: the list stays as it was
    }
  }

  async save() {
    if (!this.isFormValid()) return;
    this.saving.set(true);
    this.formError.set('');
    try {
      const payload: Omit<Partner, 'id'> = {
        name: this.form.name!.trim(),
        type: this.form.type!,
        description: this.form.description!.trim(),
        websiteUrl: this.form.websiteUrl?.trim() || '',
        logoBase64: this.form.logoBase64 || '',
        order: Number(this.form.order),
        published: this.form.published === true
      };
      if (this.mode() === 'add') {
        await this.partnerService.addPartner(payload);
      } else {
        await this.partnerService.updatePartner(this.editingId()!, payload);
      }
      this.drawerOpen.set(false);
    } catch {
      this.formError.set('Something went wrong. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  async deletePartner() {
    if (!this.deleteTarget()) return;
    this.saving.set(true);
    try {
      await this.partnerService.deletePartner(this.deleteTarget()!.id!);
      this.deleteTarget.set(null);
    } catch {
      // silent: the list stays as it was
    } finally {
      this.saving.set(false);
    }
  }

  async onDrop(event: CdkDragDrop<Partner[]>) {
    if (event.previousIndex === event.currentIndex) return;

    const current = [...this.partners()];
    const [moved] = current.splice(event.previousIndex, 1);
    current.splice(event.currentIndex, 0, moved);
    this.partners.set(current);

    try {
      await this.partnerService.updateOrder(current);
    } catch {
      this.partnerService.getAllPartners().subscribe({
        next: (data) => this.partners.set(data),
        error: () => { }
      });
    }
  }

  private emptyForm(): Partial<Partner> {
    return {
      name: '',
      type: 'Community',
      description: '',
      websiteUrl: '',
      logoBase64: '',
      order: (this.partners().length || 0) + 1,
      published: false
    };
  }
}
