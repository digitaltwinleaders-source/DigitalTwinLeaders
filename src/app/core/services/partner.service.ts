import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp
} from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { PARTNER_TYPES, Partner } from '../models/partner.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PartnerService {
  private firestore = inject(Firestore);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private readonly COLLECTION = 'partners';

  /** Every partner, including unpublished ones. For the admin list. */
  getAllPartners(): Observable<Partner[]> {
    const ref = collection(this.firestore, this.COLLECTION);
    const q = query(ref, orderBy('order', 'asc'));
    return collectionData(q, { idField: 'id' }) as Observable<Partner[]>;
  }

  /** Published partners only. For the public page. */
  getPublishedPartners(): Observable<Partner[]> {
    if (isPlatformBrowser(this.platformId)) {
      return this.getAllPartners().pipe(
        map(partners => partners.filter(partner => partner.published))
      );
    }

    // SSR: use the Firestore REST API so the data is there during prerendering
    const projectId = environment.firebase.projectId;
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${this.COLLECTION}?orderBy=order`;
    return this.http.get<any>(url).pipe(
      map(res => (res.documents ?? [])
        .map((document: any) => this.mapFirestoreDoc(document))
        .filter((partner: Partner) => partner.published))
    );
  }

  async addPartner(partner: Omit<Partner, 'id'>): Promise<void> {
    const ref = collection(this.firestore, this.COLLECTION);
    await addDoc(ref, {
      ...this.withoutUndefined(partner),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  }

  async updatePartner(id: string, data: Partial<Partner>): Promise<void> {
    const ref = doc(this.firestore, `${this.COLLECTION}/${id}`);
    await updateDoc(ref, {
      ...this.withoutUndefined(data),
      updatedAt: Timestamp.now()
    });
  }

  async deletePartner(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, `${this.COLLECTION}/${id}`));
  }

  async updateOrder(partners: Partner[]): Promise<void> {
    await Promise.all(
      partners.map((partner, index) => this.updatePartner(partner.id!, { order: index + 1 }))
    );
  }

  private withoutUndefined<T extends object>(data: T) {
    return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
  }

  private mapFirestoreDoc(document: any): Partner {
    const fields = document.fields || {};
    return {
      id: document.name?.split('/').pop() || '',
      name: fields.name?.stringValue ?? '',
      type: PARTNER_TYPES.find(type => type === fields.type?.stringValue) ?? PARTNER_TYPES[1],
      description: fields.description?.stringValue ?? '',
      websiteUrl: fields.websiteUrl?.stringValue,
      logoBase64: fields.logoBase64?.stringValue,
      order: Number(fields.order?.integerValue ?? 0),
      published: fields.published?.booleanValue ?? false
    };
  }
}
