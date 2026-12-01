export type BenefitUnit = 'DAYS' | 'MONEY';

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
  asOf: string;
  benefits: BenefitResponse[];
}
