import type { PayPalFundingSource, PayPalButtonStyle } from './types';

/**
 * Available PayPal funding sources
 */
export const PAYPAL_FUNDING_SOURCES: Record<string, PayPalFundingSource> = {
  PAYPAL: 'paypal',
  CARD: 'card',
  CREDIT: 'credit',
  VENMO: 'venmo',
  PAYLATER: 'paylater',
} as const;

/**
 * Available button colors
 */
export const PAYPAL_BUTTON_COLORS: Record<string, PayPalButtonStyle['color']> = {
  GOLD: 'gold',
  BLUE: 'blue',
  SILVER: 'silver',
  WHITE: 'white',
  BLACK: 'black',
} as const;

/**
 * Available button shapes
 */
export const PAYPAL_BUTTON_SHAPES: Record<string, PayPalButtonStyle['shape']> = {
  RECT: 'rect',
  PILL: 'pill',
  SHARP: 'sharp',
} as const;

/**
 * Available button labels
 */
export const PAYPAL_BUTTON_LABELS: Record<string, PayPalButtonStyle['label']> = {
  PAYPAL: 'paypal',
  CHECKOUT: 'checkout',
  BUYNOW: 'buynow',
  PAY: 'pay',
  INSTALLMENT: 'installment',
} as const;

/**
 * Default button style
 */
export const DEFAULT_BUTTON_STYLE: PayPalButtonStyle = {
  layout: 'vertical',
  color: 'gold',
  shape: 'rect',
  label: 'paypal',
} as const;
