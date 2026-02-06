/**
 * Supported currency codes
 */
export type Currency = 'KRW' | 'USD' | 'EUR' | 'JPY' | 'GBP';

/**
 * Amount with currency
 */
export interface Amount {
  value: number;
  currency: Currency;
}

/**
 * Payment status enum
 */
export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}
