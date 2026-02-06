import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import type {
  TossWidgetConfig,
  TossWidgetAmount,
  TossWidgetRenderOptions,
  TossWidgetAgreementOptions,
  TossWidgetPaymentRequest,
  UseTossWidgetReturn,
} from './types';
import { TossInitializationError, TossPaymentError } from './errors';

// Widget instance type from SDK
interface TossPaymentsWidget {
  setAmount: (amount: { value: number; currency: string; country?: string }) => Promise<void>;
  renderPaymentMethods: (
    selector: string,
    options?: { variantKey?: string }
  ) => Promise<void>;
  renderAgreement: (
    selector: string,
    options?: { variantKey?: string }
  ) => Promise<void>;
  requestPayment: (options: {
    orderId: string;
    orderName: string;
    successUrl: string;
    failUrl: string;
    customerEmail?: string;
    customerName?: string;
    customerMobilePhone?: string;
  }) => Promise<void>;
}

interface TossWidgetContextValue {
  widget: TossPaymentsWidget | null;
  isReady: boolean;
  error: Error | null;
  setAmount: (amount: TossWidgetAmount) => Promise<void>;
  renderPaymentMethods: (options: TossWidgetRenderOptions) => Promise<void>;
  renderAgreement: (options: TossWidgetAgreementOptions) => Promise<void>;
  requestPayment: (request: TossWidgetPaymentRequest) => Promise<void>;
  updateAmount: (amount: TossWidgetAmount) => Promise<void>;
}

const TossWidgetContext = createContext<TossWidgetContextValue | null>(null);

export interface TossWidgetProviderProps extends TossWidgetConfig {
  children: ReactNode;
  /** Initial amount to set on the widget */
  initialAmount?: TossWidgetAmount;
}

/**
 * Provider component for Toss Payment Widget
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <TossWidgetProvider
 *       clientKey="test_gck_xxx"
 *       customerKey="customer_123"
 *       initialAmount={{ value: 50000 }}
 *     >
 *       <CheckoutPage />
 *     </TossWidgetProvider>
 *   );
 * }
 * ```
 */
export function TossWidgetProvider({
  clientKey,
  customerKey,
  initialAmount,
  children,
}: TossWidgetProviderProps) {
  const [widget, setWidget] = useState<TossPaymentsWidget | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let mounted = true;

    async function initializeWidget() {
      try {
        const { loadTossPayments } = await import('@tosspayments/tosspayments-sdk');
        const tossPayments = await loadTossPayments(clientKey);

        // Create widget instance
        const widgetInstance = tossPayments.widgets({ customerKey });

        if (mounted) {
          // Set initial amount if provided
          if (initialAmount) {
            // Use type assertion to handle SDK's internal types
            await (widgetInstance.setAmount as (options: unknown) => Promise<void>)({
              value: initialAmount.value,
              currency: initialAmount.currency || 'KRW',
              country: initialAmount.country,
            });
          }

          setWidget(widgetInstance as unknown as TossPaymentsWidget);
          setIsReady(true);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            new TossInitializationError(
              'Failed to initialize Toss Payment Widget',
              err
            )
          );
          setIsReady(false);
        }
      }
    }

    initializeWidget();

    return () => {
      mounted = false;
    };
  }, [clientKey, customerKey, initialAmount]);

  const setAmount = useCallback(
    async (amount: TossWidgetAmount) => {
      if (!widget) {
        throw new TossPaymentError('Widget not initialized');
      }

      // Use type assertion to handle SDK's internal types
      await (widget.setAmount as (options: unknown) => Promise<void>)({
        value: amount.value,
        currency: amount.currency || 'KRW',
        country: amount.country,
      });
    },
    [widget]
  );

  const renderPaymentMethods = useCallback(
    async (options: TossWidgetRenderOptions) => {
      if (!widget) {
        throw new TossPaymentError('Widget not initialized');
      }

      await widget.renderPaymentMethods(options.selector);
    },
    [widget]
  );

  const renderAgreement = useCallback(
    async (options: TossWidgetAgreementOptions) => {
      if (!widget) {
        throw new TossPaymentError('Widget not initialized');
      }

      await widget.renderAgreement(options.selector, {
        variantKey: options.variantKey,
      });
    },
    [widget]
  );

  const requestPayment = useCallback(
    async (request: TossWidgetPaymentRequest) => {
      if (!widget) {
        throw new TossPaymentError('Widget not initialized');
      }

      // Validate request
      if (!request.orderId || request.orderId.length < 6 || request.orderId.length > 64) {
        throw new TossPaymentError('orderId must be 6-64 characters');
      }
      if (!request.orderName || request.orderName.length > 100) {
        throw new TossPaymentError('orderName must be 1-100 characters');
      }

      try {
        await widget.requestPayment({
          orderId: request.orderId,
          orderName: request.orderName,
          successUrl: request.successUrl,
          failUrl: request.failUrl,
          customerEmail: request.customerEmail,
          customerName: request.customerName,
          customerMobilePhone: request.customerMobilePhone,
        });
      } catch (err) {
        throw new TossPaymentError('Widget payment request failed', err);
      }
    },
    [widget]
  );

  const updateAmount = useCallback(
    async (amount: TossWidgetAmount) => {
      await setAmount(amount);
    },
    [setAmount]
  );

  const value: TossWidgetContextValue = {
    widget,
    isReady,
    error,
    setAmount,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    updateAmount,
  };

  return (
    <TossWidgetContext.Provider value={value}>
      {children}
    </TossWidgetContext.Provider>
  );
}

/**
 * Hook to access Toss Widget context
 */
export function useTossWidgetContext(): TossWidgetContextValue {
  const context = useContext(TossWidgetContext);

  if (!context) {
    throw new Error('useTossWidgetContext must be used within a TossWidgetProvider');
  }

  return context;
}

/**
 * Hook for using the Toss Payment Widget
 *
 * @example
 * ```tsx
 * function CheckoutPage() {
 *   const {
 *     isReady,
 *     renderPaymentMethods,
 *     renderAgreement,
 *     requestPayment,
 *   } = useTossWidget();
 *
 *   useEffect(() => {
 *     if (isReady) {
 *       renderPaymentMethods({ selector: '#payment-methods' });
 *       renderAgreement({ selector: '#agreement' });
 *     }
 *   }, [isReady, renderPaymentMethods, renderAgreement]);
 *
 *   const handlePayment = async () => {
 *     await requestPayment({
 *       orderId: 'order_123',
 *       orderName: 'Product Name',
 *       successUrl: `${window.location.origin}/success`,
 *       failUrl: `${window.location.origin}/fail`,
 *     });
 *   };
 *
 *   return (
 *     <div>
 *       <div id="payment-methods" />
 *       <div id="agreement" />
 *       <button onClick={handlePayment} disabled={!isReady}>
 *         Pay Now
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useTossWidget(): UseTossWidgetReturn {
  const {
    isReady,
    error,
    setAmount,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    updateAmount,
  } = useTossWidgetContext();

  return {
    isReady,
    error,
    setAmount,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    updateAmount,
  };
}
