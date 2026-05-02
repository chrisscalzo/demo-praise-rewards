import branding from '../config/branding.json';

export type Branding = {
  appName: string;
  tagline: string;
  primaryColor: string;
  perManagerMonthlyBudgetUSD: number;
  autoApproveThresholdUSD: number;
  currency: string;
  categoriesOptionSetName: string;
};

export const BRANDING: Branding = branding as Branding;

export const PRAISE_CATEGORIES = [
  { value: 100000000, label: 'Teamwork' },
  { value: 100000001, label: 'Store Innovation' },
  { value: 100000002, label: 'Guest Experience' },
  { value: 100000003, label: 'Leadership' },
  { value: 100000004, label: 'Goes the Extra Mile' },
  { value: 100000005, label: 'Brand Ambassador' },
] as const;

export const PRAISE_STATUS = {
  Pending: 100000000,
  Approved: 100000001,
  AutoApproved: 100000002,
  Rejected: 100000003,
  Delivered: 100000004,
} as const;

export type PraiseStatus = keyof typeof PRAISE_STATUS;

export const STATUS_LABELS: Record<number, string> = {
  100000000: 'Pending',
  100000001: 'Approved',
  100000002: 'Auto-approved',
  100000003: 'Rejected',
  100000004: 'Delivered',
};
