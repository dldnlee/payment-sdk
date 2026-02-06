import type { Currency } from '../common/types';

/**
 * Toss Payment Methods
 */
export type TossPaymentMethod =
  | 'CARD'
  | 'VIRTUAL_ACCOUNT'
  | 'TRANSFER'
  | 'MOBILE_PHONE'
  | 'GIFT_CERTIFICATE'
  | 'FOREIGN_EASY_PAY';

/**
 * Digital wallet providers
 */
export type TossEasyPayProvider =
  | 'TOSSPAY'
  | 'NAVERPAY'
  | 'SAMSUNGPAY'
  | 'KAKAOPAY'
  | 'PAYCO'
  | 'LPAY';

/**
 * Flow modes for payment window
 */
export type TossFlowMode = 'DEFAULT' | 'DIRECT';

/**
 * Korean card companies
 */
export type TossCardCompany =
  | 'SHINHAN'
  | 'KB'
  | 'HYUNDAI'
  | 'LOTTE'
  | 'SAMSUNG'
  | 'NH'
  | 'BC'
  | 'HANA'
  | 'CITI'
  | 'KAKAOBANK'
  | 'KBANK'
  | 'TOSSBANK'
  | 'WOORI';

/**
 * Provider configuration for TossPaymentProvider
 */
export interface TossProviderConfig {
  clientKey: string;
  customerKey?: string;
}

/**
 * Payment request options
 */
export interface TossPaymentRequest {
  method: TossPaymentMethod;
  amount: number;
  orderId: string;
  orderName: string;
  successUrl: string;
  failUrl: string;
  flowMode?: TossFlowMode;
  easyPay?: TossEasyPayProvider;
  cardCompany?: TossCardCompany;
  customerEmail?: string;
  customerName?: string;
  customerMobilePhone?: string;
  currency?: Currency;
  validHours?: number;
  dueDate?: string;
  useEscrow?: boolean;
  taxFreeAmount?: number;
}

/**
 * Success redirect query params
 */
export interface TossSuccessParams {
  paymentKey: string;
  orderId: string;
  amount: string;
}

/**
 * Failure redirect query params
 */
export interface TossFailureParams {
  code: string;
  message: string;
  orderId: string;
}

/**
 * Payment status from Toss
 */
export type TossPaymentStatus =
  | 'READY'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_DEPOSIT'
  | 'DONE'
  | 'CANCELED'
  | 'PARTIAL_CANCELED'
  | 'ABORTED'
  | 'EXPIRED';

/**
 * Return type for useTossPayment hook
 */
export interface UseTossPaymentReturn {
  requestPayment: (request: TossPaymentRequest) => Promise<void>;
  isReady: boolean;
  error: Error | null;
}

/**
 * Return type for useTossPaymentResult hook
 */
export interface UseTossPaymentResultReturn {
  paymentKey: string | null;
  orderId: string | null;
  amount: string | null;
  isValid: boolean;
  isFailure: boolean;
  failureCode: string | null;
  failureMessage: string | null;
}

// ============================================
// Widget Types
// ============================================

/**
 * Configuration for TossWidgetProvider
 */
export interface TossWidgetConfig {
  clientKey: string;
  customerKey: string;
}

/**
 * Amount configuration for widget
 */
export interface TossWidgetAmount {
  value: number;
  currency?: Currency;
  country?: string;
}

/**
 * Options for rendering payment methods widget
 */
export interface TossWidgetRenderOptions {
  /** CSS selector for the container element (e.g., "#payment-methods") */
  selector: string;
}

/**
 * Options for rendering agreement widget
 */
export interface TossWidgetAgreementOptions {
  /** CSS selector for the container element (e.g., "#agreement") */
  selector: string;
  /** Variable height based on content */
  variantKey?: string;
}

/**
 * Widget payment request options
 */
export interface TossWidgetPaymentRequest {
  orderId: string;
  orderName: string;
  successUrl: string;
  failUrl: string;
  customerEmail?: string;
  customerName?: string;
  customerMobilePhone?: string;
}

/**
 * Return type for useTossWidget hook
 */
export interface UseTossWidgetReturn {
  /** Whether the widget is ready */
  isReady: boolean;
  /** Error if initialization failed */
  error: Error | null;
  /** Set the payment amount */
  setAmount: (amount: TossWidgetAmount) => Promise<void>;
  /** Render payment methods UI to a container */
  renderPaymentMethods: (options: TossWidgetRenderOptions) => Promise<void>;
  /** Render agreement UI to a container */
  renderAgreement: (options: TossWidgetAgreementOptions) => Promise<void>;
  /** Request payment with the selected method */
  requestPayment: (request: TossWidgetPaymentRequest) => Promise<void>;
  /** Update the amount after initial render */
  updateAmount: (amount: TossWidgetAmount) => Promise<void>;
}
