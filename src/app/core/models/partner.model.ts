export const PARTNER_TYPES = ['Institution', 'Community', 'Industry'] as const;

export type PartnerType = typeof PARTNER_TYPES[number];

export interface Partner {
  id?: string;
  name: string;
  type: PartnerType;
  description: string;
  websiteUrl?: string;
  logoBase64?: string;
  order: number;
  published: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
