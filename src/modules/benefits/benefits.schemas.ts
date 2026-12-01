export const BENEFIT_UNITS = ['DAYS', 'MONEY'] as const;
export type BenefitUnit = (typeof BENEFIT_UNITS)[number];

export interface BenefitResponse {
  id: string;
  name: string;
  unit: BenefitUnit;
  assigned: number;
  used: number;
  available: number;
  expiresAt: string | null;
}

export interface MyBenefitsResponse {
  referenceDate: string;
  benefits: BenefitResponse[];
}
