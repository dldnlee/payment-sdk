import type { Currency } from '../common/types';

/**
 * PayPal provider configuration
 */
export interface PayPalProviderConfig {
  clientId: string;
  currency?: Currency;
  intent?: 'capture' | 'authorize';
  vault?: boolean;
  locale?: string;
  debug?: boolean;
}

/**
 * Funding sources for PayPal buttons
 */
export type PayPalFundingSource =
  | 'paypal'
  | 'card'
  | 'credit'
  | 'venmo'
  | 'paylater';

/**
 * Button style options
 */
export interface PayPalButtonStyle {
  layout?: 'vertical' | 'horizontal';
  color?: 'gold' | 'blue' | 'silver' | 'white' | 'black';
  shape?: 'rect' | 'pill' | 'sharp';
  height?: number;
  label?: 'paypal' | 'checkout' | 'buynow' | 'pay' | 'installment';
  tagline?: boolean;
}

/**
 * Data passed to onApprove callback
 */
export interface PayPalApproveData {
  orderID: string;
  payerID?: string;
  paymentID?: string;
  billingToken?: string;
  facilitatorAccessToken?: string;
}

/**
 * Data passed to onCancel callback
 */
export interface PayPalCancelData {
  orderID: string;
}

/**
 * PayPal message configuration for Pay Later
 */
export interface PayPalMessageConfig {
  amount?: number;
  position?: 'top' | 'bottom';
  color?: 'black' | 'white';
}

/**
 * Button callbacks
 */
export interface PayPalButtonCallbacks {
  createOrder: () => Promise<string>;
  onApprove: (data: PayPalApproveData) => Promise<void>;
  onCancel?: (data: PayPalCancelData) => void;
  onError?: (error: Error) => void;
}

/**
 * Button options for usePayPalButtons hook
 */
export interface PayPalButtonOptions extends PayPalButtonCallbacks {
  style?: PayPalButtonStyle;
  fundingSource?: PayPalFundingSource;
  message?: PayPalMessageConfig;
  disabled?: boolean;
}

/**
 * Return type for usePayPal hook
 */
export interface UsePayPalReturn {
  isLoaded: boolean;
  isPending: boolean;
}

/**
 * Return type for usePayPalButtons hook
 */
export interface UsePayPalButtonsReturn {
  ButtonsComponent: React.ComponentType;
  isLoaded: boolean;
  isPending: boolean;
}
