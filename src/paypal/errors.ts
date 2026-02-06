import { PaymentSDKError } from '../common/errors';

/**
 * Error thrown when PayPal SDK fails to initialize
 */
export class PayPalInitializationError extends PaymentSDKError {
  constructor(message: string, originalError?: unknown) {
    super(message, 'PAYPAL_INIT_ERROR', originalError);
    this.name = 'PayPalInitializationError';
  }
}

/**
 * Error thrown when PayPal buttons fail to render
 */
export class PayPalButtonError extends PaymentSDKError {
  constructor(message: string, originalError?: unknown) {
    super(message, 'PAYPAL_BUTTON_ERROR', originalError);
    this.name = 'PayPalButtonError';
  }
}

/**
 * Error thrown for PayPal order operations
 */
export class PayPalOrderError extends PaymentSDKError {
  public readonly orderId?: string;

  constructor(message: string, orderId?: string, originalError?: unknown) {
    super(message, 'PAYPAL_ORDER_ERROR', originalError);
    this.name = 'PayPalOrderError';
    this.orderId = orderId;
  }
}
