import { PaymentSDKError } from '../common/errors';

/**
 * Error thrown when Toss Payments SDK fails to initialize
 */
export class TossInitializationError extends PaymentSDKError {
  constructor(message: string, originalError?: unknown) {
    super(message, 'TOSS_INIT_ERROR', originalError);
    this.name = 'TossInitializationError';
  }
}

/**
 * Error thrown during Toss payment operations
 */
export class TossPaymentError extends PaymentSDKError {
  constructor(message: string, originalError?: unknown) {
    super(message, 'TOSS_PAYMENT_ERROR', originalError);
    this.name = 'TossPaymentError';
  }
}

/**
 * Error thrown for validation failures
 */
export class TossValidationError extends PaymentSDKError {
  public readonly field?: string;

  constructor(message: string, field?: string) {
    super(message, 'TOSS_VALIDATION_ERROR');
    this.name = 'TossValidationError';
    this.field = field;
  }
}

/**
 * Common Toss Payments API error codes
 */
export const TossErrorCodes = {
  INVALID_REQUEST: 'INVALID_REQUEST',
  UNAUTHORIZED_KEY: 'UNAUTHORIZED_KEY',
  FORBIDDEN_REQUEST: 'FORBIDDEN_REQUEST',
  NOT_FOUND_PAYMENT: 'NOT_FOUND_PAYMENT',
  ALREADY_PROCESSED_PAYMENT: 'ALREADY_PROCESSED_PAYMENT',
  EXCEED_MAX_CARD_INSTALLMENT_PLAN: 'EXCEED_MAX_CARD_INSTALLMENT_PLAN',
  NOT_ALLOWED_POINT_USE: 'NOT_ALLOWED_POINT_USE',
  INVALID_CARD_EXPIRATION: 'INVALID_CARD_EXPIRATION',
  INVALID_STOPPED_CARD: 'INVALID_STOPPED_CARD',
  EXCEED_MAX_DAILY_PAYMENT_COUNT: 'EXCEED_MAX_DAILY_PAYMENT_COUNT',
  INVALID_CARD_INSTALLMENT_PLAN_RANGE: 'INVALID_CARD_INSTALLMENT_PLAN_RANGE',
  BELOW_MIN_AMOUNT: 'BELOW_MIN_AMOUNT',
  EXCEED_MAX_AMOUNT: 'EXCEED_MAX_AMOUNT',
} as const;

export type TossErrorCode = (typeof TossErrorCodes)[keyof typeof TossErrorCodes];
