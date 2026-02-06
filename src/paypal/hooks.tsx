import { useMemo, useCallback } from 'react';
import {
  PayPalButtons,
  usePayPalScriptReducer,
  type PayPalButtonsComponentProps,
  type ReactPayPalScriptOptions,
} from '@paypal/react-paypal-js';
import type {
  PayPalButtonOptions,
  PayPalButtonStyle,
  UsePayPalReturn,
  UsePayPalButtonsReturn,
} from './types';
import { DEFAULT_BUTTON_STYLE } from './constants';

/**
 * Hook to check PayPal SDK loading status
 *
 * @example
 * ```tsx
 * function CheckoutPage() {
 *   const { isLoaded, isPending } = usePayPal();
 *
 *   if (isPending) return <div>Loading PayPal...</div>;
 *   if (!isLoaded) return <div>Failed to load PayPal</div>;
 *
 *   return <PayPalCheckout />;
 * }
 * ```
 */
export function usePayPal(): UsePayPalReturn {
  const [state] = usePayPalScriptReducer();

  return {
    isLoaded: state.isResolved,
    isPending: state.isPending,
  };
}

/**
 * Hook for rendering PayPal buttons
 *
 * Returns a configured ButtonsComponent that can be rendered in your checkout page.
 *
 * @example
 * ```tsx
 * function CheckoutPage() {
 *   const { ButtonsComponent, isLoaded } = usePayPalButtons({
 *     createOrder: async () => {
 *       const res = await fetch('/api/create-order', { method: 'POST' });
 *       return (await res.json()).id;
 *     },
 *     onApprove: async (data) => {
 *       await fetch('/api/capture', {
 *         method: 'POST',
 *         body: JSON.stringify({ orderID: data.orderID })
 *       });
 *     },
 *     style: { color: 'blue', shape: 'pill' },
 *   });
 *
 *   if (!isLoaded) return <div>Loading PayPal...</div>;
 *
 *   return <ButtonsComponent />;
 * }
 * ```
 */
export function usePayPalButtons(options: PayPalButtonOptions): UsePayPalButtonsReturn {
  const [state] = usePayPalScriptReducer();

  const {
    createOrder,
    onApprove,
    onCancel,
    onError,
    style,
    fundingSource,
    message,
    disabled,
  } = options;

  const mergedStyle = useMemo(
    () => ({
      ...DEFAULT_BUTTON_STYLE,
      ...style,
    }),
    [style]
  );

  const handleCreateOrder = useCallback<NonNullable<PayPalButtonsComponentProps['createOrder']>>(
    async () => {
      return createOrder();
    },
    [createOrder]
  );

  const handleApprove = useCallback<NonNullable<PayPalButtonsComponentProps['onApprove']>>(
    async (data) => {
      return onApprove({
        orderID: data.orderID,
        payerID: data.payerID ?? undefined,
      });
    },
    [onApprove]
  );

  const handleCancel = useCallback<NonNullable<PayPalButtonsComponentProps['onCancel']>>(
    (data) => {
      if (onCancel && 'orderID' in data && typeof data.orderID === 'string') {
        onCancel({ orderID: data.orderID });
      }
    },
    [onCancel]
  );

  const handleError = useCallback<NonNullable<PayPalButtonsComponentProps['onError']>>(
    (err) => {
      onError?.(err instanceof Error ? err : new Error(String(err)));
    },
    [onError]
  );

  const ButtonsComponent = useMemo(() => {
    const buttonProps: PayPalButtonsComponentProps = {
      style: mergedStyle as ReactPayPalScriptOptions['style'],
      fundingSource: fundingSource as PayPalButtonsComponentProps['fundingSource'],
      message,
      disabled,
      createOrder: handleCreateOrder,
      onApprove: handleApprove,
      onCancel: onCancel ? handleCancel : undefined,
      onError: onError ? handleError : undefined,
    };

    return function PayPalButtonsWrapper() {
      return <PayPalButtons {...buttonProps} />;
    };
  }, [
    mergedStyle,
    fundingSource,
    message,
    disabled,
    handleCreateOrder,
    handleApprove,
    handleCancel,
    handleError,
    onCancel,
    onError,
  ]);

  return {
    ButtonsComponent,
    isLoaded: state.isResolved,
    isPending: state.isPending,
  };
}

/**
 * Create a button style with custom overrides
 */
export function createButtonStyle(
  overrides: Partial<PayPalButtonStyle>
): PayPalButtonStyle {
  return {
    ...DEFAULT_BUTTON_STYLE,
    ...overrides,
  };
}
