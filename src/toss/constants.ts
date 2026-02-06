import type { TossPaymentMethod, TossEasyPayProvider, TossCardCompany } from './types';

/**
 * Available Toss payment methods
 */
export const TOSS_PAYMENT_METHODS: Record<string, TossPaymentMethod> = {
  CARD: 'CARD',
  VIRTUAL_ACCOUNT: 'VIRTUAL_ACCOUNT',
  TRANSFER: 'TRANSFER',
  MOBILE_PHONE: 'MOBILE_PHONE',
  GIFT_CERTIFICATE: 'GIFT_CERTIFICATE',
  FOREIGN_EASY_PAY: 'FOREIGN_EASY_PAY',
} as const;

/**
 * Available easy pay providers
 */
export const TOSS_EASY_PAY_PROVIDERS: Record<string, TossEasyPayProvider> = {
  TOSSPAY: 'TOSSPAY',
  NAVERPAY: 'NAVERPAY',
  SAMSUNGPAY: 'SAMSUNGPAY',
  KAKAOPAY: 'KAKAOPAY',
  PAYCO: 'PAYCO',
  LPAY: 'LPAY',
} as const;

/**
 * Available card companies
 */
export const TOSS_CARD_COMPANIES: Record<string, TossCardCompany> = {
  SHINHAN: 'SHINHAN',
  KB: 'KB',
  HYUNDAI: 'HYUNDAI',
  LOTTE: 'LOTTE',
  SAMSUNG: 'SAMSUNG',
  NH: 'NH',
  BC: 'BC',
  HANA: 'HANA',
  CITI: 'CITI',
  KAKAOBANK: 'KAKAOBANK',
  KBANK: 'KBANK',
  TOSSBANK: 'TOSSBANK',
  WOORI: 'WOORI',
} as const;
