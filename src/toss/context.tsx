import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { TossPaymentsSDK } from '@tosspayments/tosspayments-sdk';
import type { TossProviderConfig, TossPaymentRequest } from './types';
import { TossInitializationError, TossPaymentError } from './errors';

interface TossContextValue {
  sdk: TossPaymentsSDK | null;
  isReady: boolean;
  error: Error | null;
  clientKey: string;
  customerKey?: string;
  requestPayment: (request: TossPaymentRequest) => Promise<void>;
}

const TossContext = createContext<TossContextValue | null>(null);

export interface TossPaymentProviderProps extends TossProviderConfig {
  children: ReactNode;
}

/**
 * Provider component for Toss Payments SDK
 */
export function TossPaymentProvider({
  clientKey,
  customerKey,
  children,
}: TossPaymentProviderProps) {
  const [sdk, setSdk] = useState<TossPaymentsSDK | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    async function initializeSdk() {
      try {
        // Dynamically import to support tree-shaking when not used
        const { loadTossPayments } = await import('@tosspayments/tosspayments-sdk');
        const tossPayments = await loadTossPayments(clientKey);

        if (mounted) {
          setSdk(tossPayments);
          setIsReady(true);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            new TossInitializationError(
              'Failed to initialize Toss Payments SDK',
              err
            )
          );
          setIsReady(false);
        }
      }
    }

    initializeSdk();

    return () => {
      mounted = false;
    };
  }, [clientKey]);

  const requestPayment = useCallback(
    async (request: TossPaymentRequest) => {
      if (!sdk) {
        throw new TossPaymentError('SDK not initialized');
      }

      // Validate request
      validatePaymentRequest(request);

      try {
        const payment = sdk.payment({ customerKey: customerKey ?? '' });

        // Use type assertion to handle the SDK's overloaded types
        await (payment.requestPayment as (options: unknown) => Promise<void>)({
          method: request.method,
          amount: {
            value: request.amount,
            currency: request.currency || 'KRW',
          },
          orderId: request.orderId,
          orderName: request.orderName,
          successUrl: request.successUrl,
          failUrl: request.failUrl,
          flowMode: request.flowMode || 'DEFAULT',
          easyPay: request.easyPay,
          card: request.cardCompany ? { cardCompany: request.cardCompany } : undefined,
          customerEmail: request.customerEmail,
          customerName: request.customerName,
          customerMobilePhone: request.customerMobilePhone,
          useEscrow: request.useEscrow,
          taxFreeAmount: request.taxFreeAmount,
        });
      } catch (err) {
        throw new TossPaymentError('Payment request failed', err);
      }
    },
    [sdk, customerKey]
  );

  const value: TossContextValue = {
    sdk,
    isReady,
    error,
    clientKey,
    customerKey,
    requestPayment,
  };

  return <TossContext.Provider value={value}>{children}</TossContext.Provider>;
}

/**
 * Hook to access Toss payment context
 */
export function useTossContext(): TossContextValue {
  const context = useContext(TossContext);

  if (!context) {
    throw new Error('useTossContext must be used within a TossPaymentProvider');
  }

  return context;
}

/**
 * Validate payment request parameters
 */
function validatePaymentRequest(request: TossPaymentRequest): void {
  if (!request.orderId || request.orderId.length < 6 || request.orderId.length > 64) {
    throw new TossPaymentError('orderId must be 6-64 characters');
  }

  if (!request.orderName || request.orderName.length > 100) {
    throw new TossPaymentError('orderName must be 1-100 characters');
  }

  if (request.amount <= 0) {
    throw new TossPaymentError('amount must be greater than 0');
  }

  if (!request.successUrl || !request.failUrl) {
    throw new TossPaymentError('successUrl and failUrl are required');
  }

  try {
    new URL(request.successUrl);
    new URL(request.failUrl);
  } catch {
    throw new TossPaymentError('successUrl and failUrl must be valid URLs');
  }
}
