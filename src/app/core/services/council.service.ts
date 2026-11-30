import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  deleteField,
  deleteDoc,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp
} from '@angular/fire/firestore';
import { Observable, firstValueFrom, map } from 'rxjs';
import { COUNCIL_REGIONS, CouncilMember } from '../models/council-member.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CouncilService {
  private firestore = inject(Firestore);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private readonly COLLECTION = 'council';

  getMembers(): Observable<CouncilMember[]> {
    if (isPlatformBrowser(this.platformId)) {
      const ref = collection(this.firestore, this.COLLECTION);
      const q = query(ref, orderBy('order', 'asc'));
      return collectionData(q, { idField: 'id' }) as Observable<CouncilMember[]>;
    }

    // SSR: use Firestore REST API so data is available during prerendering
    const projectId = environment.firebase.projectId;
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${this.COLLECTION}?orderBy=order`;
    return this.http.get<any>(url).pipe(
      map(res => {
        if (!res.documents) return [];
        return res.documents.map((doc: any) => this.mapFirestoreDoc(doc));
      })
    );
  }

  async getMemberBySlug(slug: string): Promise<CouncilMember | null> {
    if (isPlatformBrowser(this.platformId)) {
      const members = await firstValueFrom(this.getMembers());
      return members.find(member => member.slug === slug || member.id === slug) || null;
    }

    const url = `https://firestore.googleapis.com/v1/projects/${environment.firebase.projectId}/databases/(default)/documents:runQuery`;
    const results = await firstValueFrom(this.http.post<{
      document?: {
        name: string;
        fields?: Record<string, Record<string, unknown>>;
      };
    }[]>(url, {
      structuredQuery: {
        from: [{ collectionId: this.COLLECTION }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'slug' },
            op: 'EQUAL',
            value: { stringValue: slug }
          }
        },
        limit: 1
      }
    }));
    const document = results.find(result => result.document)?.document;
    if (document) return this.mapFirestoreDoc(document);

    try {
      const legacyDocument = await firstValueFrom(
        this.http.get<{
          name: string;
          fields?: Record<string, Record<string, unknown>>;
        }>(`https://firestore.googleapis.com/v1/projects/${environment.firebase.projectId}/databases/(default)/documents/${this.COLLECTION}/${slug}`)
      );
      return this.mapFirestoreDoc(legacyDocument);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) return null;
      throw error;
    }
  }

  async addMember(member: Omit<CouncilMember, 'id'>): Promise<void> {
    const ref = collection(this.firestore, this.COLLECTION);
    const fields = Object.fromEntries(
      Object.entries(member).filter(([, value]) => value !== undefined)
    );
    await addDoc(ref, {
      ...fields,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  }

  async updateMember(id: string, data: Partial<CouncilMember>): Promise<void> {
    const ref = doc(this.firestore, `${this.COLLECTION}/${id}`);
    const fields = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined)
    );
    if (Object.prototype.hasOwnProperty.call(data, 'region') && data.region === undefined) {
      await updateDoc(ref, {
        ...fields,
        region: deleteField(),
        updatedAt: Timestamp.now()
      });
      return;
    }
    await updateDoc(ref, {
      ...fields,
      updatedAt: Timestamp.now()
    });
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const ref = collection(this.firestore, this.COLLECTION);
    const snap = await getDocs(query(ref, where('slug', '==', slug)));
    return snap.docs.some(member => member.id !== excludeId);
  }

  async deleteMember(id: string): Promise<void> {
    const ref = doc(this.firestore, `${this.COLLECTION}/${id}`);
    await deleteDoc(ref);
  }

  async updateOrder(members: CouncilMember[]): Promise<void> {
    const updates = members.map((m, index) =>
      this.updateMember(m.id!, { order: index + 1 })
    );
    await Promise.all(updates);
  }

  private mapFirestoreDoc(doc: any): CouncilMember {
    const fields = doc.fields || {};
    const id = doc.name?.split('/').pop() || '';
    return {
      id,
      name: fields.name?.stringValue ?? '',
      slug: fields.slug?.stringValue,
      role: fields.role?.stringValue ?? '',
      region: COUNCIL_REGIONS.find(region => region === fields.region?.stringValue),
      practitioner: fields.practitioner?.booleanValue ?? false,
      dtph: Number(fields.dtph?.integerValue ?? fields.dtph?.doubleValue ?? 0),
      country: fields.country?.stringValue,
      countryName: fields.countryName?.stringValue,
      bio: fields.bio?.stringValue,
      organization: fields.organization?.stringValue,
      linkedInUrl: fields.linkedInUrl?.stringValue,
      order: Number(fields.order?.integerValue ?? 0),
      featured: fields.featured?.booleanValue ?? false,
      photoBase64: fields.photoBase64?.stringValue,
      imageUrl: fields.imageUrl?.stringValue,
    };
  }
}