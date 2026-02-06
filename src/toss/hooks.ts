import { useMemo } from 'react';
import { useTossContext } from './context';
import type {
  TossSuccessParams,
  TossFailureParams,
  UseTossPaymentReturn,
  UseTossPaymentResultReturn,
} from './types';

/**
 * Hook for making Toss payments
 *
 * @example
 * ```tsx
 * function CheckoutPage() {
 *   const { requestPayment, isReady, error } = useTossPayment();
 *
 *   const handlePayment = async () => {
 *     await requestPayment({
 *       method: 'CARD',
 *       amount: 50000,
 *       orderId: 'order_123',
 *       orderName: 'Product Name',
 *       successUrl: `${window.location.origin}/success`,
 *       failUrl: `${window.location.origin}/fail`,
 *     });
 *   };
 *
 *   return (
 *     <button onClick={handlePayment} disabled={!isReady}>
 *       Pay with Card
 *     </button>
 *   );
 * }
 * ```
 */
export function useTossPayment(): UseTossPaymentReturn {
  const { requestPayment, isReady, error } = useTossContext();

  return {
    requestPayment,
    isReady,
    error,
  };
}

/**
 * Hook for parsing Toss payment result from URL parameters
 *
 * @param expectedAmount - The expected payment amount for validation
 *
 * @example
 * ```tsx
 * // In your success/fail page
 * function PaymentResultPage() {
 *   const result = useTossPaymentResult(50000);
 *
 *   if (result.isFailure) {
 *     return <div>Payment failed: {result.failureMessage}</div>;
 *   }
 *
 *   if (!result.isValid) {
 *     return <div>Invalid payment amount</div>;
 *   }
 *
 *   // Send paymentKey, orderId, amount to backend for confirmation
 *   return <div>Payment successful!</div>;
 * }
 * ```
 */
export function useTossPaymentResult(
  expectedAmount?: number
): UseTossPaymentResultReturn {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        paymentKey: null,
        orderId: null,
        amount: null,
        isValid: false,
        isFailure: false,
        failureCode: null,
        failureMessage: null,
      };
    }

    const params = new URLSearchParams(window.location.search);

    // Check for failure params first
    const code = params.get('code');
    const message = params.get('message');

    if (code && message) {
      const failureParams: TossFailureParams = {
        code,
        message,
        orderId: params.get('orderId') || '',
      };

      return {
        paymentKey: null,
        orderId: failureParams.orderId,
        amount: null,
        isValid: false,
        isFailure: true,
        failureCode: failureParams.code,
        failureMessage: failureParams.message,
      };
    }

    // Parse success params
    const paymentKey = params.get('paymentKey');
    const orderId = params.get('orderId');
    const amount = params.get('amount');

    if (!paymentKey || !orderId || !amount) {
      return {
        paymentKey: null,
        orderId: null,
        amount: null,
        isValid: false,
        isFailure: false,
        failureCode: null,
        failureMessage: null,
      };
    }

    const successParams: TossSuccessParams = {
      paymentKey,
      orderId,
      amount,
    };

    // Validate amount if expectedAmount is provided
    const isValid = expectedAmount !== undefined
      ? parseInt(successParams.amount, 10) === expectedAmount
      : true;

    return {
      paymentKey: successParams.paymentKey,
      orderId: successParams.orderId,
      amount: successParams.amount,
      isValid,
      isFailure: false,
      failureCode: null,
      failureMessage: null,
    };
  }, [expectedAmount]);
}

/**
 * Parse success URL parameters manually
 */
export function parseSuccessParams(url: string | URLSearchParams): TossSuccessParams {
  const params =
    url instanceof URLSearchParams ? url : new URLSearchParams(new URL(url).search);

  const paymentKey = params.get('paymentKey');
  const orderId = params.get('orderId');
  const amount = params.get('amount');

  if (!paymentKey || !orderId || !amount) {
    throw new Error('Invalid success parameters');
  }

  return { paymentKey, orderId, amount };
}

/**
 * Parse failure URL parameters manually
 */
export function parseFailureParams(url: string | URLSearchParams): TossFailureParams {
  const params =
    url instanceof URLSearchParams ? url : new URLSearchParams(new URL(url).search);

  const code = params.get('code');
  const message = params.get('message');
  const orderId = params.get('orderId');

  if (!code || !message || !orderId) {
    throw new Error('Invalid failure parameters');
  }

  return { code, message, orderId };
}

/**
 * Validate that the amount from success redirect matches expected amount
 */
export function validateSuccessAmount(
  successParams: TossSuccessParams,
  expectedAmount: number
): boolean {
  const receivedAmount = parseInt(successParams.amount, 10);
  return receivedAmount === expectedAmount;
}
